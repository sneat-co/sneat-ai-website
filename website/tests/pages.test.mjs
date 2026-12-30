import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { MOMENTS } from '../src/data/moments.ts';
import { SKILLS } from '../src/data/skills.ts';
import { CAPABILITIES, STATUS_LABEL } from '../src/data/capabilities.ts';
import { AGENTS } from '../src/data/agents.ts';
import { IMAGES, PROMPT_SPINE } from '../src/data/images.ts';
const dist = new URL('../dist/', import.meta.url);
const read = (p) => readFileSync(new URL(p, dist), 'utf8');

const HOME_SECTIONS = ['hero', 'benefits', 'graph', 'confirm', 'use-cases', 'trust', 'ecosystem', 'cta'];

/** Tag-stripped, entity-decoded page text — what a reader actually sees. */
function pageText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&[a-z]+;|&#\d+;/g, ' ')
    .replace(/\s+/g, ' ');
}

test('home renders the eight sections in the specified order and the hero primary CTA goes to Telegram', () => {
  const html = read('index.html');
  const positions = HOME_SECTIONS.map((id) => html.indexOf(`id="${id}"`));
  for (const [i, pos] of positions.entries()) assert.ok(pos >= 0, `section ${HOME_SECTIONS[i]} missing`);
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  const heroHtml = html.slice(html.indexOf('id="hero"'), html.indexOf('id="benefits"'));
  assert.match(heroHtml, /href="https:\/\/t\.me\/SneatBot"[^>]*>Try it on Telegram/);
  assert.doesNotMatch(html, /revolutionary|best-in-class|magic/i);
});

