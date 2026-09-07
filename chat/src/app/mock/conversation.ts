import type { ChatUsage } from '../live/chat-api';
// SpaceId is a plain string so a real, server-assigned space id (e.g.
// "fam_7f3k9m2x") fits the same signal as the mock's 'family' | 'private' |
// 'work' literals once the user signs in — see live/chat-api.ts.
export type SpaceId = string;
export type ScopeId = 'contacts' | 'calendar' | 'lists' | 'budget' | 'assets';
export interface TextMessage {
  id: string;
  kind: 'text';
  from: 'you' | 'ai';
  text: string;
  /** Sneat UI deep links returned alongside a real reply, rendered as anchors. */
  links?: string[];
  /** True while a real reply is still in flight for this message's turn. */
  pending?: boolean;
  /** True when a real turn failed; text carries the error message. */
  failed?: boolean;
  /** The provider/model that answered this turn, when the host reports it. */
  provider?: string;
  model?: string;
  /** What the turn cost: timings, tokens, money, and whether a model ran. */
  usage?: ChatUsage;
}
export interface ActionMessage {
  id: string;
  kind: 'action';
  title: string;
  detail: string;
  state: 'proposed' | 'confirmed' | 'cancelled';
}
export interface EventCard {
  id: string;
  kind: 'event';
  data: { title: string; when: string; who: string[] };
}
export interface ListCard {
  id: string;
  kind: 'list';
  data: { name: string; items: { text: string; done: boolean }[] };
}
export interface AssetCard {
  id: string;
  kind: 'asset';
  data: { name: string; model: string; value: string; nextService: string };
}
export interface GraphCard {
  id: string;
  kind: 'graph';
  data: { question: string; people: { name: string; path: string }[] };
}
export type Message = TextMessage | ActionMessage | EventCard | ListCard | AssetCard | GraphCard;

export const SPACES: { id: SpaceId; name: string; icon: string }[] = [
  { id: 'family', name: 'Family', icon: 'pi pi-home' },
  { id: 'private', name: 'Private', icon: 'pi pi-lock' },
  { id: 'work', name: 'Work', icon: 'pi pi-briefcase' },
];
export const CONVERSATIONS: Record<SpaceId, Message[]> = {
  family: [
    {
      id: 'f1',
      kind: 'text',
      from: 'you',
      text: "Who can drive Mia's friends to Saturday's match?",
    },
    {
      id: 'f2',
      kind: 'graph',
      data: {
        question: 'Parents with a car, free Saturday 10:00',
        people: [
          { name: 'Anna', path: "Anna is Leo's mum, and Leo is in Mia's class 3B." },
          { name: 'Tom', path: "Tom is Sofia's dad, and Sofia is on Mia's swim team." },
          { name: 'Priya', path: "Priya is Arjun's mum, and Arjun is in Mia's class 3B." },
        ],
      },
    },
    {
      id: 'f3',
      kind: 'action',
      title: 'Send 3 messages asking for a lift',
      detail:
        'To Anna, Tom and Priya via Telegram. Text: "Could you drive on Saturday at 10? Match at Riverside." Nothing is sent until you confirm.',
      state: 'proposed',
    },
    { id: 'f4', kind: 'text', from: 'you', text: 'Forwarded: Electricity bill March.pdf' },
    {
      id: 'f5',
      kind: 'action',
      title: 'Record electricity bill €100 for March',
      detail:
        'Vendor ESB, due 14 Mar. Matches monthly schedule (expected €120). Split 60/40 with Dana.',
      state: 'proposed',
    },
    {
      id: 'f6',
      kind: 'event',
      data: { title: 'Dentist · Leo', when: 'Tue 9:00', who: ['Leo', 'Anna'] },
    },
    {
      id: 'f7',
      kind: 'list',
      data: {
        name: 'Groceries',
        items: [
          { text: 'Milk', done: false },
          { text: 'Bread', done: true },
          { text: 'Apples', done: false },
        ],
      },
    },
    {
      id: 'f8',
      kind: 'asset',
      data: {
        name: 'Boiler',
        model: 'Vaillant ecoTEC plus 831',
        value: '€1,200 (basis: 2019 purchase, 6y depreciation)',
        nextService: 'Proposed 12 Oct',
      },
    },
  ],
  private: [
    {
      id: 'p1',
      kind: 'text',
      from: 'ai',
      text: 'This Space is only you. Ask anything or forward something.',
    },
  ],
  work: [
    { id: 'w1', kind: 'text', from: 'you', text: 'Draft my standup.' },
    {
      id: 'w2',
      kind: 'action',
      title: 'Post standup to #team',
      detail: 'Done: merged bills-inbox PR, fixed flaky e2e. Today: retro skill. Blockers: none.',
      state: 'proposed',
    },
  ],
};
export const SCOPES: { id: ScopeId; name: string }[] = [
  { id: 'contacts', name: 'Contacts' },
  { id: 'calendar', name: 'Calendar' },
  { id: 'lists', name: 'Lists' },
  { id: 'budget', name: 'Budget' },
  { id: 'assets', name: 'Assets' },
];

// Stand-in for GET sneatai/chat_options, shown in the unauthenticated
// preview mockup so the provider/model picker has something to demo before
// sign-in. Kept in the same shape as the real backend response — see
// live/chat-api.ts ChatOptionsResponse — so swapping in real data on
// sign-in is a drop-in replacement.
export const MOCK_CHAT_OPTIONS = {
  providers: [
    {
      id: 'anthropic',
      title: 'Anthropic',
      models: [
        { id: 'claude-haiku-4-5-20251001', title: 'Claude Haiku 4.5' },
        { id: 'claude-sonnet-4-5-20250929', title: 'Claude Sonnet 4.5' },
      ],
      defaultModel: 'claude-haiku-4-5-20251001',
    },
    {
      id: 'claude-cli',
      title: 'Claude CLI',
      models: [{ id: 'default', title: 'Default' }],
      defaultModel: 'default',
    },
  ],
  defaultProvider: 'anthropic',
};
