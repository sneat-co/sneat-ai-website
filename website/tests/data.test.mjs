import test from 'node:test';
import assert from 'node:assert/strict';
import { CAPABILITIES, STATUSES, STATUS_LABEL, capabilityById } from '../src/data/capabilities.ts';
import { APPS, appById } from '../src/data/apps.ts';
import { SKILLS } from '../src/data/skills.ts';
import { AGENTS } from '../src/data/agents.ts';
import { MOMENTS } from '../src/data/moments.ts';
import { HERO_VARIANTS, HERO } from '../src/data/hero.ts';
import { CHANNELS } from '../src/data/channels.ts';
import { IMAGES, PROMPT_SPINE, imageById } from '../src/data/images.ts';
import * as capabilitiesNs from '../src/data/capabilities.ts';
import * as appsNs from '../src/data/apps.ts';
import * as skillsNs from '../src/data/skills.ts';
import * as agentsNs from '../src/data/agents.ts';
import * as momentsNs from '../src/data/moments.ts';
import * as heroNs from '../src/data/hero.ts';
import * as channelsNs from '../src/data/channels.ts';
import * as imagesNs from '../src/data/images.ts';
// site.ts is deliberately excluded: it exports functions (getSite/getChrome),
// not arrays, and getChrome().brand + .tld are an intentional split — the
// shared @sneat/astro Header/Footer renders them as one "Sneat.ai" brand
// mark, styling the tld separately. That is the pattern the brand rule
// allows, not a bare "Sneat".

const unique = (xs) => new Set(xs).size === xs.length;
const FORBIDDEN = /revolutionary|best-in-class|magic/i;

test('statuses are the exact vocabulary and every status has a label', () => {
  assert.deepEqual(STATUSES, ['live', 'beta', 'coming-soon', 'roadmap', 'vision']);
  for (const s of STATUSES) assert.equal(typeof STATUS_LABEL[s], 'string');
});

test('capabilities have unique ids, known apps, valid statuses and channels', () => {
  assert.ok(CAPABILITIES.length >= 20);
  assert.ok(unique(CAPABILITIES.map((c) => c.id)));
  for (const c of CAPABILITIES) {
    assert.ok(appById(c.app), `unknown app ${c.app} on ${c.id}`);
    assert.ok(STATUSES.includes(c.status), `bad status on ${c.id}`);
    assert.ok(c.channels.length >= 1, `no channels on ${c.id}`);
    for (const ch of c.channels) assert.ok(CHANNELS.some((k) => k.id === ch), `unknown channel ${ch}`);
    assert.doesNotMatch(c.blurb, FORBIDDEN);
  }
  assert.equal(capabilityById('graph-relationship-queries').app, 'sneat-app');
});

