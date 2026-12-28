module.exports = {
  preset: '@react-native/jest-preset',
  // React Navigation ships ES modules, which Jest can't run without compiling them.
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|react-native|@react-navigation)/)',
  ],
};
