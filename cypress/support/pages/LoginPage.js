// cypress/support/pages/LoginPage.js
//
// Page Object Model for the Ilmiya login form (Flutter Web).
//
// Flutter draws to a canvas, so selectors only exist AFTER the semantics tree
// is enabled (see cy.enableFlutterAccessibility). Once enabled, Flutter exposes:
//   - real <input> elements with aria-label for text fields
//   - <flt-semantics> nodes for buttons and other widgets
//
// Labels below were taken from the actual semantics tree and main.dart.js.

class LoginPage {
  get path() {
    return "/";
  }

  get emailLabel() {
    return "Institutional Email or Username";
  }

  get passwordLabel() {
    return "Password";
  }

  get signInLabel() {
    return "Sign In to Portal";
  }

  get submittingLabel() {
    return "Signing In...";
  }

  get emailRequiredMessage() {
    return "Institutional email or username is required";
  }

  get passwordRequiredMessage() {
    return "Password is required";
  }

  get emailSelector() {
    return `input[aria-label="${this.emailLabel}"]`;
  }

  get passwordSelector() {
    return `input[aria-label="${this.passwordLabel}"]`;
  }

  /** Visit the login page and turn on Flutter's semantics tree. */
  visit() {
    cy.visit(this.path);
    cy.enableFlutterAccessibility();
    return this;
  }

  typeEmail(email) {
    cy.get(this.emailSelector).click().type(email);
    return this;
  }

  typePassword(password) {
    cy.get(this.passwordSelector).click().type(password, { log: false });
    return this;
  }

  fillCredentials({ email, password }) {
    if (email) this.typeEmail(email);
    if (password) this.typePassword(password);
    return this;
  }

  submit() {
    cy.contains("flt-semantics", this.signInLabel).click();
    return this;
  }

  /** Submits via the Enter key; the password field must be focused first. */
  submitViaEnter() {
    cy.get(this.passwordSelector).type("{enter}");
    return this;
  }
}

// Singleton instance: the page object is stateless, so specs can call
// loginPage.visit() directly instead of `new LoginPage()`.
module.exports = new LoginPage();