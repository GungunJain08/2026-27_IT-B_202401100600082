"use strict";

const { after, before, describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { createDatabase } = require("../src/database");
const {
  checkCredentials,
  validatePassword,
  validateUsername,
} = require("../src/loginModule");

describe("Unit Testing — SHMS Login Module", () => {
  let tempDir;
  let db;

  before(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "shms-unit-"));
    db = createDatabase(path.join(tempDir, "shms_unit.sqlite"));
  });

  after(() => {
    db.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("UT01: validateUsername('admin') returns 'Valid'", () => {
    const actual = validateUsername("admin");
    assert.equal(actual, "Valid");
  });

  it("UT02: validateUsername('') (Empty) returns 'Invalid'", () => {
    const actual = validateUsername("");
    assert.equal(actual, "Invalid");
  });

  it("UT03: validatePassword('abc') returns 'Invalid'", () => {
    const actual = validatePassword("abc");
    assert.equal(actual, "Invalid");
  });

  it("UT04: validatePassword('Admin@123') returns 'Valid'", () => {
    const actual = validatePassword("Admin@123");
    assert.equal(actual, "Valid");
  });

  it("UT05: checkCredentials() with incorrect credentials returns false", () => {
    const actual = checkCredentials("admin", "WrongPass@1", db);
    assert.equal(actual, false);
  });

  it("UT06: checkCredentials() with valid stored credentials returns true", () => {
    const actual = checkCredentials("admin", "Admin@123", db);
    assert.equal(actual, true);
  });

  it("UT07: validateUsername() rejects whitespace and non-string inputs", () => {
    assert.equal(validateUsername("bad user"), "Invalid");
    assert.equal(validateUsername(null), "Invalid");
  });
});