test('home keeps one dark band and at most two card grids', () => {
  const html = read('index.html');
  assert.equal((html.match(/dark-band/g) || []).length, 1, 'the home page must carry exactly one dark band');
  assert.ok((html.match(/class="cards/g) || []).length <= 2, 'the home page may use at most two card grids');
});

test('home copy carries no system vocabulary and no headline runs past 40 characters', () => {
  // TODO(Task 5): extend this to /for-families/ and /for-work/ once their copy
  // has been rewritten — the AC covers all three consumer pages.
  const html = read('index.html');
  const text = pageText(html);
  for (const word of ['typed action', 'registry', 'facade', 'runtime', 'scope']) {
    assert.ok(!text.toLowerCase().includes(word), `home leaks the system word "${word}"`);
  }
  assert.doesNotMatch(text, /\bSpace\b/, 'home says "Space" instead of "your family\'s private area"');
  const headings = [...html.matchAll(/<(h1|h2)[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => pageText(m[2]).trim());
  assert.ok(headings.length >= 5, 'expected the home page to carry headings');
  for (const h of headings) assert.ok(h.length < 40, `headline is ${h.length} characters: "${h}"`);
});

test('the home confirm section shows the real captured confirm card', () => {
  const html = read('index.html');
  const confirm = html.slice(html.indexOf('id="confirm"'), html.indexOf('id="use-cases"'));
  assert.match(confirm, /src="\/img\/screens\/confirm-card\.png"/, 'the confirm section shows no real screenshot');
  assert.match(confirm, /Nothing is sent, spent or changed until you tap Confirm\./);
  assert.doesNotMatch(confirm, /plain-example/, 'the confirm section still draws a hand-built frame');
  assert.ok(statSync(new URL('img/screens/confirm-card.png', dist)).size > 0, 'the capture was not copied into dist');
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

test('consumer pages never show the "Source:" attribution — only /roadmap/ and /for-developers/ do', () => {
  for (const p of ['for-families', 'for-work', 'index']) {
    const html = read(`${p === 'index' ? 'index' : p + '/index'}.html`);
    assert.doesNotMatch(html, /Source:/, `${p} leaks the Source: attribution`);
  }
  const dev = read('for-developers/index.html');
  assert.match(dev, /Source:/, 'for-developers should show Source: (showSource=true)');
  const road = read('roadmap/index.html');
  assert.match(road, /Source:/, 'roadmap should show Source: (showSource=true)');
});

function builtCss() {
  const astroDir = join(distPath, '_astro');
  const cssFiles = statSync(astroDir).isDirectory() ? walk(astroDir, '.css') : [];
  return cssFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
}

test('.eyebrow is never rendered in monospace/uppercase in the built CSS', () => {
  const css = builtCss();
  const rules = [...css.matchAll(/\.eyebrow\{([^}]*)\}/g)].map((m) => m[1]);
  assert.ok(rules.length > 0, 'no .eyebrow rule found in built CSS');
  for (const rule of rules) {
    assert.doesNotMatch(rule, /JetBrains/i, `.eyebrow rule is monospace: ${rule}`);
    assert.doesNotMatch(rule, /monospace/i, `.eyebrow rule is monospace: ${rule}`);
    assert.doesNotMatch(rule, /uppercase/i, `.eyebrow rule is uppercase: ${rule}`);
  }
});

test('built CSS is warmed to the new palette and drops the old indigo accents', () => {
  const css = builtCss();
  assert.match(css, /#fffdf9/i, 'built CSS should contain the warm background #FFFDF9');
  assert.doesNotMatch(css, /#6366f1/i, 'built CSS should not contain the old indigo #6366f1');
});

test('the home hero serves the photograph through a <picture> with both formats and both widths', () => {
  const html = read('index.html');
  const heroHtml = html.slice(html.indexOf('id="hero"'), html.indexOf('id="benefits"'));
  const picture = heroHtml.slice(heroHtml.indexOf('<picture'), heroHtml.indexOf('</picture>'));
  assert.ok(picture.length > 0, 'the hero has no <picture> element');
  assert.match(picture, /type="image\/webp"/, 'the hero <picture> offers no webp source');
  for (const f of ['/img/hero-desk.jpg', '/img/hero-desk.webp', '/img/hero-desk@800.jpg', '/img/hero-desk@800.webp']) {
    assert.ok(picture.includes(f), `the hero <picture> never references ${f}`);
  }
  // The box must be reserved before the photo lands, and it must be the LCP.
  assert.match(picture, /width="1600"/);
  assert.match(picture, /height="1067"/);
  assert.match(picture, /loading="eager"/);
  assert.match(picture, /fetchpriority="high"/);
  const alt = IMAGES.find((i) => i.id === 'home-hero').alt;
  assert.ok(picture.includes(alt.slice(0, 40)), 'the hero image does not carry the slot alt text');
  // The photograph replaced the hand-built chat frame.
  assert.doesNotMatch(heroHtml, /plain-example/, 'the hero still renders a drawn example frame');
});

test('the home page carries the hand-drawn relationship graph with an accessible title and description', () => {
  const html = read('index.html');
  const graph = html.slice(html.indexOf('id="graph"'), html.indexOf('id="confirm"'));
  assert.ok(
    graph.includes('<title id="rgraph-title">Mia\'s relationship graph, drawn by hand</title>'),
    'the graph SVG has no accessible <title>',
  );
  assert.ok(graph.includes('<desc id="rgraph-desc"'), 'the graph SVG has no <desc>');
  assert.ok(graph.includes('aria-labelledby="rgraph-title rgraph-desc"'));
  assert.ok(graph.includes('role="img"'));
  for (const name of ['Class 3B', 'Swim team', 'Leo', 'Sofia', 'Anna', 'Tom', 'Sat match', 'Mia']) {
    assert.ok(graph.includes(`>${name}</text>`), `the graph has no node labelled ${name}`);
  }
  for (const label of ['mum of', 'dad of', 'class 3B', 'swim team', 'needs a lift']) {
    assert.ok(graph.includes(`>${label}</text>`), `the graph has no edge labelled "${label}"`);
  }
  // Hand-drawn, not plotted: the shapes are paths, and there are no <line>s left.
  assert.doesNotMatch(graph, /<line /, 'the graph still uses straight <line> elements');
  assert.ok((graph.match(/<path /g) || []).length > 30, 'the graph has too few strokes to be double-drawn');
});

test('no image prompt or placeholder reaches a built page', () => {
  const htmlFiles = walk(distPath, '.html');
  assert.ok(htmlFiles.length > 5, 'found too few built pages to check');
  for (const f of htmlFiles) {
    const html = readFileSync(f, 'utf8');
    assert.doesNotMatch(html, /image (placeholder|prompt)/i, `${f} shows an image placeholder`);
    assert.ok(!html.includes(PROMPT_SPINE), `${f} shows an image-generation prompt`);
  }
});

test('the home page closes on the kitchen illustration, with alt text and both formats built', () => {
  const home = read('index.html');
  const cta = home.slice(home.indexOf('id="cta"'));
  assert.match(cta, /<img[^>]+src="\/img\/cta-kitchen\.jpg"/);
  assert.match(cta, /<img[^>]+alt="[^"]{20,}"/);
  for (const f of ['cta-kitchen.jpg', 'cta-kitchen.webp', 'cta-kitchen@800.jpg', 'cta-kitchen@800.webp']) {
    const size = statSync(new URL(`img/${f}`, dist)).size;
    assert.ok(size > 0 && size < 350 * 1024, `${f} is empty or over 350 KB`);
  }
});

test('v2 landing page renders the reference-mock content and leaves the home page untouched', () => {
  const html = read('v2/index.html');
  assert.match(html, /Less noise\./);
  assert.match(html, /Knows your world/);
  assert.match(html, /PART OF SOMETHING BIGGER/);
  assert.match(html, /Calendarius/);
  const v2Markup = html.slice(html.indexOf('class="v2"'), html.lastIndexOf('</body>')).replace(/<script[\s\S]*?<\/script>/g, ' ');
  assert.doesNotMatch(v2Markup, /data-reveal/);
  const home = read('index.html');
  assert.match(home, /id="hero"/);
});

test('ChatGPT setup is reachable and includes connection and revocation details', () => {
  const home = read('index.html');
  const roadmap = read('roadmap/index.html');
  const entry = roadmap.indexOf('Sneat MCP server</h3>');
  assert.ok(entry >= 0);
  assert.match(home.slice(home.indexOf('id="hero"'), home.indexOf('id="benefits"')), /href="\/chatgpt\/"/);
  assert.match(roadmap.slice(entry, roadmap.indexOf('</div>', entry)), /href="\/chatgpt\/"/);
  const guide = read('chatgpt/index.html');
  for (const url of ['https://mcp.sneat.app/mcp', 'https://chatgpt.com/plugins', 'https://auth.sneat.co/mcp/connections']) {
    assert.ok(guide.includes(url), url);
  }
  assert.match(pageText(guide), /Business, Enterprise and Edu on the web/);
  assert.match(pageText(guide), /Add custom MCP server.*OAuth.*Read only.*Allow access/);
});

test('ChatGPT setup describes per-Space permissions and how to enable Contacts on an existing connection', () => {
  const guide = read('chatgpt/index.html');
  const text = pageText(guide);
  assert.match(text, /sign in with the account you use in Sneat App.*sign-in provider or your verified email address and password/);
  assert.match(text, /General access covers lists, calendar and assets, including notes/);
  assert.match(text, /preselect Read & write for your Family or Personal Space/);
  assert.match(text, /Check the Default Space for requests that don’t name a Space/);
  assert.match(text, /Contacts starts at No access in each Space/);
  assert.match(text, /Read names to share contact names or Read & edit to also allow updates to first names, last names and nicknames/);
  assert.match(text, /Disconnect the old connection under Connected assistants\s*\. Reconnect Sneat App from ChatGPT Plugins and choose Read names or Read & edit for Contacts in your Family Space/);
  assert.match(text, /open the custom connection in ChatGPT Plugins and select Refresh\s*\. Then start a new chat.*“Show my Family contacts”/);
  assert.match(guide, /href="https:\/\/developers\.openai\.com\/plugins\/deploy\/connect-chatgpt#refresh-metadata"/);
});

test('ChatGPT step one renders exact copyable values in the instructions', () => {
  const guide = read('chatgpt/index.html');
  const step = guide.match(/<h2[^>]*>Create a plugin<\/h2>([\s\S]*?)<\/li>/)?.[1];
  assert.ok(step, 'step one is missing');
  const instructions = step.match(/<p\b[^>]*>([\s\S]*?)<\/p>/)?.[1];
  assert.ok(instructions, 'the setup instructions are missing');
  assert.match(pageText(instructions), /Name it Sneat App\s*\. Under Connection\s*, paste the server URL https:\/\/mcp\.sneat\.app\/mcp and choose OAuth\s*\./);

  const links = [...instructions.matchAll(/<a\b([^>]*)>([^<]+)<\/a>/g)];
  assert.equal(links.length, 1);
  const [, linkAttributes, linkText] = links[0];
  assert.equal(linkText, 'ChatGPT Plugins');
  assert.match(linkAttributes, /href="https:\/\/chatgpt\.com\/plugins"/);
  assert.match(linkAttributes, /target="_blank"/);
  assert.match(linkAttributes, /rel="noopener noreferrer"/);
  assert.doesNotMatch(guide, /href="https:\/\/mcp\.sneat\.app\/mcp"/);

  const inlineCopies = [...instructions.matchAll(/<code\b([^>]*)>([^<]+)<\/code>\s*<button\b([^>]*)>([\s\S]*?)<\/button>/g)];
  const expected = [
    ['mcp-plugin-name', 'Sneat App', 'Copy plugin name'],
    ['mcp-server-url', 'https://mcp.sneat.app/mcp', 'Copy server URL'],
  ];
  assert.equal(inlineCopies.length, expected.length);
  for (const [index, [id, value, label]] of expected.entries()) {
    const [, codeAttributes, codeValue, buttonAttributes, icon] = inlineCopies[index];
    assert.ok(codeAttributes.includes(`id="${id}"`));
    assert.equal(codeValue, value);
    assert.ok(buttonAttributes.includes(`data-copy-target="${id}"`));
    assert.ok(buttonAttributes.includes(`aria-label="${label}"`));
    assert.match(icon, /<svg\b[^>]*aria-hidden="true"/);
  }
  assert.match(step, /role="status"/);
});
