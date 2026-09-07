import type { ChannelId } from './channels.ts';
import type { AppId } from './apps.ts';

export const STATUSES = ['live', 'beta', 'coming-soon', 'roadmap', 'vision'] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABEL: Record<Status, string> = {
  live: 'Live', beta: 'Beta', 'coming-soon': 'Coming soon', roadmap: 'Roadmap', vision: 'Vision',
};

export interface Capability {
  id: string;
  app: AppId;
  name: string;
  /** One or two plain sentences. What it does and what it will not do alone. */
  blurb: string;
  status: Status;
  channels: ChannelId[];
  /** Backstage idea or repo that specifies it, for readers who want the source. */
  source?: string;
}

export const CAPABILITIES: Capability[] = [
  // Sneat.app — the relationship graph
  { id: 'graph-relationship-queries', app: 'sneat-app', name: 'Ask the relationship graph', blurb: 'Ask "who can drive Mia\'s friends to Saturday\'s match?" and get people, not rows: the graph knows which parent belongs to which child, class and team. Answers cite the relationship path.', status: 'roadmap', channels: ['web-chat', 'agent-skill', 'telegram'], source: 'backstage/spec/ideas/contactius.md' },
  { id: 'graph-shared-by-extensions', app: 'sneat-app', name: 'One graph, every module', blurb: 'Contacts, calendar, lists, events, money, school and club modules read and enrich the same graph. Nothing is re-entered.', status: 'live', channels: ['app-ui'] },
  { id: 'graph-dedup-enrich', app: 'sneat-app', name: 'Merge and enrich, with your say', blurb: 'The assistant proposes duplicate merges, household and organisation inference and business-card capture. You confirm each one; owner-entered truth is never overwritten.', status: 'roadmap', channels: ['web-chat', 'agent-skill'], source: 'backstage/spec/ideas/contactius.md' },
  { id: 'convo-typed-actions', app: 'sneat-app', name: 'Plain language to typed actions', blurb: 'Say "buy milk", "meet Sarah tomorrow at 15:00" or "add Jane +353… to contacts". The runtime turns it into validated actions on contacts, calendar and lists.', status: 'live', channels: ['telegram', 'cli', 'agent-skill'], source: 'backstage ADR 0006' },
  { id: 'bills-inbox', app: 'sneat-app', name: 'Bills that file themselves', blurb: 'Forward a bill to your household inbox. The assistant reads vendor, date and amount, matches it to your schedule and split, and shows "expected €120, actual €100" before you type a number.', status: 'roadmap', channels: ['web-chat', 'app-ui'], source: 'backstage/spec/ideas/financial-life-agents.md' },
  { id: 'money-questions', app: 'sneat-app', name: 'Ask your money a question', blurb: '"Why are the kids\' costs higher next month?" is answered from your own records with the line items behind it, not a guess.', status: 'roadmap', channels: ['web-chat', 'agent-skill'], source: 'backstage/spec/ideas/financial-life-agents.md' },
  { id: 'surprise-brief', app: 'sneat-app', name: '30/60/90-day money brief', blurb: 'A short list of what is due, what changed and what looks unusual. Read-only; it proposes, you decide.', status: 'roadmap', channels: ['web-chat', 'telegram', 'whatsapp'], source: 'backstage/spec/ideas/financial-life-agents.md' },
  { id: 'asset-photo-identify', app: 'sneat-app', name: 'Point your camera at anything you own', blurb: 'A photo of a boiler or a bike proposes make, model, an estimated value with its basis, and a maintenance schedule. Every field is a proposal until you accept it.', status: 'roadmap', channels: ['web-chat', 'app-ui'], source: 'backstage/spec/ideas/assetus-ai.md' },
  { id: 'asset-grounded-qa', app: 'sneat-app', name: 'Grounded answers about your things', blurb: '"When does the dishwasher warranty end?" is answered from the asset\'s own documents and cited to them.', status: 'roadmap', channels: ['web-chat', 'agent-skill'], source: 'backstage/spec/ideas/assetus-ai.md' },
  { id: 'lists-by-voice', app: 'sneat-app', name: 'Lists from a sentence', blurb: 'Bare "milk" in the groceries context adds milk. "Bought milk" ticks it. Same rule in the bot, the app and your agent.', status: 'live', channels: ['telegram', 'cli', 'agent-skill', 'app-ui'] },
  { id: 'calendar-from-sentence', app: 'sneat-app', name: 'Calendar from a sentence', blurb: '"Dentist for Leo next Tuesday at 9" becomes a happening on the family calendar with Leo attached from the graph.', status: 'live', channels: ['telegram', 'cli', 'agent-skill'] },
  { id: 'school-club-projection', app: 'sneat-app', name: 'School and club events land on the family calendar', blurb: 'A child\'s class or team schedule projects onto the family calendar with no setup. Built once for every kind of Space that schedules other people\'s people.', status: 'coming-soon', channels: ['app-ui'], source: 'backstage/ECOSYSTEM-FUNNEL.md' },
  { id: 'private-storage', app: 'sneat-app', name: 'Private storage you control', blurb: 'Keep your Space\'s records in an OpenVaultDB store you own. Sneat AI reads through the same facades; it does not get a copy.', status: 'coming-soon', channels: ['app-ui'], source: 'backstage/spec/ideas/openvaultdb.md' },

  // Sneat.work
  { id: 'standup-from-agent', app: 'sneat-work', name: '"Write my standup" from inside your coding agent', blurb: 'Your agent drafts done, today and blockers from the commits and tasks it already holds, shows it for a one-tap confirm, and posts it through the same action the web board uses.', status: 'coming-soon', channels: ['agent-skill', 'cli'], source: 'backstage/spec/ideas/standup-ai-skill.md' },
  { id: 'retro-from-agent', app: 'sneat-work', name: 'Retro cards without leaving the terminal', blurb: '"That flaky deploy wasted an hour" lands on the team retro board as a card with your vote. Vote budgets are enforced by the action, not the prompt.', status: 'coming-soon', channels: ['agent-skill', 'telegram'], source: 'backstage/spec/ideas/retro-ai-skill.md' },
  { id: 'mood-pulse', app: 'sneat-work', name: 'A mood pulse in every ritual', blurb: 'An optional one-tap mood step defined once and rendered the same on the web board, in the bot and in your agent.', status: 'roadmap', channels: ['agent-skill', 'telegram', 'app-ui'], source: 'backstage/spec/ideas/moodometer-ritual-step.md' },
  { id: 'work-flow-specs', app: 'sneat-work', name: 'From idea to delivery with specs your agent can execute', blurb: 'Flow keeps ideas, features and tasks as SpecScore artifacts that a coding agent reads without ambiguity.', status: 'beta', channels: ['app-ui', 'agent-skill'] },
  { id: 'work-data-questions', app: 'sneat-work', name: 'Ask your team\'s data', blurb: 'DataTug turns a question into a query your agent can show you before it runs. The MCP query builder is planned, not built.', status: 'roadmap', channels: ['agent-skill'], source: 'backstage/spec/ideas/datatug.md' },
  { id: 'customer-graph', app: 'sneat-work', name: 'Customers on the same graph', blurb: 'The people you work with are the same graph as the people you live with, in a separate Space you control.', status: 'live', channels: ['app-ui'] },

  // Sneat.club
  { id: 'club-roster-questions', app: 'sneat-club', name: 'Roster and availability in plain words', blurb: '"Who from U12 has not confirmed for Saturday?" reads the team, the RSVPs and the parents behind each player.', status: 'vision', channels: ['web-chat', 'telegram', 'whatsapp'] },
  { id: 'club-live-score', app: 'sneat-club', name: 'A live scoreboard nobody has to log in to', blurb: 'GameBoard.live lets a volunteer score a game; following it builds a team profile the first time it is used.', status: 'live', channels: ['app-ui'] },

  // Sneat.money brands
  { id: 'debtus-nudge', app: 'sneat-money', name: 'Debtus settles up with a sentence', blurb: '"Dana paid me back 40" records the settlement and proposes the next reminder.', status: 'roadmap', channels: ['telegram', 'web-chat'] },
  { id: 'splitus-from-receipt', app: 'sneat-money', name: 'Splitus from a receipt photo', blurb: 'A receipt photo becomes a proposed split across the people who were there, taken from the event\'s guest list.', status: 'roadmap', channels: ['web-chat', 'app-ui'] },
  { id: 'budgetus-forward', app: 'sneat-money', name: 'Budgetus sees what is coming', blurb: 'A forward balance built from schedules you already keep, with the assistant flagging what changed.', status: 'coming-soon', channels: ['app-ui'] },

  // Developer tools (skills)
  { id: 'skill-sneat', app: 'sneat-dev', name: 'The sneat skill', blurb: 'Operate contacts, lists, calendar and Spaces from Claude Code or any Agent Skills client through the sneat CLI. Destructive actions ask first.', status: 'beta', channels: ['agent-skill', 'cli'], source: 'github.com/sneat-co/sneat-ai' },
  { id: 'skill-wb', app: 'sneat-dev', name: 'WB skills', blurb: 'Fifteen skills for worktrees, merges, dependency campaigns, hooks and fleet operations across many repositories.', status: 'live', channels: ['agent-skill', 'cli'], source: 'github.com/sneat-dev/wb' },
  { id: 'skill-specscore', app: 'sneat-dev', name: 'SpecStudio skills', blurb: 'Sixteen skills to ideate, specify, plan, implement and verify against SpecScore artifacts.', status: 'live', channels: ['agent-skill', 'cli'], source: 'github.com/specscore/specstudio-skills' },
  { id: 'skill-datatug', app: 'sneat-dev', name: 'DataTug skill', blurb: 'Teach your agent to drive the DataTug CLI over schemas, saved queries and dashboards.', status: 'beta', channels: ['agent-skill', 'cli'], source: 'github.com/datatug/datatug' },
  { id: 'mcp-server', app: 'sneat-dev', name: 'Sneat MCP server', blurb: 'The typed-action registry exposed as MCP tools behind the same permission engine. Tool annotations describe; the runtime enforces.', status: 'roadmap', channels: ['connector'] },

  // Sneat Chat
  { id: 'chat-confirm-cards', app: 'sneat-chat', name: 'Confirm cards for every change', blurb: 'Every proposed change is a card with Confirm, Edit and Cancel. Nothing writes until you tap.', status: 'coming-soon', channels: ['web-chat'] },
  { id: 'chat-scope-toggles', app: 'sneat-chat', name: 'You choose what the model can see', blurb: 'Scope toggles per module and per Space. The model gets action definitions and the slice you allow, never the datastore.', status: 'coming-soon', channels: ['web-chat'] },
  { id: 'chat-byok', app: 'sneat-chat', name: 'Bring your own model', blurb: 'Claude by default. Use your own key or a different provider; the action contract does not change.', status: 'roadmap', channels: ['web-chat'] },
];

export const capabilityById = (id: string): Capability | undefined => CAPABILITIES.find((c) => c.id === id);
export const capabilitiesForApp = (app: AppId): Capability[] => CAPABILITIES.filter((c) => c.app === app);
