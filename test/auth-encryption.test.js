const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');

process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(48).toString('hex');

const {
  hashPassword,
  verifyPassword,
  blindIndex,
  encryptField,
  decryptField
} = require('../backend/middleware/auth');

test('Credential Encryption — AES-256-GCM & PBKDF2-SHA512', async (t) => {
  await t.test('encryptField & decryptField round-trip and use unique random IVs', () => {
    const email = 'customer@freshmart.com';
    const enc1 = encryptField(email);
    const enc2 = encryptField(email);

    assert.ok(enc1.startsWith('enc:v1:'), 'Ciphertext should carry enc:v1: prefix');
    assert.notStrictEqual(enc1, email, 'Ciphertext must not match plaintext');
    assert.notStrictEqual(enc1, enc2, 'Each encryption must use a fresh random IV');
    assert.strictEqual(decryptField(enc1), email);
    assert.strictEqual(decryptField(enc2), email);
  });

  await t.test('blindIndex is deterministic and case-insensitive for login lookup', () => {
    const h1 = blindIndex('User@Example.com ');
    const h2 = blindIndex('user@example.com');
    assert.strictEqual(h1, h2);
    assert.strictEqual(h1.length, 64);
    assert.notStrictEqual(h1, 'user@example.com');
  });

  await t.test('PBKDF2-SHA512 password hashing verifies correct password and rejects wrong one', () => {
    const hash = hashPassword('StrongPass@2026');
    assert.ok(hash.startsWith('pbkdf2$100000$'));
    assert.strictEqual(verifyPassword('StrongPass@2026', hash), true);
    assert.strictEqual(verifyPassword('WrongPass@2026', hash), false);
  });
});
