# CLAUDE.md

## Project

Conduit, the [RealWorld](https://github.com/realworld-apps/realworld) Medium
clone, built as one Expo app for Android, iOS and the web. It talks to a
RealWorld API, by default the public demo at https://api.realworld.show/api.
The repo also demonstrates a release pipeline: PR checks, then builds, a web
deploy and over-the-air updates after a merge to main.

## Stack

- Expo SDK 58 (React Native 0.88, React 19), TypeScript, Expo Router
  (file-based routes in `src/app/`)
- Node 24 and npm (`package-lock.json`); jest with `jest-expo`; ESLint with
  `eslint-config-expo`
- Targets Android, iOS and the web (static export). Developed on Linux and
  macOS.
- The API base URL comes from `EXPO_PUBLIC_API_URL` (see `.env.example` and
  `src/lib/config.ts`). Expo inlines it at build time, so changing it needs a
  rebuild or a restart of `npx expo start`. Keep it configurable: never
  hard-code the API host anywhere else.

## Layout

- `src/app/`: routes and layouts (every file is a screen; `_layout.tsx`
  defines navigators). Nothing but routes goes here.
- `src/lib/`: non-UI code such as config and the API client; tests sit next
  to it in `__tests__/`.
- `src/screens/`: one component per screen, rendered by the routes.
- `src/components/`: shared UI. Write it with the primitives in
  `src/components/ui/` (`Box`, `Txt`, `A`, `Img`, `Icon`, `Field`, `Button`,
  `Form`, `Page`): on the web they render the RealWorld templates' HTML elements and
  classes (`className`), styled by `public/styles.css`, so the RealWorld e2e
  selectors match; natively they render React Native views styled by `ns`.
  Platform-specific files use `.web.tsx`.
- `public/`: files served as-is on the web (the Conduit theme, the default
  avatar).
- `assets/`: app icons, splash image and favicon.
- `.github/workflows/`: CI, the RealWorld e2e suite, the release-label and
  runbook checks, and the release job.
- `e2e/`: a separate npm package that fetches RealWorld's Playwright suite at
  a pinned commit and runs it against the web export (see `e2e/README.md`).
  Root typecheck, lint and jest leave it out.
- `docs/runbooks/`: one runbook per PR.

## Commands

From the repo root:

```sh
npm ci                          # install dependencies
npx expo start                  # dev server (press a, i or w)
npm run typecheck               # tsc --noEmit
npm run lint                    # expo lint
npm test                        # jest
npx expo-doctor                 # dependency and config checks
npx expo export --platform all  # bundle every platform into dist/
```

Run typecheck, lint and tests before you commit. Add dependencies with
`npx expo install <package>`, not `npm install`, so versions match the SDK.

## Conventions

- Expo changes between SDKs: check the docs for SDK 58
  (https://docs.expo.dev/versions/v58.0.0/) rather than memory before using an
  Expo, EAS or React Native API.
- `ios/` and `android/` are generated (Continuous Native Generation) and
  ignored; configure native behaviour in `app.json` and config plugins.
- Import app code with the `@/` alias (`@/lib/config`).
- Tests: every change to `src/lib/` comes with jest tests.
- Commit messages: an imperative subject under 72 characters.
- README: the title is the project name in Title Case
  (`# Expo Release Pipeline`), never the repo slug. Keep the shields.io badge
  row under it (CI, e2e, release, latest release, license, platforms, Expo
  SDK, Node), and update its badges when the stack or workflows change.
- EAS builds run only after a merge to main or by manual dispatch, never on
  PRs, to save build quota.
- No Apple or Google account IDs, emails or key files in the repo; EAS
  credentials hold them.

## Pull requests

`/pr` opens pull requests, `/runbook` writes their runbooks and `/review`
reviews them, following this section.

- Base branch: the remote's default branch.
- Runbooks: every PR gets one at `docs/runbooks/NNN.md`, where NNN is the PR
  number zero-padded to 3 digits.
- Labels: exactly one of `release:patch`, `release:minor`,
  `release:major` or `release:none`. The release job bumps the version by
  the highest label merged since the last tag; `release:none` (docs, CI or
  agent setup only, say) asks for no bump, and when every PR since the last
  tag has it, no release is made.
- Checks: "Exactly one release label" and "Runbook for this PR" are
  required; CI (build, lint, tests) is advisory.
- Agents never merge. Open the PR, push fixes, and stop; a human merges.

## Never

- Never merge a pull request, push to the default branch or force-push.
- Never read or print secrets: `.env` files, keys, tokens, credentials.
- Never work around a guardrail. If one blocks a call, explain it and ask.
- Never push or open a PR under the user's own GitHub account when the bot
  identity isn't working; stop and say so.
- Never edit `.claude/settings.json`, `.claude/guardrails.json`,
  `.claude/hooks/`, `.claude/bot-identity.local.json` or the shipped skills
  in `.claude/skills/` (`pr`, `review`, `runbook`, `guardrail-blocked`); a
  human does.
- Never put host or machine names, usernames, home paths, account IDs or
  emails in anything committed or published.

## Agent setup

This repo uses [claude-code-starter](https://github.com/McCarthyCode/claude-code-starter):

- **Guardrails:** `.claude/hooks/guardrails.py` checks every Bash, Read,
  Grep, Edit, Write and NotebookEdit call against the rules in
  `.claude/guardrails.json` and denies the risky ones. The
  `guardrail-blocked` skill says what to do when that happens.
- **Bot identity:** when `.claude/bot-identity.local.json` is set up,
  commits, pushes and `gh` writes go out as the repo's GitHub App bot. Use
  `.claude/hooks/gh-bot` instead of `gh` for every GitHub write.
- **Commands:** `/pr`, `/runbook` and `/review`, in `.claude/skills/`.
