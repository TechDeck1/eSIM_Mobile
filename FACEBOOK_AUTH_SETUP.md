# Facebook sign-in setup

The mobile flow uses Facebook app `1166690899230100`, signs into the `esimify-me` Firebase project, then sends the resulting Firebase ID token as `{ "token": "..." }` to `POST /api/auth/facebookSignIn`.

## Meta and Firebase configuration

1. Keep Facebook enabled as a Firebase Authentication provider for `esimify-me`, with the existing Facebook App ID and App Secret. The App Secret stays in Firebase and must not be added to the mobile app.
2. In Meta for Developers, open **Settings > Advanced** and copy the app's **Client Token**. This is not the App Secret. Put the value in `.env.local` as `FACEBOOK_CLIENT_TOKEN=<client-token>`.
3. Add the same value to the EAS `preview` and `production` environments as a build variable named `FACEBOOK_CLIENT_TOKEN`. For example, with EAS CLI logged into the app's Expo account:

   ```sh
   eas env:set --environment preview --name FACEBOOK_CLIENT_TOKEN --value "<client-token>" --visibility plaintext
   eas env:set --environment production --name FACEBOOK_CLIENT_TOKEN --value "<client-token>" --visibility plaintext
   ```

   The Client Token is embedded in the native app configuration at build time, so it is not an App Secret.
4. In the Meta app, open **Settings > Basic > Android** and configure package `com.esim.mobile`, class `com.esim.mobile.MainActivity`, and the applicable signing key hashes. The local Android debug key hash is `Xo8WBi6jzSxKDVR4drqm84yr9iU=`. Add the EAS release certificate hash as well if release builds will be used.

## Build and install

The Facebook SDK includes native Android code. Generate and install a new development or release build after setting the Client Token:

```sh
npx expo run:android
```

Expo Go and existing binaries do not include the Facebook SDK. The app's Android package is already set to `com.esim.mobile`; Android's generated activity class is `com.esim.mobile.MainActivity`.
