const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

config.resolver.platforms = ['ios', 'android', 'web', 'native'];
config.resolver.sourceExts = [...config.resolver.sourceExts, 'mjs', 'cjs'];

const rnwPath = path.resolve(__dirname, 'node_modules/react-native-web');
const rnPath = path.resolve(__dirname, 'node_modules/react-native');

const originalResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    // Map all react-native imports to react-native-web
    if (moduleName === 'react-native') {
      return { filePath: path.join(rnwPath, 'dist/index.js'), type: 'sourceFile' };
    }
    if (moduleName.startsWith('react-native/')) {
      const rnwModulePath = moduleName.replace('react-native/', '');
      // Try react-native-web exports first
      const rnwExport = path.join(rnwPath, 'dist/exports', rnwModulePath);
      try {
        require.resolve(rnwExport);
        return { filePath: rnwExport + '/index.js', type: 'sourceFile' };
      } catch {}
    }
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
