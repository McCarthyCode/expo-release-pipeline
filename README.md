# Expo Release Pipeline

[![CI](https://img.shields.io/github/actions/workflow/status/McCarthyCode/expo-release-pipeline/ci.yml?branch=main&label=CI)](https://github.com/McCarthyCode/expo-release-pipeline/actions/workflows/ci.yml)
[![release](https://img.shields.io/github/actions/workflow/status/McCarthyCode/expo-release-pipeline/release.yml?branch=main&label=release)](https://github.com/McCarthyCode/expo-release-pipeline/actions/workflows/release.yml)
[![latest](https://img.shields.io/github/v/release/McCarthyCode/expo-release-pipeline?sort=semver&label=latest)](https://github.com/McCarthyCode/expo-release-pipeline/releases/latest)
[![license](https://img.shields.io/github/license/McCarthyCode/expo-release-pipeline?label=license)](LICENSE.txt)
[![platforms](https://img.shields.io/badge/platforms-Android%20%7C%20iOS%20%7C%20web-lightgrey)](#run-it-locally)
[![Expo SDK](https://img.shields.io/badge/Expo%20SDK-58-000020?logo=expo&logoColor=white)](https://docs.expo.dev/versions/v58.0.0/)
[![node](https://img.shields.io/badge/node-24-339933?logo=nodedotjs&logoColor=white)](#run-it-locally)

Conduit, the [RealWorld](https://github.com/realworld-apps/realworld) "Medium
clone" demo app, built with Expo for Android, iOS and the web, together with
the CI and release pipeline that ships it.

So far the app reads: the global feed, your feed and tag feeds with popular
tags and pagination, articles with their markdown and comments, and
profiles. You can sign up and sign in. Writing (articles, comments, settings)
and following come next.

## Run it locally

You need Node 24 and npm.

```sh
npm ci
npx expo start
```

Then press `a` (Android emulator), `i` (iOS simulator) or `w` (web), or scan
the QR code with Expo Go.

The app uses the public RealWorld demo API by default. To use another
backend, copy `.env.example` to `.env.local` and set `EXPO_PUBLIC_API_URL`.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npx expo-doctor
npx expo export --platform all
```

CI runs the same on every pull request.

## Credits

The app follows the [RealWorld](https://github.com/realworld-apps/realworld)
spec and API. `public/styles.css` (the shared Conduit theme) and
`public/default-avatar.svg` come from the RealWorld repo (MIT). Agent setup
comes from [claude-code-starter](https://github.com/McCarthyCode/claude-code-starter).

## License

[MIT](LICENSE.txt)
