// cypress/e2e/auth/login.cy.js
//
// End-to-end coverage for the Ilmiya (Flutter Web) login flow.
//
// Flutter renders to a canvas; the DOM only becomes queryable after
// cy.enableFlutterAccessibility() (called by loginPage.visit()) turns on the
// semantics tree. Text fields then appear as real <input> elements.
//
// The login endpoint is POST /api/v1/auth/login (see main.dart.js), which lets
// us stub responses for loading- and server-error scenarios.

const loginPage = require("../../support/pages/LoginPage");

describe("Auth / Login", () => {
  beforeEach(() => {
    loginPage.visit();
  });

  it("renders the login form", () => {
    cy.get(loginPage.emailSelector).should("exist");
    cy.get(loginPage.passwordSelector).should("exist");
    cy.contains("flt-semantics", loginPage.signInLabel).should("exist");
    cy.contains("Institutional Credentials").should("exist");
  });

  it("shows both validation errors when submitting empty fields", () => {
    loginPage.submit();

    cy.contains(loginPage.emailRequiredMessage, { timeout: 10000 }).should(
      "exist"
    );
    cy.contains(loginPage.passwordRequiredMessage, { timeout: 10000 }).should(
      "exist"
    );
  });

  it("shows only the password error when the email is filled", () => {
    cy.fixture("users").then(({ valid }) => {
      loginPage.typeEmail(valid.email);
    });
    loginPage.submit();

    cy.contains(loginPage.passwordRequiredMessage, { timeout: 10000 }).should(
      "exist"
    );
    cy.contains(loginPage.emailRequiredMessage).should("not.exist");
  });

  it("shows only the email error when the password is filled", () => {
    cy.fixture("users").then(({ valid }) => {
      loginPage.typePassword(valid.password);
    });
    loginPage.submit();

    cy.contains(loginPage.emailRequiredMessage, { timeout: 10000 }).should(
      "exist"
    );
    cy.contains(loginPage.passwordRequiredMessage).should("not.exist");
  });

  it("treats a whitespace-only email as missing", () => {
    cy.get(loginPage.emailSelector).click().type("   ");
    cy.get(loginPage.passwordSelector).click().type("Password123!", {
      log: false,
    });
    loginPage.submit();

    cy.contains(loginPage.emailRequiredMessage, { timeout: 10000 }).should(
      "exist"
    );
  });

  it("reports a validation error for a malformed email", () => {
    cy.fixture("users").then(({ malformed }) => {
      loginPage.fillCredentials(malformed).submit();
    });

    // The client does not validate email format; the API answers 422.
    cy.contains("Authentication failed", { timeout: 15000 }).should("exist");
    cy.contains("422").should("exist");
  });

  it("rejects invalid credentials", () => {
    cy.fixture("users").then(({ invalid }) => {
      loginPage.fillCredentials(invalid).submit();
    });

    cy.contains("Authentication failed", { timeout: 15000 }).should("exist");
    cy.contains("401").should("exist");
  });

  it("logs in with valid credentials", () => {
    cy.fixture("users").then(({ valid }) => {
      loginPage.fillCredentials(valid).submit();
    });

    // Successful login replaces the login card with the authenticated app.
    cy.contains("flt-semantics", loginPage.signInLabel, {
      timeout: 20000,
    }).should("not.exist");

    // SuperAdmin lands on the Tenant Console.
    cy.contains("Platform Tenant Management", { timeout: 20000 }).should(
      "exist"
    );
    cy.contains("Tenant Console Admin").should("exist");
  });

  it("submits with the Enter key", () => {
    cy.fixture("users").then(({ valid }) => {
      loginPage.typeEmail(valid.email).typePassword(valid.password);
    });
    loginPage.submitViaEnter();

    cy.contains("flt-semantics", loginPage.signInLabel, {
      timeout: 20000,
    }).should("not.exist");
    cy.contains("Platform Tenant Management", { timeout: 20000 }).should(
      "exist"
    );
  });

  it("shows a loading state while the request is in flight", () => {
    cy.intercept("POST", "**/api/v1/auth/login", (req) => {
      req.reply({
        delay: 3000,
        statusCode: 401,
        body: { message: "Invalid credentials." },
      });
    }).as("loginRequest");

    cy.fixture("users").then(({ valid }) => {
      loginPage.fillCredentials(valid).submit();
    });

    // While pending the button switches to "Signing In..." and is disabled.
    cy.semanticsShouldContain(loginPage.submittingLabel);
    cy.semanticsShouldNotContain(loginPage.signInLabel);

    cy.wait("@loginRequest");
  });

  it("handles a server error gracefully", () => {
    cy.intercept("POST", "**/api/v1/auth/login", {
      statusCode: 500,
      body: { message: "Internal Server Error" },
    }).as("loginRequest");

    cy.fixture("users").then(({ valid }) => {
      loginPage.fillCredentials(valid).submit();
    });

    cy.wait("@loginRequest");
    cy.contains("Authentication failed", { timeout: 15000 }).should("exist");
    cy.contains("500").should("exist");
  });
});