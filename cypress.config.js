/** @type {Cypress.ConfigOptions} */
module.exports = {
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || "https://ilmiya.localhost",
    viewportWidth: 1280,
    viewportHeight: 900,
    video: false,
    defaultCommandTimeout: 15000,
    retries: { runMode: 1, openMode: 0 },
    supportFile: "cypress/support/e2e.js",

    // Screenshots
    screenshotsFolder: "cypress/screenshots",
    screenshotOnRunFailure: true, // capture every failing test automatically
    trashAssetsBeforeRuns: true, // clear stale screenshots before each run
  },
};