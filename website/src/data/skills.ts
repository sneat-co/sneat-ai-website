import type { Status } from './capabilities.ts';

export type AgentClient = 'claude-code' | 'codex' | 'hermes' | 'copilot-cli' | 'cursor' | 'gemini-cli';
export const AGENT_LABEL: Record<AgentClient, string> = {
  'claude-code': 'Claude Code', codex: 'Codex', hermes: 'Hermes', 'copilot-cli': 'Copilot CLI', cursor: 'Cursor', 'gemini-cli': 'Gemini CLI',
};
export interface InstallSnippet { agent: AgentClient; snippet: string }
export interface Exchange { from: 'you' | 'agent'; text: string; action?: string }
export interface Skill {
  slug: 'sneat' | 'wb' | 'specscore' | 'datatug';
  name: string;
  tagline: string;
  blurb: string;
  status: Status;
  repo: string;
  docs: string;
  skillSource: string;
  prerequisite: string;
  install: InstallSnippet[];
  capabilities: string[];
  example: Exchange[];
}

const codexInstall = (repo: string, path: string) => `# Codex and other Agent Skills clients\n# Install from source: ${repo}, path ${path}`;

export const SKILLS: Skill[] = [
  {
    slug: 'sneat', name: 'sneat', tagline: 'Your contacts, lists, calendar and Spaces, from any agent.',
    blurb: 'A thin skill over the sneat CLI. It carries no business logic: every request becomes a typed action executed by the same application facades the apps use. Deleting anything asks first.',
    status: 'beta', repo: 'https://github.com/sneat-co/sneat-ai', docs: 'https://github.com/sneat-co/sneat-ai#readme',
    skillSource: 'https://github.com/sneat-co/sneat-ai/blob/main/skills/sneat/SKILL.md',
    prerequisite: 'brew install --cask sneat-co/tap/sneat',
    install: [
      { agent: 'claude-code', snippet: '/plugin marketplace add sneat-co/sneat-ai\n/plugin install sneat@sneat-ai' },
      { agent: 'codex', snippet: codexInstall('sneat-co/sneat-ai', 'skills/sneat') },
      { agent: 'hermes', snippet: codexInstall('sneat-co/sneat-ai', 'skills/sneat') },
      { agent: 'copilot-cli', snippet: codexInstall('sneat-co/sneat-ai', 'skills/sneat') },
    ],
    capabilities: ['skill-sneat', 'convo-typed-actions', 'lists-by-voice', 'calendar-from-sentence'],
    example: [
      { from: 'you', text: 'Add Jane Doe, +353 87 123 4567, to my family contacts and put "call Jane" on Thursday at 10.' },
      { from: 'agent', text: 'Two actions ready. contacts.add Jane Doe (+353871234567) in Space family; calendar.add "Call Jane" Thu 10:00. Run both?', action: 'sneat convo say "…" --json' },
      { from: 'you', text: 'Yes.' },
      { from: 'agent', text: 'Done. Jane is in your family Space; the call is on Thursday.' },
    ],
  },
  {
    slug: 'wb', name: 'WB', tagline: 'Worktrees, merges and fleet operations your agent can run safely.',
    blurb: 'Fifteen compact skills over the wb CLI: isolated worktrees per task, verified merges with remote receipts, dependency campaigns with the fewest CI runs, hooks and fleet sync.',
    status: 'live', repo: 'https://github.com/sneat-dev/wb', docs: 'https://sneat.dev/workbench/',
    skillSource: 'https://github.com/sneat-dev/wb/tree/main/ai/skills',
    prerequisite: 'brew install --cask sneat-dev/tap/wb',
    install: [
      { agent: 'claude-code', snippet: '/plugin marketplace add sneat-co/sneat-ai\n/plugin install wb@sneat-ai' },
      { agent: 'codex', snippet: codexInstall('sneat-dev/wb', 'ai/skills') },
      { agent: 'hermes', snippet: codexInstall('sneat-dev/wb', 'ai/skills') },
      { agent: 'cursor', snippet: codexInstall('sneat-dev/wb', 'ai/skills') },
    ],
    capabilities: ['skill-wb'],
    example: [
      { from: 'you', text: 'Land the three finished branches on main with one CI run.' },
      { from: 'agent', text: 'Using wb-merge: batching feat/a, feat/b, fix/c onto one integration branch, validating once, pushing once, then proving the remote SHA.', action: 'wb merge …' },
    ],
  },
  {
    slug: 'specscore', name: 'SpecScore', tagline: 'Specs your agent can read, plan and verify against.',
    blurb: 'SpecStudio ships sixteen skills to ideate, specify, plan, implement and verify with SpecScore artifacts, so a coding agent works from acceptance criteria instead of chat history.',
    status: 'live', repo: 'https://github.com/specscore/specstudio-skills', docs: 'https://specscore.org',
    skillSource: 'https://github.com/specscore/specstudio-skills/tree/main/skills',
    prerequisite: 'brew install --cask specscore/tap/specscore',
    install: [
      { agent: 'claude-code', snippet: '/plugin marketplace add specscore/specstudio-skills\n/plugin install specstudio@specscore' },
      { agent: 'codex', snippet: codexInstall('specscore/specstudio-skills', 'skills') },
      { agent: 'gemini-cli', snippet: codexInstall('specscore/specstudio-skills', 'skills') },
    ],
    capabilities: ['skill-specscore', 'work-flow-specs'],
    example: [
      { from: 'you', text: '/specify the bills inbox idea.' },
      { from: 'agent', text: 'Drafting spec/features/bills-inbox/README.md with Given/When/Then acceptance criteria; lint is clean. Approve before I plan?', action: 'specscore spec lint' },
    ],
  },
  {
    slug: 'datatug', name: 'DataTug', tagline: 'Let your agent explore data with a CLI you can audit.',
    blurb: 'A skill that teaches Claude Code, Codex, Gemini, Copilot and Cursor to drive the DataTug CLI over schemas, saved queries and dashboards. The MCP query builder is planned, not built.',
    status: 'beta', repo: 'https://github.com/datatug/datatug', docs: 'https://datatug.io',
    skillSource: 'https://github.com/datatug/datatug/tree/main/ai-plugin/skills',
    prerequisite: 'brew install --cask datatug/tap/datatug',
    install: [
      { agent: 'claude-code', snippet: '/plugin marketplace add datatug/datatug\n/plugin install datatug@datatug' },
      { agent: 'codex', snippet: codexInstall('datatug/datatug', 'ai-plugin/skills') },
    ],
    capabilities: ['skill-datatug', 'work-data-questions'],
    example: [
      { from: 'you', text: 'Which tables reference customers?' },
      { from: 'agent', text: 'From the DataTug knowledge base: orders, invoices, tickets. Want the saved query "customers-by-region" run?', action: 'datatug …' },
    ],
  },
];
export const skillBySlug = (slug: string): Skill | undefined => SKILLS.find((s) => s.slug === slug);
