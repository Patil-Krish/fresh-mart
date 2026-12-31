import {
  blindIndex,
  decryptField,
  deriveFieldCryptoKeys,
  encryptField,
  generateToken,
  hashPassword,
  newObjectIdHex,
  readBearerToken,
  verifyAuthToken,
  verifyPassword,
  type AuthPayload,
} from "../crypto.ts";
import { recordActivity, toSafeUserObject, toSessionUserObject, withD1Retry, type UserRow } from "../db.ts";
import {
  ALLOWED_REGION_COUNTRIES,
  REGION_RESTRICTED_MESSAGE,
  checkRateLimit,
  checkRequestRegion,
  clientIp,
  isAllowedRegionalPhone,
  jsonResponse,
  readJsonBody,
} from "../security.ts";

const ALLOWED_CLIENT_ACTIONS = new Set([
  "CART_ADD",
  "CART_REMOVE",
  "SEARCH",
  "VIEW_PRODUCT",
  "VIEW_PAGE",
]);

export const MAX_FAILED_LOGIN_ATTEMPTS = 5;
export const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

interface LoginAttemptRow {
  email_hash: string;
  failed_count: number;
  locked_until: string | null;
  last_attempt_at: string;
}

let loginAttemptsReady = false;

export async function ensureLoginAttemptsTable(db: D1Database): Promise<void> {
  if (loginAttemptsReady) return;
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS login_attempts (
          email_hash TEXT PRIMARY KEY,
          failed_count INTEGER NOT NULL DEFAULT 0,
          locked_until TEXT,
          last_attempt_at TEXT NOT NULL
        )`
      )
      .run();
    loginAttemptsReady = true;
  } catch {
    loginAttemptsReady = false;
  }
}

export async function authenticateToken(token: string, env: Env): Promise<AuthPayload | null> {
  if (!token) return null;
  const payload = await verifyAuthToken(token, env);
  if (!payload || !payload.id) return null;

  const row = await withD1Retry(() =>
    env.DB.prepare("SELECT id, role FROM users WHERE id = ?")
      .bind(payload.id)
      .first<{ id: string; role: string }>()
  );
  if (!row) return null;

  return {
    ...payload,
    role: row.role || "user",
  };
}

export async function authenticateRequest(request: Request, env: Env): Promise<AuthPayload | null> {
  return authenticateToken(readBearerToken(request), env);
}

export async function requireAdminUser(
  request: Request,
  env: Env
): Promise<{ user: { id: string; email: string; name: string; role: "admin" } } | { error: Response }> {
  const payload = await authenticateRequest(request, env);
  if (!payload || !payload.id) {
    return { error: jsonResponse({ success: false, message: "Admin authentication required" }, 401) };
  }

  const row = await withD1Retry(() =>
    env.DB.prepare("SELECT id, name, email, role FROM users WHERE id = ?")
      .bind(payload.id)
      .first<Pick<UserRow, "id" | "name" | "email" | "role">>()
  );

  if (!row || row.role !== "admin") {
    return {
      error: jsonResponse(
        { success: false, message: "Access denied. Administrator privileges required." },
        403
      ),
    };
  }

  const plainEmail = row.email.startsWith("enc:v1:") ? await decryptField(row.email, env) : row.email;
  return {
    user: {
      id: row.id,
      email: plainEmail || payload.email,
      name: row.name,
      role: "admin",
    },
  };
}

export async function handleRegionCheck(request: Request): Promise<Response> {
  const region = checkRequestRegion(request);
  return jsonResponse({
    success: true,
    allowed: region.allowed,
    country: region.country,
    allowedCountries: Array.from(ALLOWED_REGION_COUNTRIES),
    message: region.allowed ? "Region supported" : REGION_RESTRICTED_MESSAGE,
  });
}

export async function handleSignup(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const allowed = await checkRateLimit(env.AUTH_LIMITER, `signup:${clientIp(request)}`);
  if (!allowed) {
    return jsonResponse(
      { success: false, message: "Too many signup attempts. Please slow down and try again shortly." },
      429
    );
  }

  const region = checkRequestRegion(request);
  if (!region.allowed) {
    ctx.waitUntil(
      recordActivity(
        request,
        env,
        "SIGNUP_BLOCKED_REGION",
        { country: region.country },
        { id: "region-block", email: "region-blocked" }
      )
    );
    return jsonResponse(
      {
        success: false,
        code: "REGION_RESTRICTED",
        country: region.country,
        message: REGION_RESTRICTED_MESSAGE,
      },
      403
    );
  }

  const body = await readJsonBody<{
    name?: string;
    email?: string;
    password?: string;
    phone?: string;
    address?: string;
  }>(request);

  const name = body?.name;
  const email = body?.email;
  const password = body?.password;
  const phone = body?.phone;
  const address = body?.address;

  if (phone !== undefined && phone !== null && !isAllowedRegionalPhone(phone)) {
    return jsonResponse(
      {
        success: false,
        message:
          "Only India (+91) and nearby South Asian (+977, +975, +880, +94, +960, +95, +92) or local phone numbers are accepted.",
      },
      400
    );
  }

  if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
    return jsonResponse({ success: false, message: "Name, email, and password are required" }, 400);
  }

  const cleanName = name.trim().slice(0, 60);
  const normalizedEmail = email.trim().toLowerCase().slice(0, 100);
  if (cleanName.length < 2) {
    return jsonResponse({ success: false, message: "Name must be at least 2 characters long" }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return jsonResponse({ success: false, message: "Invalid email format" }, 400);
  }

  if (password.trim().length < 8 || password.length < 8 || password.length > 128) {
    return jsonResponse(
      { success: false, message: "Password must be 8 to 128 non-blank characters long" },
      400
    );
  }

  const keys = await deriveFieldCryptoKeys(env);
  const emailHash = await blindIndex(normalizedEmail, env, keys);
  const existing = await withD1Retry(() =>
    env.DB.prepare("SELECT id FROM users WHERE email_hash = ? OR email = ?")
      .bind(emailHash, normalizedEmail)
      .first<{ id: string }>()
  );

  if (existing) {
    return jsonResponse({ success: false, message: "An account with this email already exists" }, 409);
  }

  const id = newObjectIdHex();
  const nowIso = new Date().toISOString();
  const [hashedPassword, encryptedEmail, encryptedPhone, encryptedAddress] = await Promise.all([
    hashPassword(password, env, keys),
    encryptField(normalizedEmail, env, keys),
    encryptField(phone ? String(phone).trim() : "", env, keys),
    encryptField(address ? String(address).trim() : "", env, keys),
  ]);

  try {
    await withD1Retry(() =>
      env.DB.prepare(
        `INSERT INTO users (id, name, email, email_hash, password, phone, address, role, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(id, cleanName, encryptedEmail, emailHash, hashedPassword, encryptedPhone, encryptedAddress, "user", nowIso, nowIso)
        .run()
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes("unique constraint")) {
      return jsonResponse({ success: false, message: "An account with this email already exists" }, 409);
    }
    throw err;
  }

  const token = await generateToken({ id, email: normalizedEmail, name: cleanName, role: "user" }, env);

  ctx.waitUntil(
    recordActivity(request, env, "USER_SIGNUP", { name: cleanName, emailHash }, { id, email: emailHash })
  );

  return jsonResponse(
    {
      success: true,
      message: "Account created successfully with encrypted credentials!",
      token,
      user: { id, name: cleanName, role: "user" },
    },
    201
  );
}

