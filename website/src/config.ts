/** Canonical site constants for sneat.ai. Copy lives in src/data; identity lives here. */
export const SITE = {
  name: 'Sneat AI',
  brand: 'Sneat',
  tld: '.ai',
  domain: 'sneat.ai',
  url: 'https://sneat.ai',
  description:
    'Sneat AI connects the AI agent you already use to your family, your work and your code. It acts only through typed, confirmable actions and never touches your data on its own.',
  companyUrl: 'https://sneat.co',
  chatHref: '/chat/',
  githubSkills: 'https://github.com/sneat-co/sneat-ai',
  cliRepo: 'https://github.com/sneat-co/sneat-cli',
  cliInstall: 'brew install --cask sneat-co/tap/sneat',
  cliDirectInstall: 'curl -fsSL https://sneat.ai/install/get-cli | sh',
  pluginMarketplace: '/plugin marketplace add sneat-co/sneat-ai',
  pluginInstall: '/plugin install sneat@sneat-ai',
  gaId: 'G-P7E1GEVRVG' as string | null,
} as const;
