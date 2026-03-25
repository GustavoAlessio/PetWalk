const createExpoWebpackConfigAsync = require('@expo/webpack-config');
const path = require('path');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);

  // Alias react-native-reanimated to web build
  config.resolve.alias = {
    ...config.resolve.alias,
    'react-native$': 'react-native-web',
    'react-native-reanimated$': path.join(
      __dirname,
      'node_modules/react-native-reanimated/lib/module/index.web.js'
    ),
  };

  return config;
};
