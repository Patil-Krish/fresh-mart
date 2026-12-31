const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');

let workerCrypto;
let workerAuth;

test.before(async () => {
  workerCrypto = await import(pathToFileURL(path.resolve(__dirname, '../frontend/worker/crypto.ts')).href);
  workerAuth = await import(pathToFileURL(path.resolve(__dirname, '../frontend/worker/routes/auth.ts')).href);
});

function createMockDb() {
  const users = new Map();
  const attempts = new Map();

  function makeStatement(sql) {
    let args = [];
    const stmt = {
      bind(...params) {
        args = params;
        return stmt;
      },
      async first() {
        const s = sql.replace(/\s+/g, ' ').trim();
        if (s.includes('FROM users WHERE email_hash = ? OR email = ?')) {
          const [hash, email] = args;
          for (const u of users.values()) {
            if (u.email_hash === hash || u.email === email) return { ...u };
          }
          return null;
        }
        if (s.includes('FROM users WHERE id = ?')) {
          const u = users.get(args[0]);
          return u ? { ...u } : null;
        }
        if (s.includes('FROM login_attempts WHERE email_hash = ?')) {
          const row = attempts.get(args[0]);
          return row ? { ...row } : null;
        }
        return null;
      },
      async run() {
        const s = sql.replace(/\s+/g, ' ').trim();
        if (s.startsWith('CREATE TABLE IF NOT EXISTS login_attempts')) {
          return { meta: { changes: 0 } };
        }
        if (s.startsWith('INSERT INTO users')) {
          const [id, name, email, email_hash, password, phone, address, role, created_at, updated_at] = args;
          users.set(id, { id, name, email, email_hash, password, phone, address, role, created_at, updated_at });
          return { meta: { changes: 1 } };
        }
        if (s.startsWith('UPDATE users SET email = ?')) {
          const [email, email_hash, password, phone, address, updated_at, id] = args;
          const existing = users.get(id);
          if (existing) {
            users.set(id, { ...existing, email, email_hash, password, phone, address, updated_at });
          }
          return { meta: { changes: existing ? 1 : 0 } };
        }
        if (s.startsWith('INSERT INTO login_attempts')) {
          const [email_hash, failed_count, locked_until, last_attempt_at] = args;
          attempts.set(email_hash, { email_hash, failed_count, locked_until, last_attempt_at });
          return { meta: { changes: 1 } };
        }
        if (s.startsWith('DELETE FROM login_attempts WHERE email_hash = ?')) {
          const existed = attempts.delete(args[0]);
          return { meta: { changes: existed ? 1 : 0 } };
        }
        return { meta: { changes: 0 } };
      },
      async all() {
        return { results: [] };
      },
    };
    return stmt;
  }

  return {
    users,
    attempts,
    prepare(sql) {
      return makeStatement(sql);
    },
  };
}

function createEnv(db) {
  return {
    DB: db,
    JWT_SECRET: crypto.randomBytes(48).toString('hex'),
  };
}

const dummyCtx = {
  waitUntil() {},
  passThroughOnException() {},
};

