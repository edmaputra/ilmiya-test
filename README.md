# ilmiya-test

End-to-end tests for the **Ilmiya** School Information System (Flutter Web), written with [Cypress](https://www.cypress.io/).

## Overview

Ilmiya is a Flutter Web application. Flutter paints the entire UI to a `<canvas>`
inside `flt-glass-pane`'s shadow DOM, so the page exposes **no usable DOM** until the
accessibility **semantics tree** is enabled. This suite handles that automatically:
it clicks the "Enable accessibility" placeholder, after which Flutter emits real,
queryable nodes:

- `<input aria-label="…">` for every text field
- `<flt-semantics role="…">` for buttons, labels and containers

## Prerequisites

- Node.js 18+ (developed on Node 26)
- Access to the target environment (default `https://ilmiya.localhost`)

## Getting started

```bash
npm ci
```

## Running the tests

```bash
npm run test:e2e         # headless
npm run test:e2e:headed  # headed (needs a display)
npm run test:e2e:open    # Cypress interactive runner
npm run cy:verify        # verify the Cypress binary
```

Point at another environment with `CYPRESS_BASE_URL`:

```bash
CYPRESS_BASE_URL=https://staging.ilmiya.example npm run test:e2e
```

## Project structure

```
cypress/
├── e2e/
│   └── auth/
│       └── login.cy.js          # login flow specs
├── fixtures/
│   └── users.json               # test credentials (valid / invalid / malformed / empty)
└── support/
    ├── e2e.js                   # global hooks (error handling, screenshots)
    ├── commands/
    │   ├── flutter.js           # enableFlutterAccessibility, semanticsShouldContain…
    │   ├── login.js             # cy.login()
    │   └── index.js             # command registry
    └── pages/
        └── LoginPage.js         # Page Object Model
```

## Test coverage

| Area | Cases |
|---|---|
| Render | form fields, submit button, heading |
| Validation | both fields empty, only email empty, only password empty, whitespace-only email |
| Auth errors | malformed email (422), invalid credentials (401), server error (500) |
| Success | valid credentials reach the SuperAdmin Tenant Console |
| UX | Enter-key submission, in-flight loading state |

## Credentials

Test accounts live in `cypress/fixtures/users.json`. If you prefer not to commit real
credentials, point the suite at environment variables instead:

```bash
CYPRESS_TEST_EMAIL=... CYPRESS_TEST_PASSWORD=... npm run test:e2e
```

## Screenshots

A screenshot is captured after every passing test (under `cypress/screenshots/<spec>/passed/`)
and automatically for every failing test. Set `trashAssetsBeforeRuns` in
`cypress.config.js` to control whether old screenshots are cleared between runs.

## Known limitations

- **Password visibility toggle**: the eye button has no accessible label, so it is not
  targeted to avoid flaky, coordinate-based clicks.
- Flutter's semantics tree is a best-effort accessibility layer; selectors depend on
  labels staying stable. If labels change in the Flutter source, update
  `cypress/support/pages/LoginPage.js` (specs stay unchanged).
- UI specs require a renderer with WebGL2 support; use a headed browser or a CI runner
  with a working GPU/software GL.
