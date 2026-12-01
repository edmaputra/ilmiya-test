// cypress/support/commands/flutter.js
//
// Flutter Web renders its UI to a canvas inside <flt-glass-pane>'s shadow DOM.
// Nothing is exposed to the DOM until Flutter's accessibility/semantics tree is
// enabled. Clicking the "Enable accessibility" placeholder does exactly that,
// after which Flutter emits real, queryable DOM nodes:
//   - <input aria-label="...">  for every text field
//   - <flt-semantics role="..."> for buttons, labels and containers
//
// Every Flutter spec must call this once, right after cy.visit().

Cypress.Commands.add("enableFlutterAccessibility", () => {
  // Flutter injects the placeholder only after the app has booted, so wait
  // for it to appear before clicking.
  cy.get("flt-semantics-placeholder", { timeout: 30000 })
    .should("exist")
    .then(($el) => {
      // Enabling is idempotent; clicking the placeholder turns semantics on.
      $el[0].click();
    });

  // The semantics tree is built asynchronously after enabling.
  cy.get("flt-semantics", { timeout: 30000 }).should("have.length.greaterThan", 0);
});

// Flutter marks some semantics nodes as visually hidden (e.g. a disabled
// button showing "Signing In..."), so cy.contains() skips them. These helpers
// assert against the semantics textContent instead, which is what the app
// actually exposes to assistive tech.
Cypress.Commands.add("semanticsShouldContain", (text) => {
  cy.get("flt-semantics").should(($els) => {
    const found = [...$els].some((el) => semanticsText(el).includes(text));
    expect(found, `semantics tree contains "${text}"`).to.equal(true);
  });
});

Cypress.Commands.add("semanticsShouldNotContain", (text) => {
  cy.get("flt-semantics").should(($els) => {
    const found = [...$els].some((el) => semanticsText(el).includes(text));
    expect(found, `semantics tree does not contain "${text}"`).to.equal(false);
  });
});

// Flutter stores a widget's label either in aria-label (buttons, inputs) or
// as text content (plain text nodes), so check both.
function semanticsText(el) {
  return `${el.getAttribute("aria-label") || ""} ${el.textContent || ""}`;
}