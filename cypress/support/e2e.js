// cypress/support/e2e.js
//
// Global end-to-end setup. Keep this file thin: register custom error
// handlers, apply environment configuration, and mount custom commands.

require("./commands/index");

// Fail loudly on any uncaught page/console error, except errors we expect.
// Returning false tells Cypress we handled it and the test should continue.
Cypress.on("uncaught:exception", (err) => {
  if (err.message.includes("401")) {
    return false;
  }
  return true;
});

// Capture a screenshot after every PASSING test so the Flutter canvas can be
// inspected visually (Flutter renders to a canvas, so screenshots are the main
// evidence the UI is correct). Failing tests are captured automatically by
// `screenshotOnRunFailure` in cypress.config.js.
afterEach(function () {
  const test = this.currentTest;
  if (!test || test.state !== "passed") return;

  // Sanitize the test title for use as a filename.
  const safeTitle = test.title.replace(/[^\w.-]+/g, "-");
  cy.screenshot(`passed/${safeTitle}`, { capture: "viewport" });
});
