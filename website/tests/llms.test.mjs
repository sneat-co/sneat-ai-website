import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SKILLS } from '../src/data/skills.ts';
import { AGENTS } from '../src/data/agents.ts';
import { CAPABILITIES, STATUS_LABEL } from '../src/data/capabilities.ts';
const dist = new URL('../dist/', import.meta.url).pathname;
const read = (p) => readFileSync(join(dist, p), 'utf8');

test('llms.txt is a short index with the canonical sections', () => {
  const t = read('llms.txt');
  assert.match(t, /^# Sneat AI/);
  for (const p of ['/for-families/', '/for-work/', '/for-developers/', '/skills/', '/trust/', '/roadmap/', '/llms-full.txt']) assert.ok(t.includes(`https://sneat.ai${p}`), p);
});

test('llms-full.txt names every skill, agent and capability with its status', () => {
  const t = read('llms-full.txt');
  for (const s of SKILLS) assert.ok(t.includes(`## Skill: ${s.name}`) && t.includes(s.skillSource));
  for (const a of AGENTS) assert.ok(t.includes(`## Agent: ${a.name}`) && t.includes(a.neverAlone));
  for (const c of CAPABILITIES) assert.ok(t.includes(`- ${c.name} [${STATUS_LABEL[c.status]}]`), c.id);
});

test('no page uses the forbidden words', () => {
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
  for (const p of walk(dist)) assert.doesNotMatch(readFileSync(p, 'utf8'), /revolutionary|best-in-class|magic/i, p);
});

// [.\s]* (rather than a single optional char) tolerates the whitespace that
// tag-stripping injects between "Sneat" and a ".tld" span rendered by the
// shared @sneat/astro Header/Footer brand markup (e.g. "Sneat<span
// class=tld>.ai</span>" strips to "Sneat .ai") — the rendered page still
// reads as one compliant brand, just split across elements in the DOM.
// "Co\." is placed without a trailing \b: it already ends on a non-word "."
// character, so a following \b (which needs a \w/\W transition) never holds
// when "Co." is itself followed by whitespace or end-of-string — that would
// make "Sneat Co." (an explicitly allowed form) look like a violation.
const BARE_SNEAT = /\bSneat\b(?![.\s]*(?:Co\.|App\b|Work\b|Club\b|ai\b|app\b|apps\b|work\b|club\b|money\b|dev\b|AI\b|Chat\b|ecosystem\b|platform\b|product\b|products\b|module\b|modules\b|MCP\b|skill\b|skills\b))(?!Bot)/;

test('no built page uses a bare "Sneat" outside the allowed compound forms', () => {
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
  for (const p of walk(dist)) {
    const html = readFileSync(p, 'utf8');
    const text = html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&');
    assert.doesNotMatch(text, BARE_SNEAT, p);
  }
});
