import { useEffect, useRef, useSyncExternalStore } from 'react';
import { analyticsState, chooseAnalytics, reopenAnalyticsChoice, subscribeToAnalytics, type AnalyticsChoice } from '../lib/analytics';

// Where focus goes after the notice opens or closes, so keyboard users are not dropped.
let pendingFocus: 'choice' | 'preferences' | null = null;

function useAnalytics() {
  return useSyncExternalStore(subscribeToAnalytics, analyticsState);
}

/** The Google Analytics notice: a footer row until the visitor makes a choice. */
export function AnalyticsNotice() {
  const { available, consent, open } = useAnalytics();
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open && pendingFocus === 'choice') first.current?.focus();
    if (open) pendingFocus = null;
  }, [open]);
  if (!available || !open) return null;
  const choose = (choice: AnalyticsChoice) => {
    pendingFocus = 'preferences';
    chooseAnalytics(choice);
  };
  return <section className="analytics-choice" aria-label="Website analytics">
    <p>{consent
      ? 'This site uses Google Analytics to count visits. Advertising features are off.'
      : 'Allow Google Analytics to count visits to this site?'}</p>
    <div>
      <button ref={first} type="button" className="gilt-button" onClick={() => choose('allow')}>{consent ? 'OK' : 'Allow analytics'}</button>
      <button type="button" className="analytics-decline" onClick={() => choose('decline')}>{consent ? 'Turn off analytics' : 'Decline analytics'}</button>
    </div>
  </section>;
}

/** Reopens the notice once a choice is saved; sits in the colophon. */
export function AnalyticsPreferencesButton() {
  const { available, open } = useAnalytics();
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open && pendingFocus === 'preferences') button.current?.focus();
    if (!open) pendingFocus = null;
  }, [open]);
  if (!available || open) return null;
  return <button ref={button} type="button" className="analytics-preferences" onClick={() => { pendingFocus = 'choice'; reopenAnalyticsChoice(); }}>Analytics preferences</button>;
}
