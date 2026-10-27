export type SpaceId = 'family' | 'private' | 'work';
export type ScopeId = 'contacts' | 'calendar' | 'lists' | 'budget' | 'assets';
export interface TextMessage { id: string; kind: 'text'; from: 'you' | 'ai'; text: string }
export interface ActionMessage { id: string; kind: 'action'; title: string; detail: string; state: 'proposed' | 'confirmed' | 'cancelled' }
export interface EventCard { id: string; kind: 'event'; data: { title: string; when: string; who: string[] } }
export interface ListCard { id: string; kind: 'list'; data: { name: string; items: { text: string; done: boolean }[] } }
export interface AssetCard { id: string; kind: 'asset'; data: { name: string; model: string; value: string; nextService: string } }
export interface GraphCard { id: string; kind: 'graph'; data: { question: string; people: { name: string; path: string }[] } }
export interface SignInOption { id: string; label: string; icon: string }
export interface AuthMessage { id: string; kind: 'auth'; from: 'ai'; text: string; options: SignInOption[] }
export type Message = TextMessage | ActionMessage | EventCard | ListCard | AssetCard | GraphCard | AuthMessage;

export const SIGN_IN_OPTIONS: SignInOption[] = [
  { id: 'google', label: 'Google', icon: 'pi pi-google' },
  { id: 'apple', label: 'Apple', icon: 'pi pi-apple' },
  { id: 'microsoft', label: 'Microsoft', icon: 'pi pi-microsoft' },
  { id: 'github', label: 'GitHub', icon: 'pi pi-github' },
  { id: 'telegram', label: 'Telegram', icon: 'pi pi-telegram' },
  { id: 'email', label: 'Email', icon: 'pi pi-envelope' },
];

export const INITIAL_AUTH_MESSAGE: AuthMessage = {
  id: 'auth-msg',
  kind: 'auth',
  from: 'ai',
  text: 'Welcome to Sneat Chat! Please sign in to connect your Spaces and start chatting.',
  options: SIGN_IN_OPTIONS,
};

export const SPACES: { id: SpaceId; name: string; icon: string }[] = [
  { id: 'family', name: 'Family', icon: 'pi pi-home' }, { id: 'private', name: 'Private', icon: 'pi pi-lock' }, { id: 'work', name: 'Work', icon: 'pi pi-briefcase' },
];
export const CONVERSATIONS: Record<SpaceId, Message[]> = {
  family: [
    { id: 'f1', kind: 'text', from: 'you', text: 'Who can drive Mia\'s friends to Saturday\'s match?' },
    { id: 'f2', kind: 'graph', data: { question: 'Parents with a car, free Saturday 10:00', people: [ { name: 'Anna', path: 'Mia → Leo (Class 3B) → Anna, Leo\'s mum' }, { name: 'Tom', path: 'Mia → Sofia (swim team) → Tom, Sofia\'s dad' }, { name: 'Priya', path: 'Mia → Arjun (Class 3B) → Priya, Arjun\'s mum' } ] } },
    { id: 'f3', kind: 'action', title: 'Send 3 messages asking for a lift', detail: 'To Anna, Tom and Priya via Telegram. Text: "Could you drive on Saturday at 10? Match at Riverside." Nothing is sent until you confirm.', state: 'proposed' },
    { id: 'f4', kind: 'text', from: 'you', text: 'Forwarded: Electricity bill March.pdf' },
    { id: 'f5', kind: 'action', title: 'Record electricity bill €100 for March', detail: 'Vendor ESB, due 14 Mar. Matches monthly schedule (expected €120). Split 60/40 with Dana.', state: 'proposed' },
    { id: 'f6', kind: 'event', data: { title: 'Dentist · Leo', when: 'Tue 9:00', who: ['Leo', 'Anna'] } },
    { id: 'f7', kind: 'list', data: { name: 'Groceries', items: [ { text: 'Milk', done: false }, { text: 'Bread', done: true }, { text: 'Apples', done: false } ] } },
    { id: 'f8', kind: 'asset', data: { name: 'Boiler', model: 'Vaillant ecoTEC plus 831', value: '€1,200 (basis: 2019 purchase, 6y depreciation)', nextService: 'Proposed 12 Oct' } },
  ],
  private: [ { id: 'p1', kind: 'text', from: 'ai', text: 'This Space is only you. Ask anything or forward something.' } ],
  work: [
    { id: 'w1', kind: 'text', from: 'you', text: 'Draft my standup.' },
    { id: 'w2', kind: 'action', title: 'Post standup to #team', detail: 'Done: merged bills-inbox PR, fixed flaky e2e. Today: retro skill. Blockers: none.', state: 'proposed' },
  ],
};
export const SCOPES: { id: ScopeId; name: string }[] = [
  { id: 'contacts', name: 'Contacts' }, { id: 'calendar', name: 'Calendar' }, { id: 'lists', name: 'Lists' }, { id: 'budget', name: 'Budget' }, { id: 'assets', name: 'Assets' },
];
export const MODELS = ['Claude (default)', 'Claude · your key', 'Other provider · your key'];