export async function handleLogin(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const allowed = await checkRateLimit(env.AUTH_LIMITER, `login:${clientIp(request)}`);
  if (!allowed) {
    return jsonResponse(
      { success: false, message: "Too many login attempts. Please wait a minute and try again." },
      429
    );
  }

  const body = await readJsonBody<{ email?: string; userId?: string; password?: string }>(request);
  const rawIdentifier = body?.email ?? body?.userId;
  const password = body?.password;

  if (typeof rawIdentifier !== "string" || typeof password !== "string" || !rawIdentifier.trim() || !password) {
    return jsonResponse({ success: false, message: "Email or User ID and password are required" }, 400);
  }

  if (password.length > 128) {
    return jsonResponse({ success: false, message: "Invalid credentials" }, 400);
  }

  const cleanIdentifier = rawIdentifier.trim().slice(0, 100);
  const normalizedEmail = cleanIdentifier.toLowerCase();
  const isEmailLogin = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
  const isHexIdLogin = /^[0-9a-f]{24}$/i.test(cleanIdentifier);

  if (!isEmailLogin && !isHexIdLogin) {
    return jsonResponse({ success: false, message: "Invalid email or User ID format" }, 400);
  }

  const keys = await deriveFieldCryptoKeys(env);
  const emailHash = isEmailLogin ? await blindIndex(normalizedEmail, env, keys) : "";
  const attemptKey = isEmailLogin ? emailHash : await blindIndex(`id:${normalizedEmail}`, env, keys);

  await ensureLoginAttemptsTable(env.DB);
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  const attemptRow = await withD1Retry(() =>
    env.DB.prepare("SELECT email_hash, failed_count, locked_until, last_attempt_at FROM login_attempts WHERE email_hash = ?")
      .bind(attemptKey)
      .first<LoginAttemptRow>()
  );

  if (attemptRow?.locked_until) {
    const lockUntilMs = new Date(attemptRow.locked_until).getTime();
    if (Number.isFinite(lockUntilMs) && lockUntilMs > nowMs) {
      const retryAfterSeconds = Math.max(1, Math.ceil((lockUntilMs - nowMs) / 1000));
      const waitMins = Math.ceil(retryAfterSeconds / 60);
      ctx.waitUntil(
        recordActivity(
          request,
          env,
          "LOGIN_BLOCKED_LOCKOUT",
          { retryAfterSeconds },
          { id: "lockout", email: attemptKey }
        )
      );
      return jsonResponse(
        {
          success: false,
          locked: true,
          attemptsRemaining: 0,
          maxAttempts: MAX_FAILED_LOGIN_ATTEMPTS,
          retryAfterSeconds,
          message: `Account temporarily locked due to ${MAX_FAILED_LOGIN_ATTEMPTS} wrong password attempts. Try again in ${waitMins} minute${waitMins === 1 ? "" : "s"}.`,
        },
        429,
        { "Retry-After": String(retryAfterSeconds) }
      );
    }
  }

  const foundUser = isEmailLogin
    ? await withD1Retry(() =>
        env.DB.prepare(
          `SELECT id, name, email, email_hash, password, phone, address, role, created_at, updated_at
           FROM users WHERE email_hash = ? OR email = ?`
        )
          .bind(emailHash, normalizedEmail)
          .first<UserRow>()
      )
    : await withD1Retry(() =>
        env.DB.prepare(
          `SELECT id, name, email, email_hash, password, phone, address, role, created_at, updated_at
           FROM users WHERE id = ?`
        )
          .bind(normalizedEmail)
          .first<UserRow>()
      );

  const passwordValid = foundUser ? await verifyPassword(password, foundUser.password, env, keys) : false;

  if (!foundUser || !passwordValid) {
    const prevAttemptMs = attemptRow?.last_attempt_at ? new Date(attemptRow.last_attempt_at).getTime() : 0;
    const prevLockExpired = attemptRow?.locked_until ? new Date(attemptRow.locked_until).getTime() <= nowMs : false;
    const windowExpired = !prevAttemptMs || nowMs - prevAttemptMs > LOGIN_LOCKOUT_MS || prevLockExpired;
    const nextCount = (windowExpired ? 0 : Number(attemptRow?.failed_count || 0)) + 1;
    const isNowLocked = nextCount >= MAX_FAILED_LOGIN_ATTEMPTS;
    const lockedUntil = isNowLocked ? new Date(nowMs + LOGIN_LOCKOUT_MS).toISOString() : null;

    await withD1Retry(() =>
      env.DB.prepare(
        `INSERT INTO login_attempts (email_hash, failed_count, locked_until, last_attempt_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(email_hash) DO UPDATE SET
           failed_count = excluded.failed_count,
           locked_until = excluded.locked_until,
           last_attempt_at = excluded.last_attempt_at`
      )
        .bind(attemptKey, nextCount, lockedUntil, nowIso)
        .run()
    );

    if (isNowLocked) {
      const retryAfterSeconds = Math.ceil(LOGIN_LOCKOUT_MS / 1000);
      return jsonResponse(
        {
          success: false,
          locked: true,
          attemptsRemaining: 0,
          maxAttempts: MAX_FAILED_LOGIN_ATTEMPTS,
          retryAfterSeconds,
          message: `Too many wrong password attempts (${MAX_FAILED_LOGIN_ATTEMPTS}/${MAX_FAILED_LOGIN_ATTEMPTS}). Account login is locked for 15 minutes.`,
        },
        429,
        { "Retry-After": String(retryAfterSeconds) }
      );
    }

    const attemptsRemaining = MAX_FAILED_LOGIN_ATTEMPTS - nextCount;
    return jsonResponse(
      {
        success: false,
        locked: false,
        attemptsRemaining,
        maxAttempts: MAX_FAILED_LOGIN_ATTEMPTS,
        message: `Invalid credentials. ${attemptsRemaining} ${attemptsRemaining === 1 ? "attempt" : "attempts"} remaining before temporary lockout.`,
      },
      401
    );
  }

  // Clear failed-attempt counter on verified login
  await withD1Retry(() =>
    env.DB.prepare("DELETE FROM login_attempts WHERE email_hash = ?").bind(attemptKey).run()
  );

  let upgradedPassword = foundUser.password;
  let upgradedEmail = foundUser.email;
  let upgradedEmailHash = foundUser.email_hash;
  let upgradedPhone = foundUser.phone;
  let upgradedAddress = foundUser.address;
  let needsSave = false;

  if (!foundUser.password.startsWith("enc:v1:")) {
    upgradedPassword = await hashPassword(password, env, keys);
    needsSave = true;
  }

  const resolvedPlainEmail = ((await decryptField(foundUser.email, env, keys)) || normalizedEmail).trim().toLowerCase();
  const computedUserEmailHash = await blindIndex(resolvedPlainEmail, env, keys);
  if (!foundUser.email_hash || !foundUser.email.startsWith("enc:v1:")) {
    upgradedEmail = await encryptField(resolvedPlainEmail, env, keys);
    upgradedEmailHash = computedUserEmailHash;
    if (foundUser.phone && !foundUser.phone.startsWith("enc:v1:")) {
      upgradedPhone = await encryptField(foundUser.phone, env, keys);
    }
    if (foundUser.address && !foundUser.address.startsWith("enc:v1:")) {
      upgradedAddress = await encryptField(foundUser.address, env, keys);
    }
    needsSave = true;
  }

  if (needsSave) {
    await withD1Retry(() =>
      env.DB.prepare(
        `UPDATE users SET email = ?, email_hash = ?, password = ?, phone = ?, address = ?, updated_at = ? WHERE id = ?`
      )
        .bind(
          upgradedEmail,
          upgradedEmailHash,
          upgradedPassword,
          upgradedPhone,
          upgradedAddress,
          nowIso,
          foundUser.id
        )
        .run()
    );
  }

  const plainEmail = (await decryptField(upgradedEmail, env, keys)) || resolvedPlainEmail;
  const token = await generateToken(
    { id: foundUser.id, email: plainEmail, name: foundUser.name, role: foundUser.role || "user" },
    env
  );

  ctx.waitUntil(
    recordActivity(
      request,
      env,
      "USER_LOGIN",
      { name: foundUser.name, emailHash: computedUserEmailHash },
      { id: foundUser.id, email: computedUserEmailHash }
    )
  );

  return jsonResponse({
    success: true,
    message: "Login successful!",
    token,
    user: toSessionUserObject(foundUser),
  });
}

