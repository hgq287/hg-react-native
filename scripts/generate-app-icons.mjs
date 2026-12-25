#!/usr/bin/env node
// Generates iOS AppIcon, iOS LaunchLogo, Android mipmap/adaptive icons,
// and Android launch logo from src/assets/brand/hg-logo.svg.
// Usage: node scripts/generate-app-icons.mjs

import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const svgPath = path.join(rootDir, 'src/assets/brand/hg-logo.svg');

if (!fs.existsSync(svgPath)) {
  console.error('Missing source SVG:', svgPath);
  process.exit(1);
}

const chromeCandidates = [
  process.env.CHROME_BIN,
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

const chromeBin = chromeCandidates.find(p => fs.existsSync(p));
if (!chromeBin) {
  console.error(
    'Could not find Chrome or Chromium. Set CHROME_BIN to your browser binary.',
  );
  process.exit(1);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hg-icons-'));
const svgMarkup = fs.readFileSync(svgPath, 'utf8');

function renderSvgToPng(htmlSvg, outPath, size = 1024) {
  const htmlPath = path.join(tmpDir, `render-${path.basename(outPath)}.html`);
  const html = `<!doctype html>
<html>
<head><style>
  html, body { margin: 0; padding: 0; width: ${size}px; height: ${size}px; background: transparent; overflow: hidden; }
  svg { display: block; width: ${size}px; height: ${size}px; }
</style></head>
<body>${htmlSvg}</body>
</html>`;
  fs.writeFileSync(htmlPath, html, 'utf8');
  execFileSync(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      '--default-background-color=00000000',
      `--window-size=${size},${size}`,
      `--screenshot=${outPath}`,
      `file://${htmlPath}`,
    ],
    {stdio: 'pipe'},
  );
}

// Render exact full circular logo (transparent outside the black circle)
const masterCirclePng = path.join(tmpDir, 'master-circle.png');
renderSvgToPng(svgMarkup, masterCirclePng, 1024);

// Render foreground-only artwork (exact white hg + leaf + clock on transparent bg)
// Remove the outer black circle so adaptive icon background color shows through cleanly.
const foregroundSvg = svgMarkup.replace(
  /<circle\s+cx="240"\s+cy="240"\s+r="240"\s+fill="#000000"\s*\/>/,
  '',
);
const masterForegroundPng = path.join(tmpDir, 'master-foreground.png');
renderSvgToPng(foregroundSvg, masterForegroundPng, 1024);

const pyScript = `
import os, sys
from PIL import Image, ImageDraw

root = sys.argv[1]
circle_src = Image.open(sys.argv[2]).convert('RGBA')
fg_src = Image.open(sys.argv[3]).convert('RGBA')

def make_opaque_square(size, scale=0.88):
    canvas = Image.new('RGB', (size, size), (0, 0, 0))
    inner = max(1, round(size * scale))
    resized = circle_src.resize((inner, inner), Image.Resampling.LANCZOS)
    offset = (size - inner) // 2
    canvas.paste(resized, (offset, offset), resized)
    return canvas

def make_round_icon(size):
    return circle_src.resize((size, size), Image.Resampling.LANCZOS)

def make_adaptive_foreground(size, safe_scale=0.62):
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    inner = max(1, round(size * safe_scale))
    resized = fg_src.resize((inner, inner), Image.Resampling.LANCZOS)
    offset = (size - inner) // 2
    canvas.paste(resized, (offset, offset), resized)
    return canvas

def make_legacy_android_square(size):
    sq = make_opaque_square(size, scale=0.88).convert('RGBA')
    mask = Image.new('L', (size, size), 0)
    draw = ImageDraw.Draw(mask)
    radius = max(4, round(size * 0.22))
    draw.rounded_rectangle([(0, 0), (size - 1, size - 1)], radius=radius, fill=255)
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(sq, (0, 0), mask)
    return out

# 1. iOS AppIcon (strictly opaque RGB, no alpha)
ios_icon_dir = os.path.join(root, 'ios/HGReactNative/Images.xcassets/AppIcon.appiconset')
os.makedirs(ios_icon_dir, exist_ok=True)
ios_sizes = {
    'icon-20@2x.png': 40,
    'icon-20@3x.png': 60,
    'icon-29@2x.png': 58,
    'icon-29@3x.png': 87,
    'icon-40@2x.png': 80,
    'icon-40@3x.png': 120,
    'icon-60@2x.png': 120,
    'icon-60@3x.png': 180,
    'icon-1024.png': 1024,
}
for name, px in ios_sizes.items():
    make_opaque_square(px, scale=0.88).save(os.path.join(ios_icon_dir, name), 'PNG', optimize=True)

# 2. iOS LaunchLogo imageset (1x/2x/3x transparent outside circle)
ios_launch_dir = os.path.join(root, 'ios/HGReactNative/Images.xcassets/LaunchLogo.imageset')
os.makedirs(ios_launch_dir, exist_ok=True)
for name, px in [('launch-logo.png', 120), ('launch-logo@2x.png', 240), ('launch-logo@3x.png', 360)]:
    make_round_icon(px).save(os.path.join(ios_launch_dir, name), 'PNG', optimize=True)

# 3. Android mipmap icons + adaptive foregrounds
android_res = os.path.join(root, 'android/app/src/main/res')
densities = [
    ('mipmap-mdpi', 48, 108),
    ('mipmap-hdpi', 72, 162),
    ('mipmap-xhdpi', 96, 216),
    ('mipmap-xxhdpi', 144, 324),
    ('mipmap-xxxhdpi', 192, 432),
]
for folder, legacy_px, fg_px in densities:
    d = os.path.join(android_res, folder)
    os.makedirs(d, exist_ok=True)
    make_legacy_android_square(legacy_px).save(os.path.join(d, 'ic_launcher.png'), 'PNG', optimize=True)
    make_round_icon(legacy_px).save(os.path.join(d, 'ic_launcher_round.png'), 'PNG', optimize=True)
    make_adaptive_foreground(fg_px, safe_scale=0.62).save(os.path.join(d, 'ic_launcher_foreground.png'), 'PNG', optimize=True)

# 4. Android launch logo drawable
drawable_nodpi = os.path.join(android_res, 'drawable-nodpi')
os.makedirs(drawable_nodpi, exist_ok=True)
make_round_icon(360).save(os.path.join(drawable_nodpi, 'launch_logo.png'), 'PNG', optimize=True)

print('Generated all iOS and Android icon and launch assets successfully.')
`;

execFileSync(
  'python3',
  ['-c', pyScript, rootDir, masterCirclePng, masterForegroundPng],
  {stdio: 'inherit'},
);

fs.rmSync(tmpDir, {recursive: true, force: true});
