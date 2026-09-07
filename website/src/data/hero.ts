export interface HeroCta { href: string; label: string }
export interface HeroVariant { id: 'a' | 'b' | 'c'; headline: string; sub: string; primary: HeroCta; secondary: HeroCta; tertiary: HeroCta }
export const HERO_VARIANTS: HeroVariant[] = [
  { id: 'a', headline: 'Less noise. More life.', sub: 'Sneat AI keeps track of the people, plans and money your family actually runs on — and asks before it changes anything.', primary: { href: 'https://t.me/SneatBot', label: 'Try it on Telegram' }, secondary: { href: '/#journey', label: 'See how it works' }, tertiary: { href: '/for-developers/', label: 'Also for your team and your terminal.' } },
  { id: 'b', headline: 'It knows who Leo\'s mum is.', sub: 'Not another contact list. Sneat AI knows which parent belongs to which child, class and team — so "who can drive on Saturday?" has an answer. It asks before it acts.', primary: { href: 'https://t.me/SneatBot', label: 'Try it on Telegram' }, secondary: { href: '/#journey', label: 'How it knows' }, tertiary: { href: '/for-developers/', label: 'Also for your team and your terminal.' } },
  { id: 'c', headline: 'The assistant that asks first.', sub: 'Sneat AI reads your family\'s plans, people and money, then proposes. Nothing is sent, spent or changed until you tap Confirm.', primary: { href: 'https://t.me/SneatBot', label: 'Try it on Telegram' }, secondary: { href: '/#journey', label: 'What it can do today' }, tertiary: { href: '/for-developers/', label: 'Also for your team and your terminal.' } },
];
export const HERO: HeroVariant = HERO_VARIANTS[0];
