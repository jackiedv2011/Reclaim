// Playwright specs, run against the same disposable stack as the CDP journeys (../browser/stack.mjs): the API on a
// new SQLite file in a temp folder plus the Vite dev server, with every provider key scrubbed.
//
// Playwright is not a project dependency. Run with a Playwright installed globally (npm i -g playwright@1.63):
//   NODE_PATH="$(npm root -g)" playwright test -c e2e/playwright --trace off
// CHROME_PATH points the run at another Chromium build.
export default {
  testDir: '.',
  testMatch: /.*\.pw\.ts$/,
  globalSetup: './global-setup.mjs',
  timeout: 240_000,
  expect: { timeout: 20_000 },
  workers: 1,
  reporter: [['list']],
  outputDir: '../.artifacts/playwright',
  use: {
    viewport: { width: 1366, height: 900 },
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
}
