import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { DEMO_APPOINTMENTS } from '@/data/appointments';
import { findLocation } from '@/data/locations';
import { findService } from '@/data/services';
import type {
  Appointment,
  AppointmentDraft,
  EstelaLocation,
  EstelaService,
} from '@/types';

/**
 * Holds the booking in progress and the appointments already made.
 *
 * The four booking steps are separate routes, so the draft has to live above
 * them — this is what makes a selection on step two still be there on step four.
 * React Context is enough: there is no server, and nothing outside the flow
 * mutates it.
 *
 * In-memory only. Bookings do not survive a reload, and none of this reaches a
 * real scheduling system.
 */
interface AppointmentState {
  draft: AppointmentDraft;
  /** Resolved from `draft.locationId`, for convenience in the flow's screens. */
  draftLocation?: EstelaLocation;
  draftService?: EstelaService;

  appointments: Appointment[];
  /** The most recently confirmed booking, for the confirmation screen. */
  lastConfirmed?: Appointment;

  startBooking: (locationId: string) => void;
  setService: (serviceId: string) => void;
  setSlot: (date: string, time: string) => void;
  /** Promotes the draft to a confirmed appointment. Returns it, or null if incomplete. */
  confirmDraft: () => Appointment | null;
  clearDraft: () => void;

  cancelAppointment: (id: string) => void;
  rescheduleAppointment: (id: string, date: string, time: string) => void;
}

const AppointmentContext = createContext<AppointmentState | null>(null);

export function AppointmentProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<AppointmentDraft>({});
  const [appointments, setAppointments] = useState<Appointment[]>(DEMO_APPOINTMENTS);
  const [lastConfirmedId, setLastConfirmedId] = useState<string | null>(null);

  const startBooking = useCallback((locationId: string) => {
    // A new booking clears any half-finished one, so steps can't inherit stale
    // selections from an abandoned attempt.
    setDraft({ locationId });
  }, []);

  const setService = useCallback((serviceId: string) => {
    setDraft((current) => ({ ...current, serviceId }));
  }, []);

  const setSlot = useCallback((date: string, time: string) => {
    setDraft((current) => ({ ...current, date, time }));
  }, []);

  const clearDraft = useCallback(() => setDraft({}), []);

  const confirmDraft = useCallback((): Appointment | null => {
    const { locationId, serviceId, date, time } = draft;
    if (!locationId || !serviceId || !date || !time) return null;

    const service = findService(serviceId);
    const appointment: Appointment = {
      id: `apt-${locationId}-${date}-${time.replace(/[:\s]/g, '')}`,
      locationId,
      serviceId,
      date,
      time,
      durationMinutes: service?.durationMinutes ?? 30,
      status: 'confirmed',
      isDemoData: true,
    };

    setAppointments((current) => [appointment, ...current.filter((a) => a.id !== appointment.id)]);
    setLastConfirmedId(appointment.id);
    return appointment;
  }, [draft]);

  const cancelAppointment = useCallback((id: string) => {
    setAppointments((current) =>
      current.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item)),
    );
  }, []);

  const rescheduleAppointment = useCallback((id: string, date: string, time: string) => {
    setAppointments((current) =>
      current.map((item) => (item.id === id ? { ...item, date, time, status: 'confirmed' } : item)),
    );
  }, []);

  const value = useMemo<AppointmentState>(
    () => ({
      draft,
      draftLocation: findLocation(draft.locationId),
      draftService: findService(draft.serviceId),
      appointments,
      lastConfirmed: appointments.find((item) => item.id === lastConfirmedId),
      startBooking,
      setService,
      setSlot,
      confirmDraft,
      clearDraft,
      cancelAppointment,
      rescheduleAppointment,
    }),
    [
      draft,
      appointments,
      lastConfirmedId,
      startBooking,
      setService,
      setSlot,
      confirmDraft,
      clearDraft,
      cancelAppointment,
      rescheduleAppointment,
    ],
  );

  return <AppointmentContext.Provider value={value}>{children}</AppointmentContext.Provider>;
}

export function useAppointments(): AppointmentState {
  const state = useContext(AppointmentContext);
  if (!state) throw new Error('useAppointments must be used inside <AppointmentProvider>.');
  return state;
}
