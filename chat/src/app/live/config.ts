// Live-backend configuration: which Sneat API to call, and how to
// authenticate against it. Everything here reads the environment at call
// time (never module-load time) so it stays test-safe — jsdom has no
// `window.location.search` surprises to worry about, but no eager Firebase
// SDK work happens just from importing this module either.

/** Query param that overrides the resolved API base URL, for ad-hoc testing
 * against a different host without rebuilding ("?api=http://localhost:4310/v0/"). */
const API_OVERRIDE_PARAM = 'api';

/** Query param that puts the app in local dev-bearer mode: the given uid is
 * used as `Bearer dev:<uid>` instead of a Firebase ID token, and no Firebase
 * sign-in is required at all. Dev-only — never valid against api.sneat.cloud. */
const DEV_UID_PARAM = 'dev-uid';

/** The default local Sneat API (cmd/sneat-local-server). */
export const LOCAL_API_BASE_URL = 'http://localhost:4310/v0/';

/** The production Sneat API. */
export const PRODUCTION_API_BASE_URL = 'https://api.sneat.cloud/v0/';

function withTrailingSlash(url: string): string {
  return url.endsWith('/') ? url : `${url}/`;
}

/** Resolves the Sneat API base URL: `?api=` override, else local when served
 * from localhost/127.0.0.1, else production. */
export function resolveApiBaseUrl(location: Pick<Location, 'search' | 'hostname'> = window.location): string {
  const override = new URLSearchParams(location.search).get(API_OVERRIDE_PARAM);
  if (override) return withTrailingSlash(override);
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
    return LOCAL_API_BASE_URL;
  }
  return PRODUCTION_API_BASE_URL;
}

/** True when apiBaseUrl points at a local dev server. */
export function isLocalApiBaseUrl(apiBaseUrl: string): boolean {
  return apiBaseUrl.includes('localhost') || apiBaseUrl.includes('127.0.0.1');
}

/** The `?dev-uid=` override, or null when not present. */
export function resolveDevUid(location: Pick<Location, 'search'> = window.location): string | null {
  return new URLSearchParams(location.search).get(DEV_UID_PARAM);
}

/** The Firebase Web SDK config shared with the other Sneat apps (sneat.app). */
export const firebaseConfig = {
  projectId: 'sneat-eur3-1',
  appId: '1:588648831063:web:303af7e0c5f8a7b10d6b12',
  apiKey: 'AIzaSyCeQu1WC182yD0VHrRm4nHUxVf27fY-MLQ',
  authDomain: 'sneat.app',
  messagingSenderId: '588648831063',
};
