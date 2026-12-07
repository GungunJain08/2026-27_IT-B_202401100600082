# EXPERIMENT 11 (PRACTICAL 11)

**Course Title**: Software Design Principles (SDP)  
**Course Code / Section**: IT-B (Academic Year 2026-27)  
**Selected Project**: Smart Hospital Management System (SHMS)  
**Document**: Unit Testing, Integration Testing, and White Box Testing  
**Tools Employed**: Node.js `v22.22.2` (`node:test`, `node:assert/strict`, `node:sqlite`, `node:crypto`)  
**Deliverable**: Implemented Login, Database & Dashboard Modules, Automated Test Suites (`unit`, `integration`, `whitebox`), Coverage Report, and Execution Screenshots  
**Contributor**: Gungun Jain (Roll No: `202401100600082`, `gungunjn08@gmail.com`)  

---

## Aim

To perform unit testing, integration testing, and basic white box testing on the selected project module (**Login Module** of the **Smart Hospital Management System**), examine conditions and branches in the source code, compare expected and actual outputs, and record the verified execution results.

---

## 1. Project Name

**Smart Hospital Management System (SHMS)**

---

## 2. Module Name

**Login Module** (Authentication & Access Control — `src/loginModule.js`, integrated with `src/database.js` and `src/dashboardModule.js`)

---

## 3. Module Description

The **Login Module** authenticates users (Patients, Clinical Staff, and Hospital Administrators) based on their username and password before granting access to the Smart Hospital Management System portals.

It exposes four core functions:
1. **`validateUsername(username)`** — Checks that the username is a non-empty string of 3–32 characters using only letters, digits, `.`, `_`, or `-` (no whitespace), returning `"Valid"` or `"Invalid"`.
2. **`validatePassword(password)`** — Enforces password complexity (minimum 8 characters, at least one uppercase letter, one lowercase letter, one digit, and one special character), returning `"Valid"` or `"Invalid"`.
3. **`checkCredentials(username, password, db)`** — Queries the SQLite `users` table (`src/database.js`) for an active account and verifies the password against the stored salted `scrypt` hash using constant-time comparison (`crypto.timingSafeEqual`), returning `true` or `false`.
4. **`authenticateUser(username, password, db)`** — Coordinates empty-input validation and credential verification via a three-branch `if / else if / else` decision structure returning `"Invalid Input"`, `"Login Successful"`, or `"Access Denied"`.

When authentication succeeds, `loginAndOpenDashboard()` in `src/dashboardModule.js` routes the user to their role-specific SHMS portal (`Admin Portal`, `Staff Portal`, or `Patient Portal`).

---

## 4. Source Code

### 4.1 Login Module — [`src/loginModule.js`](../src/loginModule.js)

```javascript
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
```

### 4.2 Database Module — [`src/database.js`](../src/database.js)

```javascript
"use strict";

const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const HASH_KEY_LENGTH = 64;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, HASH_KEY_LENGTH).toString("hex");
  return `${salt}:${derivedKey}`;
}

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

function findUserByUsername(db, username) {
  const stmt = db.prepare(
    "SELECT id, username, password_hash, role, full_name, is_active FROM users WHERE username = ? AND is_active = 1"
  );
  return stmt.get(username) || null;
}

function createUser(db, { username, password, role, fullName }) {
  const insertStmt = db.prepare(
    "INSERT INTO users (username, password_hash, role, full_name, is_active) VALUES (?, ?, ?, ?, 1)"
  );
  const result = insertStmt.run(username, hashPassword(password), role, fullName);
  return Number(result.lastInsertRowid);
}

let defaultDbInstance = null;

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
```

### 4.3 Dashboard Module — [`src/dashboardModule.js`](../src/dashboardModule.js)

