const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

function hexToBytes(hex: string): Uint8Array | null {
  if (!hex || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) {
    return null;
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function randomHex(byteLength: number): string {
  const buf = new Uint8Array(byteLength);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

export function newObjectIdHex(): string {
  return randomHex(12);
}

export async function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", a),
    crypto.subtle.digest("SHA-256", b),
  ]);
  const subtleExt = crypto.subtle as unknown as {
    timingSafeEqual?: (x: ArrayBuffer, y: ArrayBuffer) => boolean;
  };
  if (typeof subtleExt.timingSafeEqual === "function") {
    return subtleExt.timingSafeEqual(hashA, hashB);
  }
  const viewA = new Uint8Array(hashA);
  const viewB = new Uint8Array(hashB);
  let diff = viewA.length ^ viewB.length;
  for (let i = 0; i < viewA.length; i++) {
    diff |= viewA[i] ^ viewB[i];
  }
  return diff === 0;
}

export async function constantTimeEqualStrings(a: string, b: string): Promise<boolean> {
  return constantTimeEqualBytes(encoder.encode(a), encoder.encode(b));
}

export function resolveJwtSecret(env: Env): string {
  const secret = env.JWT_SECRET;
  const disallowed = new Set([
    "freshmart_jwt_super_secure_vault_key_2026",
    "replace_with_a_long_random_secret_at_least_32_chars",
  ]);
  if (!secret || disallowed.has(secret) || secret.length < 32) {
    throw new Error("JWT_SECRET is missing or shorter than 32 characters.");
  }
  return secret;
}

async function importHmacKey(secretBytes: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
}

export interface FieldCryptoKeys {
  hmacKey: CryptoKey;
  aesKey: CryptoKey;
}

export async function deriveFieldCryptoKeys(env: Env): Promise<FieldCryptoKeys> {
  const optionalKey = (env as unknown as Record<string, string | undefined>).DATA_ENCRYPTION_KEY;
  let keyBytes: Uint8Array;
  if (optionalKey && optionalKey.length >= 32) {
    keyBytes = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(optionalKey)));
  } else {
    const jwtSecret = resolveJwtSecret(env);
    const jwtHmac = await importHmacKey(encoder.encode(jwtSecret));
    keyBytes = new Uint8Array(
      await crypto.subtle.sign("HMAC", jwtHmac, encoder.encode("freshmart-field-encryption-v1"))
    );
  }
  const [hmacKey, aesKey] = await Promise.all([
    importHmacKey(keyBytes),
    crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["encrypt", "decrypt"]),
  ]);
  return { hmacKey, aesKey };
}

export async function blindIndex(
  value: string,
  env: Env,
  precomputed?: FieldCryptoKeys
): Promise<string> {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return "";
  const keys = precomputed || (await deriveFieldCryptoKeys(env));
  const sig = await crypto.subtle.sign("HMAC", keys.hmacKey, encoder.encode(normalized));
  return bytesToHex(new Uint8Array(sig));
}

export async function encryptField(
  plaintext: string,
  env: Env,
  precomputed?: FieldCryptoKeys
): Promise<string> {
  const text = String(plaintext || "");
  if (!text) return "";
  if (text.startsWith("enc:v1:")) return text;

  const keys = precomputed || (await deriveFieldCryptoKeys(env));
  const iv = new Uint8Array(12);
  crypto.getRandomValues(iv);

  const sealed = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv, tagLength: 128 }, keys.aesKey, encoder.encode(text))
  );
  const cipher = sealed.slice(0, sealed.length - 16);
  const tag = sealed.slice(sealed.length - 16);
  return `enc:v1:${bytesToHex(iv)}:${bytesToHex(tag)}:${bytesToHex(cipher)}`;
}

