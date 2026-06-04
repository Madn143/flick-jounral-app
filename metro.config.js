const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Add 'cjs' to support Firebase CJS modules
config.resolver.sourceExts.push('cjs');

// Disable package exports to fix Firebase entrypoints resolution in Expo SDK 54
config.resolver.unstable_enablePackageExports = false;

module.exports = withNativeWind(config, { input: "./global.css" });