```javascript
"use strict";

const { findUserByUsername, getDefaultDatabase } = require("./database");
const { authenticateUser } = require("./loginModule");

const ROLE_DASHBOARD_MODULES = {
  Admin: ["User Management", "Staff Provisioning", "Department Analytics", "Audit Logs"],
  Staff: ["Patient Medical Records", "Test Recommendations", "Digital Prescriptions", "Schedule Viewer"],
  Patient: ["My Medical History", "Book Diagnostic Test", "Medicine Reminders", "Download Reports"],
};

function openDashboard(username, db = getDefaultDatabase()) {
  const user = findUserByUsername(db, username);
  if (!user) {
    return {
      status: "Access Denied",
      message: "Access denied",
      portal: null,
      modules: [],
    };
  }

  return {
    status: "Dashboard opens",
    message: `Welcome ${user.full_name} (${user.role})`,
    username: user.username,
    role: user.role,
    portal: `${user.role} Portal`,
    modules: ROLE_DASHBOARD_MODULES[user.role] || [],
  };
}

function loginAndOpenDashboard(username, password, db = getDefaultDatabase()) {
  const authResult = authenticateUser(username, password, db);

  if (authResult !== "Login Successful") {
    return {
      authenticated: false,
      authStatus: authResult,
      dashboardStatus: "Access denied",
      portal: null,
      modules: [],
    };
  }

  const dashboard = openDashboard(username.trim(), db);
  return {
    authenticated: true,
    authStatus: authResult,
    dashboardStatus: dashboard.status,
    username: dashboard.username,
    role: dashboard.role,
    portal: dashboard.portal,
    modules: dashboard.modules,
  };
}

module.exports = {
  ROLE_DASHBOARD_MODULES,
  loginAndOpenDashboard,
  openDashboard,
};
```

---

## 5. Unit Testing

Individual functions of the Login Module (`validateUsername()`, `validatePassword()`, and `checkCredentials()`) were tested independently in [`test/unit.test.js`](../test/unit.test.js) against a real temporary SQLite database file.

### Unit Test Case Table

| Test ID | Function | Input | Expected output | Actual output | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UT01** | `validateUsername()` | `"admin"` | `"Valid"` | `"Valid"` | **Pass** |
| **UT02** | `validateUsername()` | `""` (Empty) | `"Invalid"` | `"Invalid"` | **Pass** |
| **UT03** | `validatePassword()` | `"abc"` | `"Invalid"` | `"Invalid"` | **Pass** |
| **UT04** | `validatePassword()` | `"Admin@123"` | `"Valid"` | `"Valid"` | **Pass** |
| **UT05** | `checkCredentials()` | `("admin", "WrongPass@1")` (Incorrect credentials) | `false` | `false` | **Pass** |
| **UT06** | `checkCredentials()` | `("admin", "Admin@123")` (Valid stored credentials) | `true` | `true` | **Pass** |
| **UT07** | `validateUsername()` | `"bad user"` / `null` (Whitespace / non-string) | `"Invalid"` | `"Invalid"` | **Pass** |

**Execution Summary (`npm run test:unit`)**: `7 tests, 7 passed, 0 failed` (`duration_ms: 277.198453`).

---

## 6. Integration Testing

Connected components (**Login Module + SQLite Database** and **Login Module + Dashboard Module**) were tested together in [`test/integration.test.js`](../test/integration.test.js) without mocks using a real SQLite database file on disk.

### Integration Test Case Table

| Test ID | Components tested | Test scenario | Expected output | Actual output | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **IT01** | Login + Database | Valid credentials (`admin` / `Admin@123` and newly registered `dr_verma` / `Doctor@456`) | Authentication successful (`"Login Successful"`) | `"Login Successful"` | **Pass** |
| **IT02** | Login + Database | Incorrect credentials (`admin` / `Invalid@999`, `unknown_user` / `Admin@123`) | Access denied (`"Access Denied"` / `dashboardStatus: "Access denied"`) | `"Access Denied"` / `"Access denied"` | **Pass** |
| **IT03** | Login + Dashboard | Successful login (`admin` / `Admin@123` and `patient_rohan` / `Patient@123`) | Dashboard opens (`"Dashboard opens"` with role portal & modules) | `"Dashboard opens"` (`Admin Portal`, `Patient Portal`) | **Pass** |

**Execution Summary (`npm run test:integration`)**: `3 tests, 3 passed, 0 failed` (`duration_ms: 332.61944`).

---

## 7. White Box Testing

### 7.1 Conditional Statement Selected from Source Code

