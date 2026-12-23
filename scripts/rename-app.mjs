#!/usr/bin/env node
/**
 * Rename the template app for a new project.
 *
 * Usage:
 *   npm run rename-app -- --name "My App" --bundle-id "com.acme.myapp" --scheme "myapp" [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {dryRun: false};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--dry-run') {
      args.dryRun = true;
    } else if (token === '--name') {
      args.name = argv[++i];
    } else if (token === '--bundle-id') {
      args.bundleId = argv[++i];
    } else if (token === '--scheme') {
      args.scheme = argv[++i];
    } else if (token === '--help' || token === '-h') {
      args.help = true;
    }
  }
  return args;
}

function toPascal(input) {
  return input
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
}

function toKebab(input) {
  return input
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function replaceInFile(relPath, replacements, dryRun) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) {
    return {file: relPath, skipped: true, changes: 0};
  }
  const original = fs.readFileSync(fullPath, 'utf8');
  let updated = original;
  let changes = 0;
  for (const [from, to] of replacements) {
    if (from === to) {
      continue;
    }
    const parts = updated.split(from);
    if (parts.length > 1) {
      changes += parts.length - 1;
      updated = parts.join(to);
    }
  }
  if (changes > 0 && !dryRun) {
    fs.writeFileSync(fullPath, updated, 'utf8');
  }
  return {file: relPath, skipped: false, changes};
}

const args = parseArgs(process.argv.slice(2));
if (args.help || (!args.name && !args.bundleId && !args.scheme)) {
  console.log(
    [
      'Rename this template for a new app.',
      '',
      'Usage:',
      '  npm run rename-app -- --name "My App" --bundle-id "com.acme.myapp" --scheme "myapp" [--dry-run]',
      '',
      'Options:',
      '  --name       Display name (e.g. "My App")',
      '  --bundle-id  iOS bundle ID and Android applicationId (e.g. "com.acme.myapp")',
      '  --scheme     Deep-link URL scheme without "://" (e.g. "myapp")',
      '  --dry-run    Print planned changes without editing files',
    ].join('\n'),
  );
  process.exit(args.help ? 0 : 1);
}

const displayName = args.name ?? 'HGReactNative';
const pascalName = toPascal(displayName);
const slugName = toKebab(displayName);
const bundleId = args.bundleId ?? `com.${slugName.replace(/-/g, '')}`;
const scheme = (args.scheme ?? slugName.replace(/-/g, '')).toLowerCase();

const targets = [
  [
    'app.json',
    [
      ['"displayName": "HGReactNative"', `"displayName": "${displayName}"`],
      ['"name": "HGReactNative"', `"name": "${pascalName}"`],
    ],
  ],
  ['package.json', [['"name": "hg-react-native"', `"name": "${slugName}"`]]],
  [
    'ios/HGReactNative/SceneDelegate.swift',
    [['withModuleName: "HGReactNative"', `withModuleName: "${pascalName}"`]],
  ],
  [
    'ios/HGReactNative/Info.plist',
    [
      ['<string>HGReactNative</string>', `<string>${displayName}</string>`],
      ['<string>com.hgreactnative</string>', `<string>${bundleId}</string>`],
      ['<string>hgapp</string>', `<string>${scheme}</string>`],
    ],
  ],
  [
    'ios/HGReactNative/HGReactNative.entitlements',
    [['org.reactjs.native.example.HGReactNative', bundleId]],
  ],
  [
    'ios/HGReactNative.xcodeproj/project.pbxproj',
    [
      [
        'org.reactjs.native.example.$(PRODUCT_NAME:rfc1034identifier)',
        bundleId,
      ],
    ],
  ],
  [
    'android/app/build.gradle',
    [
      ['applicationId "com.HGReactNative"', `applicationId "${bundleId}"`],
      ['namespace "com.HGReactNative"', `namespace "${bundleId}"`],
    ],
  ],
  [
    'android/app/src/main/res/values/strings.xml',
    [['>HGReactNative<', `>${displayName}<`]],
  ],
  [
    'android/app/src/main/AndroidManifest.xml',
    [['android:scheme="hgapp"', `android:scheme="${scheme}"`]],
  ],
  ['src/navigation/linking.ts', [["'hgapp://'", `'${scheme}://'`]]],
];

console.log(args.dryRun ? '[dry-run] Planned changes:' : 'Applying rename:');
console.log(`  displayName: ${displayName}`);
console.log(`  moduleName:  ${pascalName}`);
console.log(`  slug:        ${slugName}`);
console.log(`  bundleId:    ${bundleId}`);
console.log(`  scheme:      ${scheme}://`);
console.log('');

let totalChanges = 0;
for (const [file, replacements] of targets) {
  const result = replaceInFile(file, replacements, args.dryRun);
  totalChanges += result.changes;
  const tag = result.skipped ? 'missing' : `${result.changes} replacement(s)`;
  console.log(`  - ${result.file}: ${tag}`);
}

console.log('');
console.log(
  args.dryRun
    ? `Dry run complete (${totalChanges} total replacement(s)). No files were changed.`
    : `Done (${totalChanges} total replacement(s)). Run "cd ios && pod install" and update Android package folders if needed.`,
);
