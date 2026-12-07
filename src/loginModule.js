"use strict";

const { findUserByUsername, getDefaultDatabase, verifyPassword } = require("./database");

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,32}$/;
const PASSWORD_UPPERCASE = /[A-Z]/;
const PASSWORD_LOWERCASE = /[a-z]/;
const PASSWORD_DIGIT = /[0-9]/;
const PASSWORD_SPECIAL = /[^A-Za-z0-9]/;

/**
 * Validates a SHMS username.
 * Rules: non-empty string, 3-32 chars, letters/digits/._- only, no whitespace.
 * @param {string} username - Username input to validate.
 * @returns {"Valid"|"Invalid"} Validation result.
 */
function validateUsername(username) {
  if (typeof username !== "string") {
    return "Invalid";
  }
  const trimmed = username.trim();
  if (trimmed.length === 0 || !USERNAME_PATTERN.test(trimmed)) {
    return "Invalid";
  }
  return "Valid";
}

/**
 * Validates a SHMS password against security policy.
 * Rules: non-empty string, min 8 chars, must include uppercase, lowercase, digit, and special char.
 * @param {string} password - Password input to validate.
 * @returns {"Valid"|"Invalid"} Validation result.
 */
function validatePassword(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "Invalid";
  }
  const hasComplexity =
    PASSWORD_UPPERCASE.test(password) &&
    PASSWORD_LOWERCASE.test(password) &&
    PASSWORD_DIGIT.test(password) &&
    PASSWORD_SPECIAL.test(password);

  return hasComplexity ? "Valid" : "Invalid";
}

/**
 * Verifies user credentials against the real SQLite database.
 * @param {string} username - Account username.
 * @param {string} password - Plaintext password.
 * @param {import("node:sqlite").DatabaseSync} [db] - Optional SQLite database connection.
 * @returns {boolean} True when credentials match an active user; otherwise false.
 */
function checkCredentials(username, password, db = getDefaultDatabase()) {
  if (validateUsername(username) !== "Valid" || typeof password !== "string" || password.length === 0) {
    return false;
  }
  const userRecord = findUserByUsername(db, username.trim());
  if (!userRecord) {
    return false;
  }
  return verifyPassword(password, userRecord.password_hash);
}

/**
 * Authenticates a user using the three-branch conditional control flow.
 * @param {string} username - Username submitted from the login form.
 * @param {string} password - Password submitted from the login form.
 * @param {import("node:sqlite").DatabaseSync} [db] - Optional SQLite database connection.
 * @returns {"Invalid Input"|"Login Successful"|"Access Denied"} Authentication outcome.
 */
function authenticateUser(username, password, db = getDefaultDatabase()) {
  if (username === "" || password === "") {
    return "Invalid Input";
  } else if (checkCredentials(username, password, db)) {
    return "Login Successful";
  } else {
    return "Access Denied";
  }
}

module.exports = {
  authenticateUser,
  checkCredentials,
  validatePassword,
  validateUsername,
};
