#!/usr/bin/env node
// One-off generator for the default OG image (website/public/og/default.png).
// Renders an SVG to PNG with sharp. Re-run this script and commit the PNG
// again if the copy or palette changes; it is not part of the build.
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'public', 'og');
const outFile = join(outDir, 'default.png');

const WIDTH = 1200;
const HEIGHT = 630;
const BG = '#0f766e';
const FG = '#ffffff';

const headlineLines = [
  'An AI that already knows your family,',
  'your work and your code.',
  'It asks before it acts.',
];

const svg = `
<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .wordmark { font-family: 'Arial', sans-serif; font-weight: 800; }
      .headline { font-family: 'Arial', sans-serif; font-weight: 600; }
      .domain { font-family: 'Arial', sans-serif; font-weight: 500; }
    </style>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${BG}" />
  <text x="80" y="160" class="wordmark" font-size="88" fill="${FG}">Sneat AI</text>
  <text x="80" y="280" class="headline" font-size="46" fill="${FG}">
    ${headlineLines.map((line, i) => `<tspan x="80" dy="${i === 0 ? 0 : 60}">${line}</tspan>`).join('\n    ')}
  </text>
  <text x="80" y="${HEIGHT - 60}" class="domain" font-size="32" fill="${FG}">sneat.ai</text>
</svg>
`;

mkdirSync(outDir, { recursive: true });
const png = await sharp(Buffer.from(svg)).png().toBuffer();
writeFileSync(outFile, png);
console.log(`Wrote ${outFile} (${png.length} bytes)`);
