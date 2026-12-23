import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {fixupConfigRules} from '@eslint/compat';
import {FlatCompat} from '@eslint/eslintrc';
import js from '@eslint/js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const require = createRequire(import.meta.url);
const rnConfigDir = path.dirname(
  require.resolve('@react-native/eslint-config/package.json'),
);

const compat = new FlatCompat({
  baseDirectory: __dirname,
  resolvePluginsRelativeTo: rnConfigDir,
  recommendedConfig: js.configs.recommended,
});

export default [
  {
    ignores: [
      'node_modules/**',
      'coverage/**',
      'android/**',
      'ios/**',
      'vendor/**',
      'scripts/**',
      'eslint.config.mjs',
    ],
  },
  ...fixupConfigRules(compat.extends('@react-native')),
  {
    rules: {
      'react/no-unstable-nested-components': ['error', {allowAsProps: true}],
    },
  },
  {
    files: ['jest.setup.js', 'jest.config.js', 'aliases.config.js'],
    languageOptions: {
      globals: {
        jest: 'readonly',
        require: 'readonly',
        module: 'readonly',
        __dirname: 'readonly',
      },
    },
  },
  // Layer boundary: features cannot touch low-level transport/storage or another feature's internals.
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'axios',
              message:
                'Features must use the API layer or services, not axios directly.',
            },
            {
              name: 'react-native-keychain',
              message:
                'Features must use core storage/services, not Keychain directly.',
            },
            {
              name: 'react-native-mmkv',
              message:
                'Features must use core storage/services, not MMKV directly.',
            },
          ],
          patterns: [
            {
              group: ['@features/*/*'],
              message:
                'Import another feature only from its public index (@features/<name>).',
            },
          ],
        },
      ],
    },
  },
  // Layer boundary: core services stay free of HTTP and form libraries.
  {
    files: ['src/core/services/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'axios',
              message:
                'Core services must depend on HttpClient, not axios directly.',
            },
            {
              name: 'formik',
              message: 'Core services must not depend on form libraries.',
            },
          ],
        },
      ],
    },
  },
  // Layer boundary: shared UI/theme/i18n cannot import features or app wiring.
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@features',
                '@features/*',
                '../features/*',
                '../../features/*',
              ],
              message: 'Shared modules must not import from features.',
            },
            {
              group: ['@app', '@app/*', '../app/*', '../../app/*'],
              message: 'Shared modules must not import from app wiring.',
            },
          ],
        },
      ],
    },
  },
];
