export type ChannelId = 'web-chat' | 'telegram' | 'whatsapp' | 'cli' | 'agent-skill' | 'connector' | 'app-ui';
export interface Channel { id: ChannelId; name: string; blurb: string; status: 'live' | 'beta' | 'coming-soon' | 'roadmap' | 'vision' }
export const CHANNELS: Channel[] = [
  { id: 'web-chat', name: 'Sneat Chat on the web', blurb: 'sneat.ai/chat — one thread across your Spaces, with confirm cards for every change.', status: 'coming-soon' },
  { id: 'telegram', name: 'Telegram', blurb: '@SneatBot understands plain messages and turns them into typed actions.', status: 'live' },
  { id: 'whatsapp', name: 'WhatsApp', blurb: 'The same conversational runtime on WhatsApp.', status: 'coming-soon' },
  { id: 'cli', name: 'Terminal', blurb: 'The sneat CLI: `sneat convo say "buy milk"` and authenticated commands.', status: 'beta' },
  { id: 'agent-skill', name: 'Agent skills', blurb: 'Claude Code, Codex, Hermes, Copilot CLI, Cursor and Gemini CLI call the CLI through a thin SKILL.md.', status: 'beta' },
  { id: 'connector', name: 'ChatGPT and Claude', blurb: 'Connect an assistant to selected Sneat App Spaces with the hosted MCP server.', status: 'beta' },
  { id: 'app-ui', name: 'Sneat Co. apps', blurb: 'Sneat App, Sneat Work and Sneat Club show the same data with AI proposals inline.', status: 'live' },
];
