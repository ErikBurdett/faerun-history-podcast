// Google Analytics visit counts: on by default, with a notice and a way to turn them off.
// Never runs when the browser sends Global Privacy Control. Visitors whose browser is set
// to a European time zone are asked first, as European law requires.
//
// Analytics is configured in the Google tag container GTM-MH6VR8S3 (destination
// G-P3RVDE21KZ). Nothing loads it until the choice below allows it, so the consent
// defaults are in place before gtm.js runs. Tags and settings inside the container
// (enhanced measurement, data collection) are managed in Google's admin, not here.
const containerId = 'GTM-MH6VR8S3';
const measurementId = 'G-P3RVDE21KZ';

export type AnalyticsChoice = 'allow' | 'decline';
export type AnalyticsState = {
  /** False in development and under Global Privacy Control: no notice at all. */
  available: boolean;
  /** Whether Google Analytics may run now. */
  consent: boolean;
  /** Whether the notice is open: no saved choice yet, or reopened from preferences. */
  open: boolean;
};

const preferenceKey = 'lichs-tale-analytics';
const askFirstZones = /^(Europe\/|Arctic\/Longyearbyen$|Atlantic\/(Azores|Canary|Faroe|Madeira|Reykjavik)$)/;
const listeners = new Set<() => void>();
let enabled = false;
let started = false;
let saved: AnalyticsChoice | null = null;
let state: AnalyticsState = { available: false, consent: false, open: false };

type GoogleWindow = Window & {
  dataLayer?: unknown[];
  google_tag_manager?: Record<string, unknown>;
  [flag: `ga-disable-${string}`]: boolean;
};
const page = window as unknown as GoogleWindow;

// Google's command queue expects Arguments objects, not arrays.
const gtag: (...args: unknown[]) => void = function () {
  (page.dataLayer ||= []).push(arguments);
};

function storedChoice(): AnalyticsChoice | null {
  try {
    const value = localStorage.getItem(preferenceKey);
    return value === 'allow' || value === 'decline' ? value : null;
  } catch {
    return null;
  }
}

function asksFirst() {
  try {
    return askFirstZones.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '');
  } catch {
    return false;
  }
}

function update(next: Partial<AnalyticsState>) {
  state = { ...state, ...next };
  for (const listener of listeners) listener();
}

function startAnalytics() {
  if (started) return;
  started = true;
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false });
  gtag('js', new Date());
  // The Google tag sends each page view itself: the first on load, later ones from
  // enhanced history measurement. A route tracker of our own would count pages twice.
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
  document.head.append(script);
}

/** The container's GA4 destinations: the known one plus any the container now reports. */
function destinations() {
  return new Set([measurementId, ...Object.keys(page.google_tag_manager || {}).filter(id => /^G-/.test(id))]);
}

/** Deletes the _ga and _ga_<ID> cookies on this host and its parent domain. */
async function removeAnalyticsCookies() {
  const analyticsCookie = /^_ga(_|$)/;
  const labels = location.hostname.split('.');
  const domains = labels.map((_, index) => labels.slice(index).join('.')).filter(domain => domain.includes('.'));
  const cookieStore = (window as unknown as { cookieStore?: CookieStoreLike }).cookieStore;
  if (cookieStore) {
    try {
      for (const { name } of await cookieStore.getAll()) {
        if (!name || !analyticsCookie.test(name)) continue;
        for (const domain of [...domains, null]) {
          await cookieStore.delete(domain ? { name, domain, path: '/' } : { name, path: '/' }).catch(() => undefined);
        }
      }
      return;
    } catch {
      // Fall back to document.cookie below.
    }
  }
  for (const name of document.cookie.split(';').map(part => part.split('=')[0].trim())) {
    if (!analyticsCookie.test(name)) continue;
    for (const scope of [...domains.map(domain => `; domain=${domain}`), '']) {
      document.cookie = `${name}=; Max-Age=0; path=/${scope}`;
    }
  }
}

function apply() {
  const consent = saved ? saved === 'allow' : !asksFirst();
  // Both are needed: the disable flag stops all hits, and a consent denial alone still
  // sends cookieless pings.
  for (const id of destinations()) page[`ga-disable-${id}`] = !consent;
  if (started) gtag('consent', 'update', { analytics_storage: consent ? 'granted' : 'denied' });
  if (consent) startAnalytics();
  else void removeAnalyticsCookies();
  return consent;
}

/** Starts Google Analytics unless the visitor declined, sends GPC or must be asked first. */
export function initializeAnalytics() {
  if (enabled || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return;
  enabled = true;
  saved = storedChoice();
  update({ available: true, consent: apply(), open: !saved });
  window.addEventListener('storage', event => {
    if (event.key !== preferenceKey && event.key !== null) return;
    saved = storedChoice();
    update({ consent: apply(), open: !saved });
  });
}

/** Saves "allow" or "decline" and applies it at once, without a reload. */
export function chooseAnalytics(choice: AnalyticsChoice) {
  if (!enabled) return;
  saved = choice;
  try {
    localStorage.setItem(preferenceKey, choice);
  } catch {
    // Storage is unavailable; the choice applies to this page only.
  }
  update({ consent: apply(), open: false });
}

/** Reopens the notice from the "Analytics preferences" button. */
export function reopenAnalyticsChoice() {
  if (enabled) update({ open: true });
}

export function subscribeToAnalytics(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export const analyticsState = () => state;

type CookieStoreLike = {
  getAll(): Promise<Array<{ name?: string }>>;
  delete(options: { name: string; domain?: string; path?: string }): Promise<void>;
};
