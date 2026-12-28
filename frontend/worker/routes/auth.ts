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
import { checkRateLimit, clientIp, jsonResponse, readJsonBody } from "../security.ts";

const ALLOWED_CLIENT_ACTIONS = new Set([
  "CART_ADD",
  "CART_REMOVE",
  "SEARCH",
  "VIEW_PRODUCT",
  "VIEW_PAGE",
]);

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

export async function handleSignup(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const allowed = await checkRateLimit(env.AUTH_LIMITER, `signup:${clientIp(request)}`);
  if (!allowed) {
    return jsonResponse(
      { success: false, message: "Too many signup attempts. Please slow down and try again shortly." },
      429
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

  if (!name || !email || !password) {
    return jsonResponse({ success: false, message: "Name, email, and password are required" }, 400);
  }

  const cleanName = String(name).trim().slice(0, 60);
  const normalizedEmail = String(email).trim().toLowerCase().slice(0, 100);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return jsonResponse({ success: false, message: "Invalid email format" }, 400);
  }

  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return jsonResponse({ success: false, message: "Password must be 8 to 128 characters long" }, 400);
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
    hashPassword(password),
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

  const body = await readJsonBody<{ email?: string; password?: string }>(request);
  const email = body?.email;
  const password = body?.password;

  if (!email || !password) {
    return jsonResponse({ success: false, message: "Email and password are required" }, 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const emailHash = await blindIndex(normalizedEmail, env);

  const foundUser = await withD1Retry(() =>
    env.DB.prepare(
      `SELECT id, name, email, email_hash, password, phone, address, role, created_at, updated_at
       FROM users WHERE email_hash = ? OR email = ?`
    )
      .bind(emailHash, normalizedEmail)
      .first<UserRow>()
  );

  if (!foundUser || !(await verifyPassword(String(password), foundUser.password))) {
    return jsonResponse({ success: false, message: "Invalid email or password" }, 401);
  }

  let upgradedPassword = foundUser.password;
  let upgradedEmail = foundUser.email;
  let upgradedEmailHash = foundUser.email_hash;
  let upgradedPhone = foundUser.phone;
  let upgradedAddress = foundUser.address;
  let needsSave = false;

  if (!foundUser.password.startsWith("pbkdf2$")) {
    upgradedPassword = await hashPassword(String(password));
    needsSave = true;
  }
  if (!foundUser.email_hash || !foundUser.email.startsWith("enc:v1:")) {
    upgradedEmail = await encryptField(normalizedEmail, env);
    upgradedEmailHash = emailHash;
    if (foundUser.phone && !foundUser.phone.startsWith("enc:v1:")) {
      upgradedPhone = await encryptField(foundUser.phone, env);
    }
    if (foundUser.address && !foundUser.address.startsWith("enc:v1:")) {
      upgradedAddress = await encryptField(foundUser.address, env);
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
          new Date().toISOString(),
          foundUser.id
        )
        .run()
    );
  }

  const plainEmail = (await decryptField(upgradedEmail, env)) || normalizedEmail;
  const token = await generateToken(
    { id: foundUser.id, email: plainEmail, name: foundUser.name, role: foundUser.role || "user" },
    env
  );

  ctx.waitUntil(
    recordActivity(
      request,
      env,
      "USER_LOGIN",
      { name: foundUser.name, emailHash },
      { id: foundUser.id, email: emailHash }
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
