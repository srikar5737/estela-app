/**
 * Demo timestamps are expressed as offsets from the moment the app starts, not
 * as fixed dates. A pitch given six months from now still shows a result from
 * "3 days ago" rather than one that has visibly gone stale.
 */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const START = Date.now();

function iso(offsetMs: number): string {
  return new Date(START - offsetMs).toISOString();
}

export const minutesAgo = (n: number): string => iso(n * MINUTE);
export const hoursAgo = (n: number): string => iso(n * HOUR);

/**
 * `n` days back, pinned to a plausible clinic hour so timestamps don't all read
 * as the same time of day the demo happens to be running.
 */
export function daysAgo(n: number, hour = 8, minute = 30): string {
  const date = new Date(START - n * DAY);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}
