import {
  formatDate,
  formatDateLong,
  formatRelative,
  formatTime,
  formatWeekdayDate,
  greetingFor,
} from './date';

describe('date formatting', () => {
  const sample = new Date(2026, 7, 2, 9, 14).toISOString();

  it('formats an absolute date month-first, matching the US demo context', () => {
    expect(formatDate(sample)).toBe('Aug 2, 2026');
  });

  it('formats a zero-padded time', () => {
    expect(formatTime(sample)).toBe('09:14');
  });

  it('formats the long and weekday variants month-first too', () => {
    expect(formatDateLong(sample)).toBe('August 2, 2026');
    expect(formatWeekdayDate(sample)).toBe('Sun, Aug 2');
  });

  it('degrades to an em dash instead of "Invalid Date"', () => {
    expect(formatDate(undefined)).toBe('—');
    expect(formatDate('not a date')).toBe('—');
    expect(formatTime('not a date')).toBe('—');
    expect(formatDateLong('not a date')).toBe('—');
    expect(formatWeekdayDate(undefined)).toBe('—');
  });
});

describe('formatRelative', () => {
  const now = new Date(2026, 7, 5, 12, 0);
  const minus = (ms: number) => new Date(now.getTime() - ms).toISOString();

  it('handles the sub-minute case', () => {
    expect(formatRelative(minus(30_000), now)).toBe('Just now');
  });

  it('pluralises minutes and hours correctly', () => {
    expect(formatRelative(minus(60_000), now)).toBe('1 minute ago');
    expect(formatRelative(minus(24 * 60_000), now)).toBe('24 minutes ago');
    expect(formatRelative(minus(3_600_000), now)).toBe('1 hour ago');
    expect(formatRelative(minus(5 * 3_600_000), now)).toBe('5 hours ago');
  });

  it('uses day phrasing up to a week, then an absolute date', () => {
    expect(formatRelative(minus(26 * 3_600_000), now)).toBe('Yesterday');
    expect(formatRelative(minus(3 * 86_400_000), now)).toBe('3 days ago');
    expect(formatRelative(minus(30 * 86_400_000), now)).toBe('Jul 6, 2026');
  });

  it('falls back to an absolute date for a future timestamp', () => {
    const future = new Date(now.getTime() + 86_400_000).toISOString();
    expect(formatRelative(future, now)).toBe('Aug 6, 2026');
  });
});

describe('greetingFor', () => {
  it('changes across the day', () => {
    expect(greetingFor(new Date(2026, 7, 5, 8, 0))).toBe('Good morning');
    expect(greetingFor(new Date(2026, 7, 5, 14, 0))).toBe('Good afternoon');
    expect(greetingFor(new Date(2026, 7, 5, 20, 0))).toBe('Good evening');
  });
});
