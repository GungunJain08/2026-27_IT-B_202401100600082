"use strict";

const { after, before, describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { createDatabase } = require("../src/database");
const { authenticateUser } = require("../src/loginModule");

describe("White Box Testing — Branch & Condition Coverage of authenticateUser()", () => {
  let tempDir;
  let db;

  before(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "shms-whitebox-"));
    db = createDatabase(path.join(tempDir, "shms_whitebox.sqlite"));
  });

  after(() => {
    db.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("WB01: If branch — Empty username or password returns 'Invalid Input'", () => {
    const actualEmptyUser = authenticateUser("", "Admin@123", db);
    const actualEmptyPass = authenticateUser("admin", "", db);

    assert.equal(actualEmptyUser, "Invalid Input");
    assert.equal(actualEmptyPass, "Invalid Input");
  });

  it("WB02: Else-if branch — Correct credentials return 'Login Successful'", () => {
    const actual = authenticateUser("admin", "Admin@123", db);
    assert.equal(actual, "Login Successful");
  });

  it("WB03: Else branch — Incorrect credentials return 'Access Denied'", () => {
    const actual = authenticateUser("admin", "Wrong@123", db);
    assert.equal(actual, "Access Denied");
  });
});
