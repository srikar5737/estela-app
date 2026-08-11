import type { NotificationPreferences, Patient } from '@/types';

/** A fabricated demo profile, matching the founder's reference. Not a real person. */
export const DEMO_PATIENT: Patient = {
  id: 'demo-patient',
  firstName: 'Dylan',
  lastName: 'Carter',
  recordNumber: 'DEMO-04821',
  clinicName: 'ESTELA Health Center',
  email: 'dylan.carter@email.com',
  isDemoData: true,
};

/** The paired ESTELA device, as shown on the Profile screen. */
export const DEMO_DEVICE = {
  serial: 'ESTELA-00123',
  model: 'ESTELA One',
  /** Prototype state only — nothing here reflects a real connection. */
  pairedLabel: 'Paired',
  lastSyncLabel: 'Last synced today',
} as const;

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  resultReady: true,
  clinicianReview: true,
  clinicianNotes: false,
};