test('every skill has an install snippet per listed agent, a status, and a SKILL.md source', () => {
  assert.ok(unique(SKILLS.map((s) => s.slug)));
  for (const s of SKILLS) {
    assert.ok(s.install.length >= 1, `${s.slug} has no install snippets`);
    for (const i of s.install) assert.ok(i.snippet.trim().length > 0);
    assert.ok(STATUSES.includes(s.status));
    assert.match(s.skillSource, /^https:\/\/github\.com\//);
    assert.ok(s.capabilities.every((id) => capabilityById(id)), `${s.slug} references unknown capability`);
  }
  assert.deepEqual(SKILLS.map((s) => s.slug), ['sneat', 'wb', 'specscore', 'datatug']);
});

test('agents reference known apps and capabilities and say what they never do alone', () => {
  assert.ok(unique(AGENTS.map((a) => a.slug)));
  for (const a of AGENTS) {
    assert.ok(a.neverAlone.length > 20, `${a.slug} must state what it never does on its own`);
    for (const app of a.apps) assert.ok(appById(app));
    for (const id of a.capabilities) assert.ok(capabilityById(id), `${a.slug} → ${id}`);
  }
});

test('moments cover three audiences and the families list starts with the relationship graph', () => {
  const fam = MOMENTS.filter((m) => m.audience === 'families');
  assert.ok(fam.length >= 5 && fam.length <= 7);
  assert.equal(fam[0].capability, 'graph-relationship-queries');
  assert.ok(MOMENTS.filter((m) => m.audience === 'work').length >= 5);
  assert.ok(MOMENTS.filter((m) => m.audience === 'developers').length >= 4);
  for (const m of MOMENTS) {
    assert.ok(capabilityById(m.capability), `${m.title} → ${m.capability}`);
    assert.ok(m.ask && m.feed && m.see);
  }
});

test('hero variant A is the default and every variant leads with Telegram', () => {
  assert.equal(HERO.id, 'a');
  for (const v of HERO_VARIANTS) {
    assert.equal(v.primary.href, 'https://t.me/SneatBot');
    assert.ok(v.secondary.href && v.tertiary.href);
    assert.doesNotMatch(v.headline, FORBIDDEN);
  }
});

const BARE_SNEAT = /\bSneat\b(?![.\s]*(?:Co\.|App\b|Work\b|Club\b|ai\b|app\b|apps\b|work\b|club\b|money\b|dev\b|AI\b|Chat\b|ecosystem\b|platform\b|product\b|products\b|module\b|modules\b|MCP\b|skill\b|skills\b))(?!Bot)/;

test('every string field in src/data/*.ts avoids a bare "Sneat" outside the allowed compound forms', () => {
  const namespaces = { capabilitiesNs, appsNs, skillsNs, agentsNs, momentsNs, heroNs, channelsNs, imagesNs };
  const seen = new Set();
  const walk = (value, path) => {
    if (typeof value === 'string') {
      assert.doesNotMatch(value, BARE_SNEAT, path);
      return;
    }
    if (typeof value === 'function') {
      if (value.length > 0) return; // needs args, not a data getter
      let result;
      try { result = value(); } catch { return; }
      walk(result, `${path}()`);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, `${path}[${i}]`));
      return;
    }
    if (value && typeof value === 'object') {
      if (seen.has(value)) return;
      seen.add(value);
      for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`);
    }
  };
  for (const [nsName, ns] of Object.entries(namespaces)) {
    for (const [exportName, value] of Object.entries(ns)) walk(value, `${nsName}.${exportName}`);
  }
});

const IMAGE_PAGES = ['/', '/for-families/', '/for-work/', '/for-developers/'];

test('every image slot has a unique id, a known page, an aspect ratio and an alt', () => {
  assert.ok(IMAGES.length >= 7);
  assert.ok(unique(IMAGES.map((i) => i.id)));
  for (const img of IMAGES) {
    assert.ok(IMAGE_PAGES.includes(img.page), `${img.id} sits on an unknown page: ${img.page}`);
    assert.match(img.aspect, /^\d+\s*\/\s*\d+$/, `${img.id} has no usable aspect ratio`);
    assert.ok(img.alt.trim().length > 20, `${img.id} needs a real alt text`);
    assert.equal(imageById(img.id).id, img.id);
  }
});

test('every prompt reuses the locked spine verbatim, so a generated set reads as one shoot', () => {
  const spineHead = PROMPT_SPINE.split(/\s+/).slice(0, 6).join(' ');
  for (const img of IMAGES) {
    assert.ok(img.prompt.trim().length > 0, `${img.id} has an empty prompt`);
    assert.ok(img.prompt.includes(spineHead), `${img.id} does not open with the prompt spine`);
    assert.ok(img.prompt.includes(PROMPT_SPINE), `${img.id} varies the spine instead of only the subject clause`);
    assert.ok(img.prompt.length > PROMPT_SPINE.length + 20, `${img.id} has no subject clause`);
  }
});

test('the hero is the only real photograph; the two capture slots forbid generated imagery', () => {
  const real = IMAGES.filter((i) => i.real).map((i) => i.id);
  assert.deepEqual(real.sort(), ['home-confirm', 'home-hero']);
  assert.equal(imageById('home-hero').real, '/img/hero-desk.jpg');
  assert.match(imageById('developers-terminal').prompt, /never generate code/);
  assert.match(imageById('home-confirm').prompt, /never draw a user interface/);
});