test('Worker Authentication, Encrypted Passwords & 5-Try Lockout', async (t) => {
  await t.test('hashPassword wraps PBKDF2-SHA512 inside AES-256-GCM enc:v1: and rejects plaintext', async () => {
    const env = createEnv(createMockDb());
    const stored1 = await workerCrypto.hashPassword('FreshMart@2026!', env);
    const stored2 = await workerCrypto.hashPassword('FreshMart@2026!', env);

    assert.ok(stored1.startsWith('enc:v1:'));
    assert.notStrictEqual(stored1, stored2);

    const decrypted = await workerCrypto.decryptField(stored1, env);
    assert.ok(decrypted.startsWith('pbkdf2$100000$'));

    assert.strictEqual(await workerCrypto.verifyPassword('FreshMart@2026!', stored1, env), true);
    assert.strictEqual(await workerCrypto.verifyPassword('WrongPass@2026', stored1, env), false);
    assert.strictEqual(await workerCrypto.verifyPassword('plaintext123', 'plaintext123', env), false);
  });

  await t.test('Signup stores encrypted password, login works by Email and User ID, and upgrades pbkdf2$ to enc:v1:', async () => {
    const db = createMockDb();
    const env = createEnv(db);

    const blankPassReq = new Request('https://freshmart.local/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: 'testuser@freshmart.local', password: '        ' }),
    });
    const blankRes = await workerAuth.handleSignup(blankPassReq, env, dummyCtx);
    assert.strictEqual(blankRes.status, 400);

    const signupReq = new Request('https://freshmart.local/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Krish Shopper', email: 'krish@freshmart.local', password: 'StrongUser#2026' }),
    });
    const signupRes = await workerAuth.handleSignup(signupReq, env, dummyCtx);
    assert.strictEqual(signupRes.status, 201);
    const signupBody = await signupRes.json();
    const userId = signupBody.user.id;
    const savedUser = db.users.get(userId);
    assert.ok(savedUser.password.startsWith('enc:v1:'));
    assert.ok(savedUser.email.startsWith('enc:v1:'));

    // Authenticate using 24-char User ID
    const idLoginReq = new Request('https://freshmart.local/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: userId, password: 'StrongUser#2026' }),
    });
    const idLoginRes = await workerAuth.handleLogin(idLoginReq, env, dummyCtx);
    assert.strictEqual(idLoginRes.status, 200);

    // Seed legacy pbkdf2$ password and verify login transparently encrypts it to enc:v1:
    const legacyPbkdf2 = await workerCrypto.hashPassword('LegacyPass@2026');
    assert.ok(legacyPbkdf2.startsWith('pbkdf2$100000$'));
    savedUser.password = legacyPbkdf2;
    db.users.set(userId, savedUser);

    const emailLoginReq = new Request('https://freshmart.local/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'krish@freshmart.local', password: 'LegacyPass@2026' }),
    });
    const emailLoginRes = await workerAuth.handleLogin(emailLoginReq, env, dummyCtx);
    assert.strictEqual(emailLoginRes.status, 200);
    assert.ok(db.users.get(userId).password.startsWith('enc:v1:'));
  });

  await t.test('Locks account after 5 failed password tries and blocks even correct password during cooldown', async () => {
    const db = createMockDb();
    const env = createEnv(db);

    await workerAuth.handleSignup(
      new Request('https://freshmart.local/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Lockout User', email: 'locktest@freshmart.local', password: 'CorrectPass#2026' }),
      }),
      env,
      dummyCtx
    );

    for (let i = 1; i <= 4; i++) {
      const badRes = await workerAuth.handleLogin(
        new Request('https://freshmart.local/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'locktest@freshmart.local', password: `WrongPass#${i}` }),
        }),
        env,
        dummyCtx
      );
      assert.strictEqual(badRes.status, 401);
      const data = await badRes.json();
      assert.strictEqual(data.locked, false);
      assert.strictEqual(data.attemptsRemaining, 5 - i);
    }

    // 5th failed try triggers 429 lockout
    const fifthRes = await workerAuth.handleLogin(
      new Request('https://freshmart.local/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'locktest@freshmart.local', password: 'WrongPass#5' }),
      }),
      env,
      dummyCtx
    );
    assert.strictEqual(fifthRes.status, 429);
    const fifthData = await fifthRes.json();
    assert.strictEqual(fifthData.locked, true);
    assert.strictEqual(fifthData.attemptsRemaining, 0);
    assert.ok(fifthData.retryAfterSeconds > 0);
    assert.ok(fifthRes.headers.get('Retry-After'));

    // Correct password is still blocked while locked
    const blockedGoodRes = await workerAuth.handleLogin(
      new Request('https://freshmart.local/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'locktest@freshmart.local', password: 'CorrectPass#2026' }),
      }),
      env,
      dummyCtx
    );
    assert.strictEqual(blockedGoodRes.status, 429);
    assert.strictEqual((await blockedGoodRes.json()).locked, true);
  });
});

const { describe: regionDescribe, test: regionTest } = require('node:test');

