"use strict";

const { after, before, describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { createDatabase, createUser } = require("../src/database");
const { authenticateUser } = require("../src/loginModule");
const { loginAndOpenDashboard } = require("../src/dashboardModule");

describe("Integration Testing — Login, SQLite Database & Dashboard", () => {
  let tempDir;
  let dbPath;
  let db;

  before(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "shms-integration-"));
    dbPath = path.join(tempDir, "shms_integration.sqlite");
    db = createDatabase(dbPath);
    createUser(db, {
      username: "dr_verma",
      password: "Doctor@456",
      role: "Staff",
      fullName: "Dr. Rajan Verma",
    });
  });

  after(() => {
    db.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("IT01: Login + Database — Valid credentials result in Authentication successful", () => {
    const actualAdmin = authenticateUser("admin", "Admin@123", db);
    const actualStaff = authenticateUser("dr_verma", "Doctor@456", db);

    assert.equal(actualAdmin, "Login Successful");
    assert.equal(actualStaff, "Login Successful");
  });

  it("IT02: Login + Database — Incorrect credentials result in Access Denied", () => {
    const actualWrongPass = authenticateUser("admin", "Invalid@999", db);
    const actualUnknownUser = authenticateUser("unknown_user", "Admin@123", db);
    const deniedDashboard = loginAndOpenDashboard("admin", "Invalid@999", db);

    assert.equal(actualWrongPass, "Access Denied");
    assert.equal(actualUnknownUser, "Access Denied");
    assert.equal(deniedDashboard.authenticated, false);
    assert.equal(deniedDashboard.dashboardStatus, "Access denied");
  });

  it("IT03: Login + Dashboard — Successful login opens role-specific Dashboard", () => {
    const adminSession = loginAndOpenDashboard("admin", "Admin@123", db);
    assert.equal(adminSession.authenticated, true);
    assert.equal(adminSession.authStatus, "Login Successful");
    assert.equal(adminSession.dashboardStatus, "Dashboard opens");
    assert.equal(adminSession.portal, "Admin Portal");
    assert.ok(adminSession.modules.includes("User Management"));

    const patientSession = loginAndOpenDashboard("patient_rohan", "Patient@123", db);
    assert.equal(patientSession.authenticated, true);
    assert.equal(patientSession.dashboardStatus, "Dashboard opens");
    assert.equal(patientSession.portal, "Patient Portal");
    assert.ok(patientSession.modules.includes("Book Diagnostic Test"));
  });
});
