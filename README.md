# expo-release-pipeline

Conduit, the [RealWorld](https://github.com/realworld-apps/realworld) "Medium
clone" demo app, built with Expo for Android, iOS and the web, together with
the CI and release pipeline that ships it.

This is an early scaffold: the app shows a placeholder home screen for now.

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
spec and API. Agent setup comes from
[claude-code-starter](https://github.com/McCarthyCode/claude-code-starter).

## License

[MIT](LICENSE.txt)
