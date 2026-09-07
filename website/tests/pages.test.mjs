import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { MOMENTS } from '../src/data/moments.ts';
import { SKILLS } from '../src/data/skills.ts';
import { CAPABILITIES, STATUS_LABEL } from '../src/data/capabilities.ts';
import { AGENTS } from '../src/data/agents.ts';
const dist = new URL('../dist/', import.meta.url);
const read = (p) => readFileSync(new URL(p, dist), 'utf8');

test('home renders the eight sections in the specified order and the primary CTA goes to /chat', () => {
  const html = read('index.html');
  const ids = ['hero', 'ways-in', 'graph', 'journey', 'apps', 'trust', 'developers', 'agents'];
  const positions = ids.map((id) => html.indexOf(`id="${id}"`));
  for (const [i, pos] of positions.entries()) assert.ok(pos >= 0, `section ${ids[i]} missing`);
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.match(html, /href="\/chat\/"[^>]*>Open Sneat Chat/);
  assert.doesNotMatch(html, /revolutionary|best-in-class|magic/i);
});

test('tailored landings render, and the families page opens with the relationship graph moment', () => {
  for (const p of ['for-families', 'for-work', 'for-developers']) {
    const html = read(`${p}/index.html`);
    assert.match(html, /class="moments"/, `${p} lacks the moments grid`);
    assert.match(html, /id="modules"/, `${p} lacks the module list`);
  }
  const fam = read('for-families/index.html');
  const first = MOMENTS.filter((m) => m.audience === 'families')[0];
  assert.ok(fam.indexOf(first.title) < fam.indexOf(MOMENTS.filter((m) => m.audience === 'families')[1].title));
  const dev = read('for-developers/index.html');
  assert.match(dev, /Typed actions/);
  assert.match(dev, /sneat convo actions --json/);
});

test('skills hub and per-skill pages list every skill with an install snippet and a status', () => {
  const hub = read('skills/index.html');
  for (const s of SKILLS) {
    assert.match(hub, new RegExp(`href="/skills/${s.slug}/"`));
    const page = read(`skills/${s.slug}/index.html`);
    assert.match(page, /<pre><code>/);
    assert.match(page, new RegExp(STATUS_LABEL[s.status]));
    assert.match(page, new RegExp(s.skillSource.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('roadmap lists every capability with the same status label used elsewhere', () => {
  const road = read('roadmap/index.html');
  for (const c of CAPABILITIES) {
    const i = road.indexOf(`id="${c.id}"`);
    assert.ok(i >= 0, `roadmap lacks ${c.id}`);
    assert.ok(road.slice(i, i + 1500).includes(STATUS_LABEL[c.status]), `status mismatch for ${c.id}`);
  }
});

test('agents page names every agent and its never-alone rule', () => {
  const html = read('agents/index.html');
  for (const a of AGENTS) { assert.match(html, new RegExp(`id="${a.slug}"`)); assert.ok(html.includes(a.neverAlone.slice(0, 30))); }
});

test('trust page exists and states the storage isolation fact', () => {
  assert.match(read('trust/index.html'), /never (reads or writes|touches) the datastore/);
});

const distPath = new URL('../dist/', import.meta.url).pathname;
const walk = (d, suffix) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p, suffix) : p.endsWith(suffix) ? [p] : [];
});

test('every built page with a reveal-marked element also loads the reveal script', () => {
  const htmlFiles = walk(distPath, '.html');
  assert.ok(htmlFiles.length > 0);
  let sawDataReveal = false;
  for (const f of htmlFiles) {
    const html = readFileSync(f, 'utf8');
    if (html.includes('data-reveal')) {
      sawDataReveal = true;
      assert.match(html, /IntersectionObserver/, `${f} has data-reveal but no reveal script`);
    }
  }
  assert.ok(sawDataReveal, 'expected at least one built page to use data-reveal');
});

test('no built stylesheet hides [data-reveal] content by default', () => {
  const astroDir = join(distPath, '_astro');
  const cssFiles = statSync(astroDir).isDirectory() ? walk(astroDir, '.css') : [];
  assert.ok(cssFiles.length > 0, 'expected built CSS under dist/_astro');
  for (const f of cssFiles) {
    const css = readFileSync(f, 'utf8');
    let stripped = '';
    let depth = 0;
    let i = 0;
    while (i < css.length) {
      const at = css.indexOf('@keyframes', i);
      if (at === -1) { stripped += css.slice(i); break; }
      stripped += css.slice(i, at);
      let j = css.indexOf('{', at);
      depth = 1;
      j++;
      while (depth > 0 && j < css.length) {
        if (css[j] === '{') depth++;
        else if (css[j] === '}') depth--;
        j++;
      }
      i = j;
    }
    // The blunt check `/opacity\s*:\s*0/` also matches unrelated third-party
    // rules bundled into the same chunk (e.g. a menu/dropdown popover that is
    // legitimately opacity:0 until toggled). Scope the assertion to rules
    // whose selector actually targets [data-reveal] — the only content this
    // fix must never let a stylesheet hide.
    const opacityZero = /opacity\s*:\s*0(?![.\d])/g;
    let m;
    while ((m = opacityZero.exec(stripped))) {
      const openBrace = stripped.lastIndexOf('{', m.index);
      const prevClose = stripped.lastIndexOf('}', openBrace);
      const selector = stripped.slice(prevClose + 1, openBrace);
      assert.ok(!selector.includes('data-reveal'), `${f} hides [data-reveal] by default: ${selector.trim()}`);
    }
  }
});
