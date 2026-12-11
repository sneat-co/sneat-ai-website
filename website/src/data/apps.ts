export type AppId = 'sneat-app' | 'sneat-work' | 'sneat-club' | 'sneat-money' | 'sneat-dev' | 'sneat-chat';
export interface App { id: AppId; name: string; url: string; tagline: string; blurb: string; landing?: string }
export const APPS: App[] = [
  { id: 'sneat-app', name: 'Sneat App', url: 'https://sneat.app', tagline: 'Your family, in one private Space.', blurb: 'People, things, money and plans over one relationship graph. The assistant proposes; you confirm.', landing: '/for-families/' },
  { id: 'sneat-work', name: 'Sneat Work', url: 'https://sneat.work', tagline: 'Your team, customers and rituals.', blurb: 'Standups, retros, flow and data with the same graph and the same confirm-first rule.', landing: '/for-work/' },
  { id: 'sneat-club', name: 'Sneat Club', url: 'https://sneat.club', tagline: 'Clubs, teams, seasons, parents.', blurb: 'Rosters and RSVPs that already know which parent belongs to which player.' },
  { id: 'sneat-money', name: 'Sneat.money', url: 'https://sneat.money', tagline: 'Debtus, Splitus, Budgetus.', blurb: 'Who owes whom, how to split it, and what is coming next month.' },
  { id: 'sneat-dev', name: 'Sneat.dev', url: 'https://sneat.dev', tagline: 'The tools and the skills.', blurb: 'WB, SpecScore, DataTug and the sneat CLI, each with an Agent Skills package.', landing: '/for-developers/' },
  { id: 'sneat-chat', name: 'Sneat Chat', url: '/chat', tagline: 'One thread across your Spaces.', blurb: 'The web chat for the whole ecosystem, with confirm cards and scope toggles.' },
];
export const appById = (id: string): App | undefined => APPS.find((a) => a.id === id);