export async function handleGetProfile(request: Request, env: Env): Promise<Response> {
  const authUser = await authenticateRequest(request, env);
  if (!authUser) {
    return jsonResponse({ success: false, message: "Authentication required. Please log in." }, 401);
  }

  const user = await withD1Retry(() =>
    env.DB.prepare(
      `SELECT id, name, email, email_hash, password, phone, address, role, created_at, updated_at FROM users WHERE id = ?`
    )
      .bind(authUser.id)
      .first<UserRow>()
  );

  if (!user) {
    return jsonResponse({ success: false, message: "User not found" }, 404);
  }

  return jsonResponse({ success: true, user: await toSafeUserObject(user, env) });
}

export async function handleUpdateProfile(request: Request, env: Env): Promise<Response> {
  const authUser = await authenticateRequest(request, env);
  if (!authUser) {
    return jsonResponse({ success: false, message: "Authentication required. Please log in." }, 401);
  }

  const body = await readJsonBody<{ name?: string; phone?: string; address?: string }>(request);
  const existing = await withD1Retry(() =>
    env.DB.prepare(
      `SELECT id, name, email, email_hash, password, phone, address, role, created_at, updated_at FROM users WHERE id = ?`
    )
      .bind(authUser.id)
      .first<UserRow>()
  );

  if (!existing) {
    return jsonResponse({ success: false, message: "User not found" }, 404);
  }

  if (body?.phone !== undefined && !isAllowedRegionalPhone(body.phone)) {
    return jsonResponse(
      {
        success: false,
        message:
          "Only India (+91) and nearby South Asian (+977, +975, +880, +94, +960, +95, +92) or local phone numbers are accepted.",
      },
      400
    );
  }

  const nextName = body?.name ? String(body.name).trim().slice(0, 60) : existing.name;
  const nextPhone =
    body?.phone !== undefined ? await encryptField(String(body.phone).trim().slice(0, 20), env) : existing.phone;
  const nextAddress =
    body?.address !== undefined
      ? await encryptField(String(body.address).trim().slice(0, 300), env)
      : existing.address;
  const nowIso = new Date().toISOString();

  await withD1Retry(() =>
    env.DB.prepare("UPDATE users SET name = ?, phone = ?, address = ?, updated_at = ? WHERE id = ?")
      .bind(nextName, nextPhone, nextAddress, nowIso, authUser.id)
      .run()
  );

  const updated: UserRow = {
    ...existing,
    name: nextName,
    phone: nextPhone,
    address: nextAddress,
    updated_at: nowIso,
  };

  return jsonResponse({
    success: true,
    message: "Profile updated successfully!",
    user: await toSafeUserObject(updated, env),
  });
}

