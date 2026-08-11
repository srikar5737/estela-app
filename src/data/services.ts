import type { AvailableDay, EstelaService } from '@/types';

/**
 * Bookable services, matching the founder's reference. Prices are demonstration
 * figures for layout purposes and are labelled as such in the booking screens —
 * they are not commercial rates, and no payment is ever processed.
 */
export const DEMO_SERVICES: EstelaService[] = [
  {
    id: 'full-test',
    name: 'ESTELA Full Test',
    description: 'Comprehensive health analysis.',
    durationMinutes: 60,
    priceUsd: 149,
    icon: 'droplet',
    isDemoData: true,
  },
  {
    id: 'basic-test',
    name: 'ESTELA Basic Test',
    description: 'Essential biomarkers check.',
    durationMinutes: 30,
    priceUsd: 89,
    icon: 'activity',
    isDemoData: true,
  },
  {
    id: 'consultation',
    name: 'Follow-up Consultation',
    description: 'Review your results with a specialist.',
    durationMinutes: 30,
    priceUsd: 75,
    icon: 'message-square',
    isDemoData: true,
  },
];

export function findService(id: string | undefined): EstelaService | undefined {
  return id ? DEMO_SERVICES.find((service) => service.id === id) : undefined;
}

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

/**
 * Seven selectable days starting today. Built from the real current date so the
 * demo never shows a stale calendar, then held stable for the session.
 */
export const DEMO_AVAILABLE_DAYS: AvailableDay[] = Array.from({ length: 7 }, (_, offset) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offset);

  return {
    date: date.toISOString().slice(0, 10),
    weekday: WEEKDAYS[date.getDay()] ?? '',
    dayOfMonth: String(date.getDate()),
    // One day is deliberately unavailable, so the disabled state is demoable.
    soldOut: offset === 3,
  };
});

/** Mock availability. Identical for every day, which is enough for a prototype. */
export const DEMO_TIME_SLOTS = [
  '7:30 AM',
  '9:00 AM',
  '10:30 AM',
  '12:00 PM',
  '1:30 PM',
  '3:00 PM',
  '4:30 PM',
  '6:00 PM',
] as const;
