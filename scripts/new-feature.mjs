#!/usr/bin/env node
/**
 * Scaffold a new feature folder under src/features/<name>/.
 *
 * Usage:
 *   npm run new-feature -- orders
 *   node scripts/new-feature.mjs orders [--root /path/to/features]
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_FEATURES_ROOT = path.resolve(__dirname, '..', 'src', 'features');

const argv = process.argv.slice(2);
const rawName = argv.find(arg => !arg.startsWith('--'));
const rootIdx = argv.indexOf('--root');
const featuresRoot =
  rootIdx !== -1 && argv[rootIdx + 1]
    ? path.resolve(argv[rootIdx + 1])
    : DEFAULT_FEATURES_ROOT;

if (!rawName || argv.includes('--help') || argv.includes('-h')) {
  console.log('Usage: npm run new-feature -- <feature-name>');
  process.exit(rawName ? 0 : 1);
}

const featureKey = rawName
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

const pascalName = featureKey
  .split('-')
  .map(part => part.charAt(0).toUpperCase() + part.slice(1))
  .join('');

const camelName = pascalName.charAt(0).toLowerCase() + pascalName.slice(1);
const targetDir = path.join(featuresRoot, featureKey);

if (fs.existsSync(targetDir)) {
  console.error(`Feature already exists: ${targetDir}`);
  process.exit(1);
}

const files = {
  [`model/${camelName}Types.ts`]: [
    `export type ${pascalName}Item = {`,
    '  id: string;',
    '  title: string;',
    '};',
    '',
  ].join('\n'),
  [`api/${camelName}Api.ts`]: [
    "import {baseApi} from '@core/api/baseApi';",
    `import type {${pascalName}Item} from '../model/${camelName}Types';`,
    '',
    `export const ${camelName}Api = baseApi.injectEndpoints({`,
    '  endpoints: builder => ({',
    `    get${pascalName}List: builder.query<${pascalName}Item[], void>({`,
    `      query: () => ({url: '${featureKey}', method: 'GET'}),`,
    '    }),',
    '  }),',
    '});',
    '',
    `export const {useGet${pascalName}ListQuery} = ${camelName}Api;`,
    '',
  ].join('\n'),
  [`hooks/use${pascalName}.ts`]: [
    `import {useGet${pascalName}ListQuery} from '../api/${camelName}Api';`,
    '',
    `export function use${pascalName}() {`,
    `  return useGet${pascalName}ListQuery();`,
    '}',
    '',
  ].join('\n'),
  [`ui/${pascalName}Screen.tsx`]: [
    "import React from 'react';",
    "import {Screen, Text} from '@shared/ui';",
    '',
    `export function ${pascalName}Screen() {`,
    '  return (',
    '    <Screen>',
    `      <Text variant="title">${pascalName}</Text>`,
    '    </Screen>',
    '  );',
    '}',
    '',
  ].join('\n'),
  [`__tests__/${pascalName}Screen.test.tsx`]: [
    "import React from 'react';",
    "import {render} from '@testing-library/react-native';",
    '',
    "import {ThemeProvider} from '@shared/theme';",
    `import {${pascalName}Screen} from '../ui/${pascalName}Screen';`,
    '',
    `describe('${pascalName}Screen', () => {`,
    "  it('renders the feature title', () => {",
    '    const {getByText} = render(',
    '      <ThemeProvider>',
    `        <${pascalName}Screen />`,
    '      </ThemeProvider>,',
    '    );',
    `    expect(getByText('${pascalName}')).toBeTruthy();`,
    '  });',
    '});',
    '',
  ].join('\n'),
  'index.ts': [
    `export {${pascalName}Screen} from './ui/${pascalName}Screen';`,
    `export {use${pascalName}} from './hooks/use${pascalName}';`,
    `export type {${pascalName}Item} from './model/${camelName}Types';`,
    '',
  ].join('\n'),
};

for (const [relPath, contents] of Object.entries(files)) {
  const fullPath = path.join(targetDir, relPath);
  fs.mkdirSync(path.dirname(fullPath), {recursive: true});
  fs.writeFileSync(fullPath, contents, 'utf8');
}

console.log(`Created feature "${featureKey}" in ${targetDir}`);
