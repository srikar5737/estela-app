import type { Appointment } from '@/types';

/** One appointment already on the books, so the Appointments screen has content. */
export const DEMO_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-existing',
    locationId: 'lab',
    serviceId: 'basic-test',
    date: nextWeekday(9),
    time: '10:30 AM',
    durationMinutes: 30,
    status: 'confirmed',
    isDemoData: true,
  },
];

/** An ISO date roughly `offset` days out, so the demo never shows a past booking. */
function nextWeekday(offset: number): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}
