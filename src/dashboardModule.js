"use strict";

const { findUserByUsername, getDefaultDatabase } = require("./database");
const { authenticateUser } = require("./loginModule");

const ROLE_DASHBOARD_MODULES = {
  Admin: ["User Management", "Staff Provisioning", "Department Analytics", "Audit Logs"],
  Staff: ["Patient Medical Records", "Test Recommendations", "Digital Prescriptions", "Schedule Viewer"],
  Patient: ["My Medical History", "Book Diagnostic Test", "Medicine Reminders", "Download Reports"],
};

/**
 * Opens the role-specific SHMS dashboard for an authenticated user.
 * @param {string} username - Authenticated user's username.
 * @param {import("node:sqlite").DatabaseSync} [db] - SQLite database handle.
 * @returns {object} Dashboard view payload.
 */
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

/**
 * Integrates Login Module authentication with SQLite Database and Role-Based Dashboard opening.
 * @param {string} username - Login username.
 * @param {string} password - Login password.
 * @param {import("node:sqlite").DatabaseSync} [db] - SQLite database handle.
 * @returns {object} Combined login and dashboard navigation outcome.
 */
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