export async function handleDeleteAccount(request: Request, env: Env): Promise<Response> {
  const authUser = await authenticateRequest(request, env);
  if (!authUser || !authUser.id) {
    return jsonResponse({ success: false, message: "Authentication required. Please log in." }, 401);
  }

  const nowIso = new Date().toISOString();
  await withD1Retry(() =>
    env.DB.prepare(
      `UPDATE orders
       SET user_id = 'deleted-user',
           user_email = 'deleted@anonymized.local',
           customer_name = 'Deleted User',
           customer_phone = '',
           delivery_address = 'Removed per user deletion request',
           updated_at = ?
       WHERE user_id = ? OR user_email = ?`
    )
      .bind(nowIso, authUser.id, authUser.email || "")
      .run()
  );

  const del = await withD1Retry(() =>
    env.DB.prepare("DELETE FROM users WHERE id = ?").bind(authUser.id).run()
  );
  if (!del.meta.changes) {
    return jsonResponse({ success: false, message: "User not found" }, 404);
  }

  return jsonResponse({
    success: true,
    message: "Your account and personal data have been deleted.",
  });
}

export async function handleClientActivity(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const authUser = await authenticateRequest(request, env);
  if (!authUser) {
    return jsonResponse({ success: false, message: "Authentication required. Please log in." }, 401);
  }

  const body = await readJsonBody<{ action?: string; details?: Record<string, unknown> }>(request);
  const action = body?.action;
  if (!action || !ALLOWED_CLIENT_ACTIONS.has(String(action))) {
    return jsonResponse({ success: false, message: "Invalid action" }, 400);
  }

  const safeDetails: Record<string, string | number | boolean> = {};
  if (body?.details && typeof body.details === "object" && !Array.isArray(body.details)) {
    for (const [key, value] of Object.entries(body.details).slice(0, 12)) {
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        safeDetails[String(key).slice(0, 40)] = typeof value === "string" ? value.slice(0, 200) : value;
      }
    }
  }

  ctx.waitUntil(recordActivity(request, env, action, safeDetails, authUser));
  return jsonResponse({ success: true, message: "Activity logged to database" }, 201);
}
