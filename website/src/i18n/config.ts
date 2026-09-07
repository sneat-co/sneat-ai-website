import { createI18n, type Lang as SharedLang } from '@sneat/astro/i18n';

export type LangCode = 'en';
export type Lang = SharedLang;
export const DEFAULT_LOCALE: LangCode = 'en';

const base = createI18n({
  defaultLocale: DEFAULT_LOCALE,
  langs: [{ code: 'en', label: 'English', short: 'EN', tag: 'en', ogLocale: 'en_GB' }],
});

// Flat, unprefixed routes: this single-locale site owns every route.
export const i18n: typeof base = {
  ...base,
  localeHref: (_code, route = '/') => (route.startsWith('/') ? route : `/${route}`),
  routeFromPath: (path) => path,
  localeFromPath: () => DEFAULT_LOCALE,
};
export const { langs, localeHref, routeFromPath, localeParams, ogImageFor } = i18n;
