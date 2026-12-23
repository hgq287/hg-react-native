const {toJestModuleNameMapper} = require('./aliases.config');

/** @type {import('jest').Config} */
module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: [
    '<rootDir>/node_modules/react-native-gesture-handler/jestSetup.js',
  ],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(jest-)?react-native|@react-native|@react-navigation|@react-native-community|@react-native/js-polyfills|react-native-keychain|react-native-mmkv|react-native-nitro-modules|react-native-localize|react-native-config|react-native-svg|react-native-gesture-handler|react-native-safe-area-context|react-native-screens|i18n-js|react-redux|@reduxjs|immer)',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  testMatch: ['**/__tests__/**/*.test.ts?(x)', '**/__tests__/**/*.test.js?(x)'],
  moduleNameMapper: toJestModuleNameMapper(),
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/**/index.ts',
  ],
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 65,
      lines: 70,
      statements: 70,
    },
  },
};
