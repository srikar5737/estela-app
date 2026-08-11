export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  /** Shown on the profile screen. Fabricated demo identifier. */
  recordNumber: string;
  /** Where samples are collected. Free text. */
  clinicName: string;
  email: string;
  /** Present on every record in this prototype. */
  isDemoData: true;
}

export interface NotificationPreferences {
  resultReady: boolean;
  clinicianReview: boolean;
  clinicianNotes: boolean;
}
