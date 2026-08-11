/**
 * Small hand-rolled date formatters.
 *
 * Deliberately not using `Intl`: its availability varies across the Hermes
 * builds this app targets, and a result date silently rendering as
 * "Invalid Date" on one platform is not an acceptable failure mode.
 */

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Date-only strings ("2026-08-07") are parsed by `Date` as UTC midnight. Once
 * read back with local getters (`getDate`, `getDay`), any timezone behind UTC
 * rolls the calendar day back by one — "Aug 7" reads as "Aug 6" everywhere
 * from the Americas westward. Building these directly from the local
 * year/month/day avoids the UTC round-trip entirely.
 */
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function parse(iso: string | undefined): Date | null {
  if (!iso) return null;
  const date = DATE_ONLY.test(iso)
    ? new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)))
    : new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * "Aug 2, 2026".
 *
 * Month-first throughout, matching the founder's reference and the US setting of
 * the demo data — mixing conventions between screens is worse than either one.
 */
export function formatDate(iso: string | undefined): string {
  const date = parse(iso);
  if (!date) return '—';
  return `${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

/** "August 2, 2026" — for the hero card and detail screens, where there is room. */
export function formatDateLong(iso: string | undefined): string {
  const date = parse(iso);
  if (!date) return '—';
  return `${MONTHS_LONG[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

/** "09:14" */
export function formatTime(iso: string | undefined): string {
  const date = parse(iso);
  if (!date) return '—';
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** "2 Aug 2026 · 09:14" */
export function formatDateTime(iso: string | undefined): string {
  const date = parse(iso);
  if (!date) return '—';
  return `${formatDate(iso)} · ${formatTime(iso)}`;
}

/** "Aug" — axis labels on the trend chart. */
export function formatMonthShort(iso: string | undefined): string {
  const date = parse(iso);
  if (!date) return '—';
  return MONTHS_SHORT[date.getMonth()] ?? '—';
}

/** "Jul 6" — dense date-axis labels. */
export function formatDayMonth(iso: string | undefined): string {
  const date = parse(iso);
  if (!date) return '—';
  return `${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}`;
}

/** "Wed, Aug 5" — appointment summaries. */
export function formatWeekdayDate(iso: string | undefined): string {
  const date = parse(iso);
  if (!date) return '—';
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()];
  return `${weekday}, ${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}`;
}

/**
 * "12 minutes ago", "Yesterday", "3 days ago", then falls back to an absolute
 * date once relative phrasing stops being useful.
 */
export function formatRelative(iso: string | undefined, now: Date = new Date()): string {
  const date = parse(iso);
  if (!date) return '—';

  const elapsed = now.getTime() - date.getTime();
  if (elapsed < 0) return formatDate(iso);
  if (elapsed < MINUTE) return 'Just now';

  if (elapsed < HOUR) {
    const minutes = Math.floor(elapsed / MINUTE);
    return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  }

  if (elapsed < DAY) {
    const hours = Math.floor(elapsed / HOUR);
    return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  }

  const days = Math.floor(elapsed / DAY);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return formatDate(iso);
}

/** Time-of-day greeting for the dashboard. */
export function greetingFor(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
