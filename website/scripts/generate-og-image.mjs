#!/usr/bin/env node
/**
 * Pre-render the share card, public/og/default.jpg.
 *
 * Run by hand after changing the home page's headline or hero, then commit the
 * output: node scripts/generate-og-image.mjs
 */
import sharp from 'sharp';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { inflateSync } from 'node:zlib';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOME } from '../src/data/home.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(root, 'public/og');
const W = 1200;
const H = 630;
// Light-theme values from src/styles/tokens.css.
const INK = '#1f2333';
const FAINT = '#5d6377';
const ROSE = '#a8314a';
const FONT = resolve(root, 'node_modules/@fontsource/young-serif/files/young-serif-latin-400-normal.woff');
const MARK = resolve(root, 'public/img/sneat-mark.svg');
const TLD = '.ai';
/** ".ai" has no descender, so its bottom is the baseline. */
const TLD_BASE = (height) => height;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** WOFF is a zipped TTF; the bundled FreeType reads only the plain one. */
function woffToTtf(woff) {
  const count = woff.readUInt16BE(12);
  const head = Buffer.alloc(12 + count * 16);
  woff.copy(head, 0, 4, 8);
  head.writeUInt16BE(count, 4);
  const power = 2 ** Math.floor(Math.log2(count));
  head.writeUInt16BE(power * 16, 6);
  head.writeUInt16BE(Math.log2(power), 8);
  head.writeUInt16BE((count - power) * 16, 10);
  const parts = [head];
  let at = head.length;
  for (let i = 0; i < count; i++) {
    const e = 44 + i * 20;
    const [offset, packed, length] = [4, 8, 12].map((o) => woff.readUInt32BE(e + o));
    const raw = woff.subarray(offset, offset + packed);
    const table = packed < length ? inflateSync(raw) : raw;
    const r = 12 + i * 16;
    woff.copy(head, r, e, e + 4);
    woff.copy(head, r + 4, e + 16, e + 20);
    head.writeUInt32BE(at, r + 8);
    head.writeUInt32BE(length, r + 12);
    const padded = Buffer.alloc(Math.ceil(length / 4) * 4);
    table.copy(padded);
    parts.push(padded);
    at += padded.length;
  }
  return Buffer.concat(parts);
}

// Pango must see the site's own font and nothing else: on macOS it otherwise
// draws through CoreText and quietly falls back to Helvetica.
const fontDir = mkdtempSync(resolve(tmpdir(), 'og-'));
process.on('exit', () => rmSync(fontDir, { recursive: true, force: true }));
writeFileSync(resolve(fontDir, 'young-serif.ttf'), woffToTtf(readFileSync(FONT)));
writeFileSync(resolve(fontDir, 'fonts.conf'), `<?xml version="1.0"?><fontconfig><dir>${fontDir}</dir><cachedir>${fontDir}/cache</cachedir></fontconfig>`);
process.env.PANGOCAIRO_BACKEND = 'fontconfig';
process.env.FONTCONFIG_FILE = resolve(fontDir, 'fonts.conf');

/** One block of Young Serif, wrapped to `width`. The font file ships with the site, so no installed font matters. */
async function text(value, { size, width, color }) {
  const markup = `<span foreground="${color}">${esc(value)}</span>`;
  const { data, info } = await sharp({
    text: { text: markup, font: `Young Serif ${size}`, width, dpi: 72, rgba: true, spacing: -Math.round(size * 0.2) },
  }).png().toBuffer({ resolveWithObject: true });
  return { input: data, height: info.height, width: info.width };
}

/** The home page's hero as a card: a full picture with a white page over its lower left. */
async function card({ file, title, sub, out, position = 'attention' }) {
  const PAD = 34;
  const INNER = 540;
  const [mark, word, tld, head, foot] = await Promise.all([
    sharp(MARK, { density: 300 }).resize(40, 40).png().toBuffer(),
    text('sneat', { size: 34, width: 300, color: INK }),
    text(TLD, { size: 34, width: 200, color: FAINT }),
    // One sentence per line reads better than an even wrap.
    text(title.replace(/\. (?=[A-Z])/g, '.\n'), { size: title.length > 34 ? 44 : 54, width: INNER, color: INK }),
    text(sub, { size: 24, width: INNER, color: ROSE }),
  ]);
  const w = INNER + PAD * 2;
  const h = PAD + 40 + 22 + head.height + 26 + foot.height + PAD;
  const x = 56;
  const y = H - h - 40;
  const page = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><filter id="s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="${INK}" flood-opacity="0.35"/></filter></defs>
    <path filter="url(#s)" fill="#ffffff" d="M${x + 4} ${y}h${w - 8}a4 4 0 0 1 4 4v${h - 28}a24 24 0 0 1-24 24h-${w - 28}a4 4 0 0 1-4-4v-${h - 8}a4 4 0 0 1 4-4z"/>
  </svg>`;
  const top = y + PAD;
  // Words sit on one baseline: "sneat" has no descender, ".app" does.
  const wordTop = top + 8;
  await sharp(file)
    .resize(W, H, { fit: 'cover', position })
    .composite([
      { input: Buffer.from(page), top: 0, left: 0 },
      { input: mark, top, left: x + PAD },
      { input: word.input, top: wordTop, left: x + PAD + 52 },
      { input: tld.input, top: wordTop + word.height - TLD_BASE(tld.height), left: x + PAD + 52 + word.width + 3 },
      { input: head.input, top: top + 62, left: x + PAD },
      { input: foot.input, top: top + 62 + head.height + 26, left: x + PAD },
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(resolve(OUT, out));
  console.log('  ✓', out);
}

mkdirSync(OUT, { recursive: true });
await card({
  file: resolve(root, 'public/img/home/walk.jpg'),
  position: 'top',
  title: HOME.headline,
  sub: 'Tell it the way you’d tell a person.',
  out: 'default.jpg',
});
