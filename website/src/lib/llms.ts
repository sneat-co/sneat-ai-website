import { SITE } from '../config.ts';
import { APPS } from '../data/apps.ts';
import { CAPABILITIES, STATUS_LABEL, capabilitiesForApp } from '../data/capabilities.ts';
import { SKILLS, AGENT_LABEL } from '../data/skills.ts';
import { AGENTS } from '../data/agents.ts';
import { CHANNELS } from '../data/channels.ts';

const U = (p: string) => `${SITE.url}${p}`;

export function buildLlmsIndex(): string {
  return [
    `# Sneat AI`,
    ``,
    `> ${SITE.description}`,
    ``,
    `Sneat AI is the AI layer of the Sneat Co. ecosystem (Sneat App for families, Sneat Work for teams, Sneat Club for clubs, Sneat.money brands, Sneat.dev tools). It acts only through typed actions validated by a runtime; the model never accesses storage. Statuses on this site are honest: live, beta, coming soon, roadmap, vision.`,
    ``,
    `Two ways to use it. Inside an AI you already use: ChatGPT on the web through the hosted MCP server (preview), Claude Desktop and Claude Code through the sneat CLI's local MCP connection (beta), or other coding agents through the sneat skill (beta). Or on its own: @SneatBot on Telegram (live) and Sneat Chat on the web (coming soon).`,
    ``,
    `## Pages`,
    `- [Home](${U('/')}): consumer-first overview`,
    `- [For families](${U('/for-families/')}): relationship graph, bills, assets, lists, calendar`,
    `- [For work](${U('/for-work/')}): standups, retros, specs, data`,
    `- [For developers](${U('/for-developers/')}): agent skills over CLIs`,
    `- [Add Sneat App to ChatGPT](${U('/chatgpt/')}): hosted MCP preview for ChatGPT Business, Enterprise and Edu on the web, with permissions and examples`,
    `- [Skills](${U('/skills/')}): install for Claude Code, Codex, Hermes, Copilot CLI, Cursor, Gemini CLI`,
    ...SKILLS.map((s) => `- [${s.name} skill](${U(`/skills/${s.slug}/`)}): ${s.tagline} Source: ${s.skillSource}`),
    `- [Agents](${U('/agents/')}): named agents with limits`,
    `- [Trust](${U('/trust/')}): typed actions, propose-then-confirm, storage isolation`,
    `- [Tech stack](${U('/about/tech-stack/')}): website, chat preview and tools`,
    `- [Roadmap](${U('/roadmap/')}): every capability with status`,
    `- [Sneat Chat](${U('/chat')}): web chat (mockup)`,
    ``,
    `## Full content`,
    `- [llms-full.txt](${U('/llms-full.txt')})`,
    ``,
    `## Install`,
    '```',
    SITE.cliInstall, SITE.pluginMarketplace, SITE.pluginInstall,
    '```',
  ].join('\n');
}

export function buildLlmsFull(): string {
  const out: string[] = [buildLlmsIndex(), '', '# Channels', ...CHANNELS.map((c) => `- ${c.name} [${STATUS_LABEL[c.status]}]: ${c.blurb}`), ''];
  for (const s of SKILLS) {
    out.push(`## Skill: ${s.name}`, s.blurb, `Status: ${STATUS_LABEL[s.status]}`, `Repository: ${s.repo}`, `Docs: ${s.docs}`, `SKILL.md: ${s.skillSource}`, `Prerequisite: ${s.prerequisite}`);
    for (const i of s.install) out.push(`Install (${AGENT_LABEL[i.agent]}):`, '```', i.snippet, '```');
    out.push('');
  }
  for (const a of AGENTS) out.push(`## Agent: ${a.name}`, a.tagline, `Watches: ${a.watches}`, `Proposes: ${a.proposes}`, `Never on its own: ${a.neverAlone}`, `Status: ${STATUS_LABEL[a.status]}`, '');
  out.push('# Capabilities by app');
  for (const app of APPS) { out.push(`## ${app.name} (${app.url})`, app.blurb); for (const c of capabilitiesForApp(app.id)) out.push(`- ${c.name} [${STATUS_LABEL[c.status]}]: ${c.blurb}${c.source ? ` (source: ${c.source})` : ''}`); out.push(''); }
  out.push(`Total capabilities: ${CAPABILITIES.length}`);
  return out.join('\n');
}
