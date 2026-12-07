// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // e2e/ is a separate package: RealWorld's Playwright suite and its config.
    ignores: ['dist/*', 'e2e/*'],
  },
]);
