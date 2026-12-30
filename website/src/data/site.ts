import type { SiteMeta, SiteChrome } from '@sneat/astro/config';
import { SITE } from '../config.ts';

export function getSite(): SiteMeta {
  return {
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    companyUrl: SITE.companyUrl,
    gaMeasurementId: SITE.gaId,
    favicon: '/favicon.svg',
    themeColor: '#ffffff',
    ogImageDefault: '/og/default.png',
    appRoutes: ['/chat'],
  };
}

export function getChrome(): SiteChrome {
  return {
    brand: SITE.brand,
    tld: SITE.tld,
    brandHtml: '<img src="/img/sneat-mark.svg" width="28" height="28" alt="" style="vertical-align:-7px;margin-right:10px">sneat<span style="color:var(--color-text-faint)">.ai</span>',
    nav: [
      { href: '/for-families/', label: 'Families' },
      { href: '/for-work/', label: 'Work' },
      { href: '/for-developers/', label: 'Developers' },
      { href: '/skills/', label: 'Skills' },
      { href: '/trust/', label: 'Trust' },
      { href: '/chat/', label: 'Chat preview' },
    ],
    cta: { href: 'https://t.me/SneatBot', label: 'Try it on Telegram', labelShort: 'Telegram' },
    footer: {
      tagline: 'One AI across your family, your work and your code. It asks before it acts.',
      groups: [
        {
          title: 'Sneat AI',
          links: [
            { href: '/for-families/', label: 'For families' },
            { href: '/for-work/', label: 'For work' },
            { href: '/for-developers/', label: 'For developers' },
            { href: '/chatgpt/', label: 'Add to ChatGPT' },
            { href: '/agents/', label: 'Agents' },
            { href: '/roadmap/', label: 'Roadmap' },
          ],
        },
        {
          title: 'Skills',
          links: [
            { href: '/skills/sneat/', label: 'sneat skill' },
            { href: '/skills/wb/', label: 'WB skills' },
            { href: '/skills/specscore/', label: 'SpecScore skills' },
            { href: '/skills/datatug/', label: 'DataTug skill' },
            { href: SITE.githubSkills, label: 'GitHub', external: true },
          ],
        },
        {
          title: 'Trust',
          links: [
            { href: '/trust/', label: 'How it stays safe' },
            { href: '/about/tech-stack/', label: 'Tech stack' },
            { href: '/llms.txt', label: 'llms.txt' },
            { href: 'https://sneat.dev', label: 'Sneat.dev', external: true },
            { href: 'https://sneat.app', label: 'Sneat App', external: true },
            { href: 'https://sneat.work', label: 'Sneat Work', external: true },
          ],
        },
      ],
      owner: 'Sneat Co.',
      ecosystemLabel: 'Part of the Sneat Co. ecosystem',
    },
    a11y: { skipToContent: 'Skip to content', brandHome: 'Sneat AI home', primaryNav: 'Primary' },
  };
}
