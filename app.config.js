module.exports = ({ config }) => {
  const iosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME?.trim();
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();
  if (iosUrlScheme && !iosClientId) {
    throw new Error('Set EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID when configuring the Google iOS URL scheme.');
  }
  if (iosClientId && !iosUrlScheme) {
    throw new Error('Set EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME for the configured Google iOS client.');
  }
  const plugins = (config.plugins ?? []).filter((plugin) => {
    const name = Array.isArray(plugin) ? plugin[0] : plugin;
    return name !== '@react-native-google-signin/google-signin';
  });

  if (iosUrlScheme) {
    plugins.push(['@react-native-google-signin/google-signin', { iosUrlScheme }]);
  }

  return { ...config, plugins };
};
