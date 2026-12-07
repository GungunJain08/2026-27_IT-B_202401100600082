"use strict";

const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const HASH_KEY_LENGTH = 64;

/**
 * Generates a salted scrypt password hash in `salt:derivedKey` hex format.
 * @param {string} password - Plaintext password.
 * @returns {string} Salted scrypt hash.
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, HASH_KEY_LENGTH).toString("hex");
  return `${salt}:${derivedKey}`;
}

/**
 * Verifies a plaintext password against a stored `salt:derivedKey` hash in constant time.
 * @param {string} password - Plaintext password to check.
 * @param {string} storedHash - Stored hash from SQLite.
 * @returns {boolean} True if password matches.
 */
function verifyPassword(password, storedHash) {
  if (typeof password !== "string" || typeof storedHash !== "string") {
    return false;
  }
  const parts = storedHash.split(":");
  if (parts.length !== 2) {
    return false;
  }
  const [salt, keyHex] = parts;
  const expectedBuffer = Buffer.from(keyHex, "hex");
  const actualBuffer = crypto.scryptSync(password, salt, HASH_KEY_LENGTH);
  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

/**
 * Initializes a real SQLite database with the SHMS `users` schema and default accounts.
 * @param {string} [dbPath=":memory:"] - Path to SQLite file or `:memory:`.
 * @returns {DatabaseSync} Initialized SQLite database connection.
 */
function createDatabase(dbPath = ":memory:") {
  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('Patient', 'Staff', 'Admin')),
      full_name TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  seedDefaultUsers(db);
  return db;
}

/**
 * Inserts default SHMS users if they do not already exist.
 * @param {DatabaseSync} db - Active SQLite database handle.
 */
function seedDefaultUsers(db) {
  const defaultUsers = [
    { username: "admin", password: "Admin@123", role: "Admin", fullName: "Hospital Administrator" },
    { username: "dr_sharma", password: "Doctor@123", role: "Staff", fullName: "Dr. Ananya Sharma" },
    { username: "patient_rohan", password: "Patient@123", role: "Patient", fullName: "Rohan Mehta" },
  ];

  const existingCheck = db.prepare("SELECT id FROM users WHERE username = ?");
  const insertStmt = db.prepare(
    "INSERT INTO users (username, password_hash, role, full_name, is_active) VALUES (?, ?, ?, ?, 1)"
  );

  for (const user of defaultUsers) {
    const row = existingCheck.get(user.username);
    if (!row) {
      insertStmt.run(user.username, hashPassword(user.password), user.role, user.fullName);
    }
  }
}

/**
 * Fetches an active user record by username from SQLite.
 * @param {DatabaseSync} db - Active SQLite database handle.
 * @param {string} username - Username to look up.
 * @returns {object|null} User record or null if not found.
 */
function findUserByUsername(db, username) {
  const stmt = db.prepare(
    "SELECT id, username, password_hash, role, full_name, is_active FROM users WHERE username = ? AND is_active = 1"
  );
  return stmt.get(username) || null;
}

/**
 * Registers a new user in the SQLite `users` table.
 * @param {DatabaseSync} db - Active SQLite database handle.
 * @param {object} userData - User details.
 * @param {string} userData.username - Unique username.
 * @param {string} userData.password - Plaintext password (hashed before storage).
 * @param {string} userData.role - One of 'Patient', 'Staff', 'Admin'.
 * @param {string} userData.fullName - Full display name.
 * @returns {number} Inserted row ID.
 */
function createUser(db, { username, password, role, fullName }) {
  const insertStmt = db.prepare(
    "INSERT INTO users (username, password_hash, role, full_name, is_active) VALUES (?, ?, ?, ?, 1)"
  );
  const result = insertStmt.run(username, hashPassword(password), role, fullName);
  return Number(result.lastInsertRowid);
}

let defaultDbInstance = null;

/**
 * Returns the shared in-process SQLite database instance for SHMS.
 * @returns {DatabaseSync} Shared SQLite handle.
 */
function getDefaultDatabase() {
  if (!defaultDbInstance) {
    defaultDbInstance = createDatabase(":memory:");
  }
  return defaultDbInstance;
}

module.exports = {
  createDatabase,
  createUser,
  findUserByUsername,
  getDefaultDatabase,
  hashPassword,
  verifyPassword,
};