regionDescribe('Regional Registration & Phone Restriction (India & Neighbors)', () => {
  function createRegionEnv() {
    const users = new Map();
    const DB = {
      prepare(sql) {
        let params = [];
        return {
          bind(...args) {
            params = args;
            return this;
          },
          async run() {
            if (/INSERT INTO users/i.test(sql)) {
              const [id, name, email, email_hash, password, phone, address, role, created_at, updated_at] = params;
              users.set(id, { id, name, email, email_hash, password, phone, address, role, created_at, updated_at });
            } else if (/UPDATE users/i.test(sql)) {
              const [name, phone, address, updated_at, id] = params;
              const existing = users.get(id);
              if (existing) {
                users.set(id, { ...existing, name, phone, address, updated_at });
              }
            }
            return { meta: { changes: 1 } };
          },
          async first() {
            if (/SELECT .* FROM users WHERE email_hash = \? OR email = \?/i.test(sql)) {
              const [emailHash, email] = params;
              for (const row of users.values()) {
                if (row.email_hash === emailHash || row.email === email) return row;
              }
              return null;
            }
            if (/SELECT .* FROM users WHERE id = \?/i.test(sql)) {
              return users.get(params[0]) || null;
            }
            return null;
          },
          async all() {
            return { results: [] };
          },
        };
      },
      async batch() {
        return [];
      },
    };
    const limiter = { async limit() { return { success: true }; } };
    return {
      users,
      env: {
        DB,
        AUTH_LIMITER: limiter,
        API_LIMITER: limiter,
        JWT_SECRET: 'region-test-jwt-secret-key-32chars-minimum-2026-secure',
        ENCRYPTION_SECRET: 'region-test-aes-secret-key-32chars-minimum-2026-secure',
        ADMIN_EMAILS: '',
        RESEND_API_KEY: '',
        EMAIL_FROM: '',
      },
      ctx: { waitUntil() {}, passThroughOnException() {} },
    };
  }

  regionTest('checkRequestRegion and isAllowedRegionalPhone enforce India & immediate neighbors only', async () => {
    const security = await import('../frontend/worker/security.ts');
    const backendSecurity = require('../backend/middleware/security');

    for (const code of ['IN', 'NP', 'BT', 'BD', 'LK', 'MV', 'MM', 'PK']) {
      const req = new Request('https://freshmart.local/signup', { headers: { 'cf-ipcountry': code } });
      assert.strictEqual(security.checkRequestRegion(req).allowed, true, `Worker should allow ${code}`);
      assert.strictEqual(
        backendSecurity.checkRequestRegion({ headers: { 'cf-ipcountry': code } }).allowed,
        true,
        `Express should allow ${code}`
      );
    }

    for (const blocked of ['US', 'GB', 'DE', 'AU', 'AE', 'CA', 'XX', 'T1']) {
      const req = new Request('https://freshmart.local/signup', { headers: { 'cf-ipcountry': blocked } });
      const res = security.checkRequestRegion(req);
      assert.strictEqual(res.allowed, false, `Worker should block ${blocked}`);
      assert.strictEqual(res.country, blocked);
      assert.strictEqual(
        backendSecurity.checkRequestRegion({ headers: { 'cf-ipcountry': blocked } }).allowed,
        false,
        `Express should block ${blocked}`
      );
    }

    for (const validPhone of [
      undefined,
      '',
      '+91 98765 43210',
      '9876543210',
      '+977 9841234567',
      '+975 17123456',
      '+880 1712345678',
      '+94 771234567',
      '+960 7771234',
      '+95 912345678',
      '+92 3001234567',
    ]) {
      assert.strictEqual(security.isAllowedRegionalPhone(validPhone), true, `Should accept ${validPhone}`);
      assert.strictEqual(backendSecurity.isAllowedRegionalPhone(validPhone), true, `Express accept ${validPhone}`);
    }

    for (const badPhone of ['+1 415 555 0199', '001 415 555 0199', '+44 7700 900077', '+86 13800138000', '15551234567', 'not-a-phone']) {
      assert.strictEqual(security.isAllowedRegionalPhone(badPhone), false, `Should reject ${badPhone}`);
      assert.strictEqual(backendSecurity.isAllowedRegionalPhone(badPhone), false, `Express reject ${badPhone}`);
    }
  });

  regionTest('Worker GET /api/region, POST /signup, and PUT /api/me enforce regional restrictions', async () => {
    const authMod = await import('../frontend/worker/routes/auth.ts');
    const { users, env, ctx } = createRegionEnv();

    // GET /api/region reflects edge country
    const usRegionRes = await authMod.handleRegionCheck(
      new Request('https://freshmart.local/api/region', { headers: { 'cf-ipcountry': 'US' } })
    );
    assert.strictEqual(usRegionRes.status, 200);
    assert.strictEqual((await usRegionRes.json()).allowed, false);

    const inRegionRes = await authMod.handleRegionCheck(
      new Request('https://freshmart.local/api/region', { headers: { 'cf-ipcountry': 'IN' } })
    );
    assert.strictEqual((await inRegionRes.json()).allowed, true);

    // Block signup from outside India & neighbors (US header & cf.country = DE)
    const blockedHeaderRes = await authMod.handleSignup(
      new Request('https://freshmart.local/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'cf-ipcountry': 'US' },
        body: JSON.stringify({ name: 'Outside User', email: 'us@example.com', password: 'ValidPass#2026' }),
      }),
      env,
      ctx
    );
    assert.strictEqual(blockedHeaderRes.status, 403);
    assert.strictEqual((await blockedHeaderRes.json()).code, 'REGION_RESTRICTED');

    const cfReq = new Request('https://freshmart.local/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Euro User', email: 'de@example.com', password: 'ValidPass#2026' }),
    });
    Object.defineProperty(cfReq, 'cf', { value: { country: 'DE' } });
    const blockedCfRes = await authMod.handleSignup(cfReq, env, ctx);
    assert.strictEqual(blockedCfRes.status, 403);
    assert.strictEqual(users.size, 0);

    // Reject foreign +1 phone number even when header is IN
    const foreignPhoneRes = await authMod.handleSignup(
      new Request('https://freshmart.local/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'cf-ipcountry': 'IN' },
        body: JSON.stringify({
          name: 'Bad Phone User',
          email: 'badphone@example.com',
          password: 'ValidPass#2026',
          phone: '+1 415 555 0199',
        }),
      }),
      env,
      ctx
    );
    assert.strictEqual(foreignPhoneRes.status, 400);
    assert.strictEqual(users.size, 0);

    // Allow India (IN) and Neighbor (NP) registrations with regional phones
    const okInRes = await authMod.handleSignup(
      new Request('https://freshmart.local/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'cf-ipcountry': 'IN' },
        body: JSON.stringify({
          name: 'Aarav India',
          email: 'aarav.in@example.com',
          password: 'ValidPass#2026',
          phone: '+91 98765 43210',
        }),
      }),
      env,
      ctx
    );
    assert.strictEqual(okInRes.status, 201);
    const inBody = await okInRes.json();
    assert.ok(inBody.token);

    const okNpRes = await authMod.handleSignup(
      new Request('https://freshmart.local/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'cf-ipcountry': 'NP' },
        body: JSON.stringify({
          name: 'Sita Nepal',
          email: 'sita.np@example.com',
          password: 'ValidPass#2026',
          phone: '+977 9841234567',
        }),
      }),
      env,
      ctx
    );
    assert.strictEqual(okNpRes.status, 201);
    assert.strictEqual(users.size, 2);

    // Reject foreign phone update via PUT /api/me while allowing regional phone update
    const badProfileRes = await authMod.handleUpdateProfile(
      new Request('https://freshmart.local/api/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${inBody.token}` },
        body: JSON.stringify({ phone: '+44 7700 900077' }),
      }),
      env
    );
    assert.strictEqual(badProfileRes.status, 400);

    const okProfileRes = await authMod.handleUpdateProfile(
      new Request('https://freshmart.local/api/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${inBody.token}` },
        body: JSON.stringify({ phone: '+91 98201 11223' }),
      }),
      env
    );
    assert.strictEqual(okProfileRes.status, 200);
  });

  regionTest('Express authController.signup blocks non-regional GeoIP and foreign phones', async () => {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      process.env.JWT_SECRET = 'express-unit-test-jwt-secret-32chars-minimum-2026-ok';
    }
    if (!process.env.ENCRYPTION_SECRET || process.env.ENCRYPTION_SECRET.length < 32) {
      process.env.ENCRYPTION_SECRET = 'express-unit-test-aes-secret-32chars-minimum-2026-ok';
    }
    const authController = require('../backend/controllers/authController');

    const invoke = async (headers, body) => {
      let statusCode = 200;
      let jsonPayload = null;
      const req = { headers, body };
      const res = {
        status(code) {
          statusCode = code;
          return this;
        },
        json(payload) {
          jsonPayload = payload;
          return this;
        },
      };
      await authController.signup(req, res);
      return { statusCode, jsonPayload };
    };

    const usRes = await invoke(
      { 'cf-ipcountry': 'US' },
      { name: 'Outside Express', email: 'us.express@example.com', password: 'ValidPass#2026' }
    );
    assert.strictEqual(usRes.statusCode, 403);
    assert.strictEqual(usRes.jsonPayload.code, 'REGION_RESTRICTED');

    const foreignPhoneRes = await invoke(
      { 'cf-ipcountry': 'IN' },
      {
        name: 'Bad Phone Express',
        email: 'bad.express@example.com',
        password: 'ValidPass#2026',
        phone: '+1 415 555 0199',
      }
    );
    assert.strictEqual(foreignPhoneRes.statusCode, 400);
  });
});
