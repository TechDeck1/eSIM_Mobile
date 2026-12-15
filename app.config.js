module.exports = ({ config }) => {
  const iosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME?.trim();
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();
  const facebookAppId = process.env.EXPO_PUBLIC_FACEBOOK_APP_ID?.trim();
  const facebookClientToken = process.env.FACEBOOK_CLIENT_TOKEN?.trim();

  // Google iOS config: both values must be set together
  if (iosUrlScheme && !iosClientId) {
    throw new Error('Set EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID when configuring the Google iOS URL scheme.');
  }
  if (iosClientId && !iosUrlScheme) {
    throw new Error('Set EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME for the configured Google iOS client.');
  }

  // Facebook App ID is required, otherwise the scheme becomes "fbundefined"
  if (!facebookAppId) {
    throw new Error(
      'Set EXPO_PUBLIC_FACEBOOK_APP_ID (locally in .env, and for EAS builds via `eas env:create` or the Expo dashboard).'
    );
  }

  const getPluginName = (plugin) => (Array.isArray(plugin) ? plugin[0] : plugin);

  // Remove plugins that are re-added below, and expo-image so it is never listed twice
  const plugins = (config.plugins ?? []).filter((plugin) => {
    const name = getPluginName(plugin);
    return (
      name !== '@react-native-google-signin/google-signin' &&
      name !== 'react-native-fbsdk-next' &&
      name !== 'expo-image'
    );
  });

  plugins.push('expo-image');

  if (iosUrlScheme) {
    plugins.push(['@react-native-google-signin/google-signin', { iosUrlScheme }]);
  }

  plugins.push([
    'react-native-fbsdk-next',
    {
      appID: facebookAppId,
      ...(facebookClientToken ? { clientToken: facebookClientToken } : {}),
      displayName: 'eSIM Mobile',
      scheme: `fb${facebookAppId}`,
      isAutoInitEnabled: false,
      autoLogAppEventsEnabled: false,
      advertiserIDCollectionEnabled: false,
    },
  ]);

  return { ...config, plugins };
};