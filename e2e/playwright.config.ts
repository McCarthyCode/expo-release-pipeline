import { defineConfig } from '@playwright/test';

import { baseConfig } from './realworld/specs/e2e/playwright.base';

/*
 * Runs RealWorld's official e2e suite (fetched by fetch-suite.sh) against the
 * app's static web export, served by serve.mjs. Export first, from the repo
 * root: `npx expo export --platform web`. The app talks to the API the export
 * was built for (by default the public demo API, which the suite's mocks
 * expect).
 */
const port = Number(process.env.E2E_PORT ?? 8081);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  ...baseConfig,
  testDir: './realworld/specs/e2e',
  reporter: process.env.CI
    ? [['list'], ['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: { ...baseConfig.use, baseURL },
  webServer: {
    command: 'node serve.mjs ../dist',
    env: { PORT: String(port) },
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
