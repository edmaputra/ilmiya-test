// cypress/support/commands/login.js
//
// High-level login command built on the LoginPage page object.

const loginPage = require("../pages/LoginPage");

Cypress.Commands.add("login", ({ email, password }) => {
  loginPage.visit().fillCredentials({ email, password }).submit();
});