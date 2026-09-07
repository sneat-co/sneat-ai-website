import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Verifies: sneat-ai-redesign#ac:design-system-tokens
//
// These read the BUILT CSS rather than the source token file, because the AC
// is about what a browser is handed: a token can be declared and never reach
// the bundle, and a stray hex can be introduced by a component's scoped style
// long after tokens.css looks clean.

const distPath = new URL('../dist/', import.meta.url).pathname;
const walk = (d, suffix) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p, suffix) : p.endsWith(suffix) ? [p] : [];
});

// Astro inlines small page-scoped stylesheets straight into the built HTML
// rather than emitting them under dist/_astro. Reading only _astro would miss
// exactly the per-page rules most likely to drift from the system — that is
// how a monospace label on /skills/ survived the first pass of this test.
function builtCss() {
  const astroDir = join(distPath, '_astro');
  const cssFiles = statSync(astroDir).isDirectory() ? walk(astroDir, '.css') : [];
  assert.ok(cssFiles.length > 0, 'expected built CSS under dist/_astro');
  const external = cssFiles.map((f) => readFileSync(f, 'utf8'));
  const inline = walk(distPath, '.html').flatMap((f) =>
    [...readFileSync(f, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]),
  );
  return [...external, ...inline].join('\n');
}

const PALETTE = {
  ink: '#0f1a18',
  'ink muted': '#4a5c58',
  paper: '#fffdf9',
  'paper 2': '#f6f1e8',
  teal: '#0f766e',
  'teal deep': '#0b4f4a',
  'teal wash': '#e3f0ec',
  sun: '#e9a23b',
  'sun wash': '#fbefd9',
  ash: '#ded8cd',
};

test('built CSS carries all ten palette values from the design review table', () => {
  const css = builtCss().toLowerCase();
  for (const [role, hex] of Object.entries(PALETTE)) {
    assert.ok(css.includes(hex), `palette value missing from built CSS: ${role} ${hex}`);
  }
});

test('built CSS contains none of the retired colours', () => {
  const css = builtCss();
  for (const retired of ['#6366f1', '#5b53f0', '#07110f', '#d97706', '#fdf1dc']) {
    assert.doesNotMatch(css, new RegExp(retired, 'i'), `retired colour still in built CSS: ${retired}`);
  }
});

