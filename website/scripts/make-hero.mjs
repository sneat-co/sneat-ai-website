#!/usr/bin/env node
/**
 * Build the home hero photograph from the design reference.
 *
 * Source: docs/design/reference-hero-photo.png (1536x1024, 3:2).
 * Output: website/public/img/hero-desk.{jpg,webp} at 1600px wide and
 *         hero-desk@800.{jpg,webp} for the mobile srcset.
 *
 * The 1600px step is a slight upscale from 1536; lanczos3 keeps the
 * out-of-focus foliage from acquiring ringing. Every file must stay under
 * 350 KB — `tests/build.test.mjs` asserts it, because a hero that is
 * `loading="eager"` and `fetchpriority="high"` is the page's whole LCP.
 *
 * Run: pnpm img:hero
 */
import sharp from 'sharp';
import { mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SOURCE = fileURLToPath(new URL('../../docs/design/reference-hero-photo.png', import.meta.url));
const OUT_DIR = fileURLToPath(new URL('../public/img/', import.meta.url));

const WIDTHS = [1600, 800];
const MAX_BYTES = 350 * 1024;

mkdirSync(OUT_DIR, { recursive: true });

const kb = (p) => (statSync(p).size / 1024).toFixed(1);

const meta = await sharp(SOURCE).metadata();
console.log(`source ${SOURCE} — ${meta.width}x${meta.height}`);

const written = [];

for (const width of WIDTHS) {
  const suffix = width === 1600 ? '' : `@${width}`;
  // 3:2 exactly, so the <picture> width/height attributes reserve the right box.
  const height = Math.round((width / 3) * 2);
  const base = sharp(SOURCE).resize(width, height, { kernel: 'lanczos3', fit: 'cover' });

  const jpg = `${OUT_DIR}hero-desk${suffix}.jpg`;
  await base.clone().jpeg({ quality: 78, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(jpg);
  written.push(jpg);

  const webp = `${OUT_DIR}hero-desk${suffix}.webp`;
  await base.clone().webp({ quality: 76 }).toFile(webp);
  written.push(webp);
}

let failed = false;
for (const p of written) {
  const size = statSync(p).size;
  const over = size > MAX_BYTES;
  if (over) failed = true;
  console.log(`${over ? 'OVER ' : '  ok '} ${p.replace(OUT_DIR, '')} — ${kb(p)} KB`);
}

if (failed) {
  console.error(`\nAt least one file exceeds ${MAX_BYTES / 1024} KB. Lower the quality and re-run.`);
  process.exit(1);
}
