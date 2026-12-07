# End-to-End Tests

This folder runs [RealWorld](https://github.com/realworld-apps/realworld)'s
official Playwright suite (`specs/e2e`) against Conduit's web export. The suite
isn't copied into the repo: `fetch-suite.sh` fetches it at a pinned commit
into `e2e/realworld/` (ignored by git). To take a newer suite, change
`REALWORLD_SHA` there in a PR of its own.

The suite checks the web build against the spec's
[selector contract](https://github.com/realworld-apps/realworld/blob/main/specs/e2e/SELECTORS.md):
routes, form field names, CSS classes, button texts, the `jwtToken` key and
`window.__conduit_debug__`. Its mocked-error tests intercept requests to the
public demo API, `https://api.realworld.show/api`, so build the export for
that API (the default; leave `EXPO_PUBLIC_API_URL` unset).

## Run it

From the repo root, with Node 24:

```sh
npm ci
npx expo export --platform web
e2e/fetch-suite.sh
cd e2e
npm ci
npx playwright install chromium
npx playwright test
```

Playwright starts `serve.mjs` on port 8081 (set `E2E_PORT` for another)
unless a server is already running there. `npx playwright show-report` opens
the HTML report.

`serve.mjs` serves `dist/` the way a static host with Expo Router's rewrites
does: a direct request for a dynamic route such as `/article/some-slug` gets
the exported `article/[slug].html`. `npx expo serve` answers 404 for those,
and the suite loads them directly all the time (reloads, `page.goto`).

The suite signs up a fresh user for each test on the demo API; nothing here
holds an account or a secret. The `e2e` workflow
(`.github/workflows/e2e.yml`) runs the same on pull requests and on `main`.
It is advisory, like CI.