test('the display face is Bricolage Grotesque and the accent face is Caveat', () => {
  const css = builtCss();
  assert.match(css, /Bricolage Grotesque/i, 'display face missing');
  assert.match(css, /--font-display:\s*'?"?Bricolage Grotesque/i, '--font-display is not Bricolage Grotesque');
  assert.match(css, /Caveat/i, 'accent handwriting face missing');
  assert.doesNotMatch(css, /Manrope/i, 'the retired Manrope display face is still bundled');
});

test('body text is set at 17px', () => {
  const css = builtCss().replace(/\s+/g, '');
  // Either literally, or via the scale token that resolves to it.
  const literal = /body\{[^}]*font-size:17px/.test(css);
  const viaToken = /--fs-17:17px/.test(css) && /body\{[^}]*font-size:var\(--fs-17\)/.test(css);
  assert.ok(literal || viaToken, 'body is not set to 17px (directly or through --fs-17)');
});

test('the spacing scale is 4/8/12/20/32/52/84/136 and sections use the last two steps', () => {
  const css = builtCss().replace(/\s+/g, '');
  const steps = ['4px', '8px', '12px', '20px', '32px', '52px', '84px', '136px'];
  steps.forEach((v, i) => assert.match(css, new RegExp(`--sp-${i + 1}:${v}`), `--sp-${i + 1} is not ${v}`));
  assert.match(css, /\.section\{padding-block:var\(--sp-7\)/, '.section does not use the 84px step');
  assert.match(css, /\.section--tentpole\{padding-block:var\(--sp-8\)/, '.section--tentpole does not use the 136px step');
});

test('the @sneat/astro chrome keeps the contract spacing, and the site never restyles it', () => {
  // The shared Header and Footer are styled with Astro-scoped selectors
  // (`.site-footer[data-astro-cid-...]`), which outrank any plain
  // `.site-footer { ... }` this site could write. A restatement here is
  // therefore inert, and the chrome's real rhythm comes from --space-1..6.
  // So: the contract steps must keep the contract's own values, and the site
  // must not pretend to override the chrome with an unscoped rule.
  const css = builtCss().replace(/\s+/g, '');
  const contract = ['.5rem', '1rem', '1.5rem', '2.5rem', '4rem', '6rem'];
  contract.forEach((v, i) =>
    assert.match(css, new RegExp(`--space-${i + 1}:${v.replace('.', '\\.')}`), `--space-${i + 1} is not the contract's ${v}`),
  );
  // The scoped chrome rules carry a data-astro-cid attribute; an unscoped one
  // from this site would not.
  for (const sel of ['.site-footer', '.site-header']) {
    const re = new RegExp(`\\${sel}(?![\\w-])(\\[[^\\]]*\\])?`, 'g');
    for (const m of css.matchAll(re)) {
      assert.ok(
        (m[1] || '').includes('data-astro-cid'),
        `the site restyles the shared chrome with an unscoped ${sel} rule, which the scoped chrome outranks`,
      );
    }
  }
  // And the footer's own padding still resolves through the contract steps.
  assert.match(css, /padding-block:var\(--space-4\)var\(--space-2\)/, "the footer's padding no longer resolves through --space-4/--space-2");
});

test('the image placeholder is a labelled group, so its prompt and alt stay readable to a screen reader', () => {
  const html = readFileSync(new URL('../src/components/ImagePlaceholder.astro', import.meta.url), 'utf8');
  assert.match(html, /role="group"/, 'ImagePlaceholder is not role="group"');
  assert.doesNotMatch(html, /role="img"/, 'role="img" hides the visible prompt and alt text from assistive tech');
  assert.match(html, /aria-label="Image placeholder"/, 'ImagePlaceholder has no group label');
});

test('shadows are warm-tinted, never neutral grey', () => {
  const css = builtCss().replace(/\s+/g, '');
  // The bundler may keep rgba() or minify it to an 8-digit hex; accept both,
  // and assert the tint is the warm ink (30,24,16 / #1e1810), never grey.
  assert.match(css, /--shadow:018px40px-22px(rgba\(30,24,16,\.?0?28\)|#1e181047)/i, '--shadow is not the warm 18/40/-22 shadow');
  assert.match(css, /--shadow-sm:02px10px(rgba\(30,24,16,\.?0?10?\)|#1e18101a)/i, '--shadow-sm is not the warm small shadow');
});

// Strip @font-face and @keyframes blocks: they declare families and frames,
// they are not rules that apply a face to page content.
function strippedRules(css) {
  let out = '';
  let i = 0;
  const atRule = /@(font-face|keyframes)[^{]*\{/g;
  let m;
  while ((m = atRule.exec(css))) {
    out += css.slice(i, m.index);
    let depth = 1;
    let j = atRule.lastIndex;
    while (depth > 0 && j < css.length) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    i = j;
    atRule.lastIndex = j;
  }
  out += css.slice(i);
  return out;
}

test('monospace is applied only inside pre, code and terminal captures', () => {
  const css = strippedRules(builtCss());
  const decl = /font-family\s*:\s*([^;}]+)/g;
  let m;
  let checked = 0;
  while ((m = decl.exec(css))) {
    const value = m[1];
    if (!/monospace|JetBrains|--font-mono/i.test(value)) continue;
    const openBrace = css.lastIndexOf('{', m.index);
    const prevBoundary = Math.max(css.lastIndexOf('}', openBrace), css.lastIndexOf('{', openBrace - 1));
    const selector = css.slice(prevBoundary + 1, openBrace).trim();
    // The :root token declaration is the definition of --font-mono, not an
    // application of it, and is written as a custom property.
    if (/^:?(where\()?:?root/.test(selector) || /^--font-mono/.test(m[0])) continue;
    checked++;
    assert.match(selector, /\bpre\b|\bcode\b|\.terminal\b/, `monospace applied outside code: "${selector}"`);
  }
  assert.ok(checked > 0, 'expected at least one monospace rule (the code block) in the built CSS');
});

test('nothing in the built CSS draws a fake window frame', () => {
  const css = builtCss();
  assert.doesNotMatch(css, /\.frame--(chat|app|terminal)/, 'UiFrame styles are still bundled');
});

test('cards and tiles never lift on hover; only the button micro-lift survives', () => {
  const css = strippedRules(builtCss());
  const hoverLift = /([^{}]*):hover[^{}]*\{[^}]*transform\s*:\s*translateY/g;
  let m;
  while ((m = hoverLift.exec(css))) {
    const selector = m[0].slice(0, m[0].indexOf('{'));
    // A dropdown opening on hover is motion answering a person's action, which
    // the policy allows; the ban is on cards and tiles lifting under the
    // cursor. `.lang-menu` is the shared @sneat/astro language popover.
    if (/\.lang-menu/.test(selector)) continue;
    // `.signin` is the shared header's primary button, with the same -1px lift.
    assert.match(selector, /\.btn|button|\.signin/, `hover lift outside the button policy: "${selector.trim()}"`);
  }
});
