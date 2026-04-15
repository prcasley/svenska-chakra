#!/usr/bin/env node
/**
 * Icon generation helper.
 * The app uses SVG icons which work on modern browsers.
 * For iOS PWA, PNG icons are preferred. This script documents how to convert.
 *
 * Option 1: Use an online tool like svgconvert.com or cloudconvert.com
 * Option 2: Install sharp: npm install sharp --save-dev, then run this script
 * Option 3: Use Inkscape CLI: inkscape --export-type=png icon.svg
 */

const fs = require('fs');
const path = require('path');

const iconDir = path.join(__dirname, '..', 'public', 'icons');
const sizes = [192, 512, 180];

console.log('Svenska Chakra Icon Generator');
console.log('==============================');
console.log('SVG icons are present at:', iconDir);
console.log('\nFor PNG conversion, you can:');
console.log('1. npm install sharp --save-dev');
console.log('2. Use the sharp API to convert SVG to PNG');
console.log('\nOr use an online converter like:');
console.log('  https://cloudconvert.com/svg-to-png');
console.log('\nRequired sizes:', sizes.map(s => `${s}x${s}px`).join(', '));

// If sharp is available, convert
try {
  const sharp = require('sharp');

  async function generateIcons() {
    for (const size of sizes) {
      const inputFile = size === 180
        ? path.join(iconDir, 'apple-touch-icon.svg')
        : path.join(iconDir, 'icon.svg');
      const outputFile = path.join(iconDir, `icon-${size}.png`);

      await sharp(inputFile)
        .resize(size, size)
        .png()
        .toFile(outputFile);

      console.log(`Generated: icon-${size}.png`);
    }

    // Also create apple-touch-icon.png
    await sharp(path.join(iconDir, 'apple-touch-icon.svg'))
      .resize(180, 180)
      .png()
      .toFile(path.join(iconDir, 'apple-touch-icon.png'));
    console.log('Generated: apple-touch-icon.png');
    console.log('\n✅ All icons generated!');
  }

  generateIcons().catch(console.error);
} catch (e) {
  console.log('\nsharp not installed. Install with: npm install sharp --save-dev');
  console.log('Or convert SVGs manually.');
}
