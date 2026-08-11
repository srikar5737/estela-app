import type { IconName } from './icon';

export interface EstelaService {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  /**
   * Demonstration price in whole currency units. Not a commercial rate — the
   * booking screens label it as demo pricing.
   */
  priceUsd: number;
  icon: IconName;
  isDemoData: true;
}

export type AppointmentStatus = 'draft' | 'confirmed' | 'cancelled' | 'completed';

export interface Appointment {
  id: string;
  locationId: string;
  serviceId: string;
  /** ISO date, e.g. "2026-08-05". */
  date: string;
  /** Display time, e.g. "9:00 AM". */
  time: string;
  durationMinutes: number;
  status: AppointmentStatus;
  isDemoData: true;
}

/** The booking in progress, before it becomes an `Appointment`. */
export interface AppointmentDraft {
  locationId?: string;
  serviceId?: string;
  date?: string;
  time?: string;
}

/** One selectable day in the date strip. */
export interface AvailableDay {
  /** ISO date. */
  date: string;
  /** Three-letter weekday, e.g. "WED". */
  weekday: string;
  /** Day of month as displayed, e.g. "5". */
  dayOfMonth: string;
  /** No slots left — rendered as disabled rather than hidden. */
  soldOut?: boolean;
}
