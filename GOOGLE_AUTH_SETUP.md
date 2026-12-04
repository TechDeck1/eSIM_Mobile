# Google sign-in setup

The mobile flow uses the existing eSIM Firebase project and `POST /api/Auth/googleSignIn`.
The Google native module requires a development build; Expo Go does not include its native code.

## Google and Firebase Console

1. Confirm Google is enabled as a Firebase Authentication provider for `esimify-me`.
2. Reuse the existing Web OAuth client ID for `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` (the app has the web client already used by the eSIM UI).
3. Register the mobile Android app ID `com.esim.mobile`. Add SHA-1 fingerprints for each build signing key in Firebase/Google Cloud, including the development key and the EAS/Play signing keys used for releases.
4. Register the iOS app with bundle ID `com.esim.mobile`. Add the iOS OAuth client and set both `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` and its reversed client ID as `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME`.

Put these public client IDs in the local Expo environment file and in the matching EAS build environment. `.env.example` lists the variable names. They are OAuth client identifiers, not client secrets.

## Build

Expo Go and any app binary built before Google Sign-In was installed do not contain `RNGoogleSignin`. After configuring the IDs, build and install the native development app from the `eSIM_Mobile` directory:

```sh
npx expo run:android
```

This compiles and installs the Android app with the Google Sign-In native module. To use an already-built development app, start Metro with `npx expo start --dev-client` and open the project in that app. Do not open it in Expo Go.

The Android Gradle application ID and `app.json` package are both `com.esim.mobile`; use that exact ID when registering the Android OAuth client. The iOS config plugin reads the URL scheme from the environment and adds it to the generated app configuration. Rebuild whenever native Google Sign-In configuration changes.
