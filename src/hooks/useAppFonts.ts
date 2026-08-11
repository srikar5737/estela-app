import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';

import { fontAssets } from '@/theme/typography';

/**
 * How long to hold the first frame for Inter before giving up and rendering
 * anyway. Long enough to avoid a flash of fallback type on a normal load, short
 * enough that a stalled font request never becomes a blank app.
 */
const FONT_TIMEOUT_MS = 1800;

export interface AppFontsState {
  /** Safe to render. True once fonts load, fail, or the timeout elapses. */
  ready: boolean;
  /** Whether Inter is actually available, as opposed to having timed out. */
  loaded: boolean;
}

/**
 * Gates the first frame on the typeface — but never indefinitely.
 *
 * `useFonts` resolves to loaded-or-errored in the normal case, but a request
 * that simply hangs (offline, a blocked CDN, a slow cold start on web) leaves
 * both flags false forever. Blocking on that would mean shipping a blank screen
 * as a failure mode, so the timeout releases the render and the type styles fall
 * back to the system stack.
 */
export function useAppFonts(): AppFontsState {
  const [loaded, error] = useFonts(fontAssets);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (loaded || error) return;

    const timer = setTimeout(() => setTimedOut(true), FONT_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [loaded, error]);

  return { ready: loaded || Boolean(error) || timedOut, loaded };
}
