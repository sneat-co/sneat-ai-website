import test from 'node:test';
import assert from 'node:assert/strict';
import { CAPABILITIES, STATUSES, STATUS_LABEL, capabilityById } from '../src/data/capabilities.ts';
import { APPS, appById } from '../src/data/apps.ts';
import { SKILLS } from '../src/data/skills.ts';
import { AGENTS } from '../src/data/agents.ts';
import { MOMENTS } from '../src/data/moments.ts';
import { HERO_VARIANTS, HERO } from '../src/data/hero.ts';
import { CHANNELS } from '../src/data/channels.ts';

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

test('hero variant A is the default and every variant has three CTAs', () => {
  assert.equal(HERO.id, 'a');
  for (const v of HERO_VARIANTS) {
    assert.equal(v.primary.href, '/chat');
    assert.ok(v.secondary.href && v.tertiary.href);
    assert.doesNotMatch(v.headline, FORBIDDEN);
  }
});
