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