export async function decryptField(
  stored: string,
  env: Env,
  precomputed?: FieldCryptoKeys
): Promise<string> {
  const text = String(stored || "");
  if (!text || !text.startsWith("enc:v1:")) return text;
  const parts = text.split(":");
  if (parts.length !== 5) return "";

  const iv = hexToBytes(parts[2]);
  const tag = hexToBytes(parts[3]);
  const cipher = hexToBytes(parts[4]);
  if (!iv || !tag || !cipher) return "";

  try {
    const keys = precomputed || (await deriveFieldCryptoKeys(env));
    const combined = new Uint8Array(cipher.length + tag.length);
    combined.set(cipher, 0);
    combined.set(tag, cipher.length);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv, tagLength: 128 }, keys.aesKey, combined);
    return decoder.decode(plain);
  } catch {
    return "";
  }
}

export async function hashPassword(
  password: string,
  env?: Env,
  precomputed?: FieldCryptoKeys
): Promise<string> {
  const salt = randomHex(16);
  const keyMaterial = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: 100000,
      hash: "SHA-512",
    },
    keyMaterial,
    512
  );
  const pbkdf2Hash = `pbkdf2$100000$${salt}$${bytesToHex(new Uint8Array(bits))}`;
  if (env) {
    return encryptField(pbkdf2Hash, env, precomputed);
  }
  return pbkdf2Hash;
}

export async function verifyPassword(
  password: string,
  storedHash: string,
  env?: Env,
  precomputed?: FieldCryptoKeys
): Promise<boolean> {
  if (!storedHash || typeof password !== "string" || typeof storedHash !== "string") return false;

  let effectiveHash = storedHash;
  if (storedHash.startsWith("enc:v1:")) {
    if (!env) return false;
    effectiveHash = await decryptField(storedHash, env, precomputed);
  }

  if (!effectiveHash.startsWith("pbkdf2$")) {
    return false;
  }

  const parts = effectiveHash.split("$");
  if (parts.length !== 4) return false;
  const iterations = parseInt(parts[1], 10);
  const salt = parts[2];
  const originalHex = parts[3];
  if (!iterations || !salt || !originalHex) return false;

  const originalBytes = hexToBytes(originalHex);
  if (!originalBytes) return false;

  const keyMaterial = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations,
      hash: "SHA-512",
    },
    keyMaterial,
    512
  );
  const derivedBytes = new Uint8Array(bits);
  if (derivedBytes.length !== originalBytes.length) return false;
  return constantTimeEqualBytes(derivedBytes, originalBytes);
}

export interface AuthPayload {
  id: string;
  email: string;
  name: string;
  role: string;
  expires: number;
}

export async function generateToken(
  payloadObj: { id: string; email: string; name: string; role: string },
  env: Env
): Promise<string> {
  const secret = resolveJwtSecret(env);
  const payloadBytes = encoder.encode(
    JSON.stringify({
      ...payloadObj,
      expires: Date.now() + 14 * 24 * 60 * 60 * 1000,
    })
  );
  const payloadBase64 = toBase64Url(payloadBytes);
  const hmacKey = await importHmacKey(encoder.encode(secret));
  const sig = await crypto.subtle.sign("HMAC", hmacKey, encoder.encode(payloadBase64));
  return `${payloadBase64}.${bytesToHex(new Uint8Array(sig))}`;
}

export async function verifyAuthToken(token: string, env: Env): Promise<AuthPayload | null> {
  if (!token || !token.includes(".")) return null;
  const lastDot = token.lastIndexOf(".");
  const payloadBase64 = token.slice(0, lastDot);
  const signatureHex = token.slice(lastDot + 1);

  const sigBytes = hexToBytes(signatureHex);
  if (!sigBytes) return null;

  const secret = resolveJwtSecret(env);
  const hmacKey = await importHmacKey(encoder.encode(secret));
  const expected = new Uint8Array(await crypto.subtle.sign("HMAC", hmacKey, encoder.encode(payloadBase64)));
  if (sigBytes.length !== expected.length || !(await constantTimeEqualBytes(sigBytes, expected))) {
    return null;
  }

  try {
    const parsed = JSON.parse(decoder.decode(fromBase64Url(payloadBase64))) as AuthPayload;
    if (!parsed || typeof parsed.expires !== "number" || Date.now() > parsed.expires) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function readBearerToken(request: Request): string {
  const header = request.headers.get("authorization") || "";
  return header.replace(/^Bearer\s+/i, "").trim();
}