From `authenticateUser(username, password, db)` in [`src/loginModule.js`](../src/loginModule.js#L71-L79):

```javascript
if (username === "" || password === "") {
  return "Invalid Input";
} else if (checkCredentials(username, password, db)) {
  return "Login Successful";
} else {
  return "Access Denied";
}
```

### 7.2 Control Flow & Branch Analysis

- **Decision Nodes**:
  1. `D1`: `username === "" || password === ""` (compound OR condition — tested for both empty `username` and empty `password`)
  2. `D2`: `checkCredentials(username, password, db)` (database credential match)
- **Independent Execution Paths (Cyclomatic Complexity $V(G) = P + 1 = 2 + 1 = 3$ paths)**:
  - **Path 1 (`WB01` — `if` branch)**: `D1` evaluates to `true` $\rightarrow$ returns `"Invalid Input"`.
  - **Path 2 (`WB02` — `else if` branch)**: `D1` is `false`, `D2` evaluates to `true` $\rightarrow$ returns `"Login Successful"`.
  - **Path 3 (`WB03` — `else` branch)**: `D1` is `false`, `D2` evaluates to `false` $\rightarrow$ returns `"Access Denied"`.

### 7.3 White Box Test Case Table

Executed in [`test/whitebox.test.js`](../test/whitebox.test.js):

| Test ID | Branch tested | Input condition | Expected output | Actual output | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **WB01** | `If` | Empty username (`""`, `"Admin@123"`) and empty password (`"admin"`, `""`) | `"Invalid Input"` | `"Invalid Input"` | **Pass** |
| **WB02** | `Else-if` | Correct credentials (`"admin"`, `"Admin@123"`) | `"Login Successful"` | `"Login Successful"` | **Pass** |
| **WB03** | `Else` | Incorrect credentials (`"admin"`, `"Wrong@123"`) | `"Access Denied"` | `"Access Denied"` | **Pass** |

**Execution Summary (`npm run test:whitebox`)**: `3 tests, 3 passed, 0 failed` (`duration_ms: 215.720535`).

### 7.4 Code Coverage Metrics (`npm run test:coverage`)

Running `node --no-warnings --test --experimental-test-coverage test/*.test.js` produced the following V8 coverage results across all 13 tests:

| File | Line % | Branch % | Funcs % | Uncovered Lines |
| :--- | :---: | :---: | :---: | :--- |
| `src/loginModule.js` | 97.70% | 91.30% | 100.00% | `56-57` |
| `src/database.js` | 91.43% | 75.00% | 85.71% | `27-28, 31-32, 37-38, 126-131` |
| `src/dashboardModule.js` | 90.67% | 71.43% | 100.00% | `21-27` |
| `test/unit.test.js` | 100.00% | 100.00% | 100.00% | — |
| `test/integration.test.js` | 100.00% | 100.00% | 100.00% | — |
| `test/whitebox.test.js` | 100.00% | 100.00% | 100.00% | — |
| **All Files** | **95.60%** | **89.55%** | **97.14%** | — |

---

## 8. Screenshots

### 8.1 Unit Testing Execution (`npm run test:unit`)

![Unit Testing Execution](screenshots/01_unit_testing.png)

### 8.2 Integration Testing Execution (`npm run test:integration`)

![Integration Testing Execution](screenshots/02_integration_testing.png)

### 8.3 White Box Testing Execution (`npm run test:whitebox`)

![White Box Testing Execution](screenshots/03_whitebox_testing.png)

### 8.4 Full Test Suite & Coverage Report (`npm run test:coverage`)

![Full Test Suite and Coverage](screenshots/04_full_suite_coverage.png)

---

## 9. Result

Unit testing (`UT01`–`UT07`), integration testing (`IT01`–`IT03`), and white box testing (`WB01`–`WB03`) were performed on the **Login Module** of the **Smart Hospital Management System (SHMS)** using Node.js (`node:test`), real SQLite persistence (`node:sqlite`), and `scrypt` password hashing (`node:crypto`). All **13 test cases across 3 test suites passed (13/13 passed, 0 failed)**, achieving **100% branch coverage on the three-branch authentication flow** and **95.60% overall line coverage**, and all expected vs. actual results were verified and documented.
