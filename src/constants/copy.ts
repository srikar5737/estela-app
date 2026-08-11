import { BRAND } from '@/theme/brand';
import type { IconName, ResultRangeStatus, ResultReviewStatus, TestTypeId } from '@/types';

/**
 * Every string a patient can read lives here.
 *
 * Centralised on purpose: medical wording is the part of this app most likely to
 * need review, and it should be reviewable in one file rather than hunted across
 * twelve screens.
 *
 * Rules this copy follows:
 *  · Range status describes position against a supplied range — never a verdict.
 *    No "healthy", "normal", "safe", "dangerous", no named condition.
 *  · Hematocrit is described as a proportion of red blood cells, and explicitly
 *    not as a measurement of iron.
 *  · Nothing claims a diagnosis, a cause, or an outcome.
 *  · Nothing claims a capability the prototype does not have.
 */

export interface StatusPresentation {
  /** The full wording. Used wherever a result is the focus of the screen. */
  label: string;
  /**
   * Condensed wording for dense list rows, where the full label wraps to three
   * lines and stops being readable. Same meaning, fewer words — never a
   * stronger claim than the full label.
   */
  shortLabel: string;
  icon: IconName;
  /** One line of supporting text, so status never rests on colour alone. */
  help: string;
}

/* ------------------------------------------------------------- range status */

export const RANGE_STATUS: Record<ResultRangeStatus, StatusPresentation> = {
  within_range: {
    label: 'Within reference range',
    shortLabel: 'In range',
    icon: 'check',
    help: 'This result sits inside the reference range supplied with your test.',
  },
  below_range: {
    label: 'Below reference range',
    shortLabel: 'Below range',
    icon: 'arrow-down',
    help: 'This result sits below the reference range supplied with your test.',
  },
  above_range: {
    label: 'Above reference range',
    shortLabel: 'Above range',
    icon: 'arrow-up',
    help: 'This result sits above the reference range supplied with your test.',
  },
  indeterminate: {
    label: 'Unable to determine',
    shortLabel: 'No comparison',
    icon: 'help-circle',
    help: 'There is not enough information to compare this result with a reference range.',
  },
};

/* ------------------------------------------------------------ review status */

export const REVIEW_STATUS: Record<ResultReviewStatus, StatusPresentation> = {
  processing: {
    label: 'Processing',
    shortLabel: 'Processing',
    icon: 'loader',
    help: 'Your sample is being analysed. A result will appear here once it is complete.',
  },
  awaiting_review: {
    label: 'Awaiting review',
    shortLabel: 'Awaiting review',
    icon: 'clock',
    help: 'Analysis is complete. A clinician has not reviewed this result yet.',
  },
  reviewed: {
    label: 'Reviewed',
    shortLabel: 'Reviewed',
    icon: 'check-circle',
    help: 'A clinician has reviewed this result.',
  },
  released: {
    label: 'Released to you',
    shortLabel: 'Released',
    icon: 'user-check',
    help: 'A clinician has reviewed this result and released it to you.',
  },
};

/* ------------------------------------------------------------------ medical */

export const MEDICAL = {
  /** Shown wherever a result is presented in detail. */
  disclaimer: BRAND.legal.prototypeDisclaimer,

  /**
   * Per-test-type educational copy, keyed by `TestTypeId`. Add a biomarker by
   * adding an entry here — nothing that reads from this map needs to change.
   */
  testTypes: {
    hematocrit: {
      sectionTitle: 'What this measures',
      summary: 'Hematocrit is the percentage of your blood volume made up of red blood cells.',
      detail:
        'It is one of several measurements a clinician reviews together, alongside your history. On its own it does not identify a cause, and it is not a direct measurement of iron.',
      /** Feeds TrendChart's accessibility label and HISTORY.trendTitle(). */
      trendLabel: 'Hematocrit',
    },
  } satisfies Record<
    TestTypeId,
    { sectionTitle: string; summary: string; detail: string; trendLabel: string }
  >,

  /** Shown when a value falls outside the supplied range. Calm, never alarming. */
  outOfRangeNote:
    'A result outside a reference range can have several possible causes. Your clinician will consider it alongside your history and any other tests.',

  /** Shown when the panel arrived without bounds. */
  noReferenceRangeNote:
    'This test arrived without a reference range, so the result is shown on its own. Your clinician can tell you what it means for you.',

  referenceRangeNote:
    'Reference ranges are supplied by the laboratory or device configuration for each test panel. They vary between laboratories and between people, so a range from one test should not be applied to another.',

  questionsTitle: 'Questions to ask your clinician',
  questions: [
    'What does this result mean in the context of my history?',
    'Would you recommend repeating this test, or any additional tests?',
    'Is there anything I should keep an eye on before my next appointment?',
  ],

  importantNoteTitle: 'Important',
} as const;

/* ------------------------------------------------------------- product copy */

export const ONBOARDING = {
  // Manual break rather than natural wrapping: at 34px the phrase breaks
  // untidily on a 375pt screen, and this reads as two deliberate lines.
  headline: 'Your results,\nclearly explained.',
  subhead: `${BRAND.appName} turns laboratory measurements into something you can actually read — without leaving out what matters.`,
  points: [
    {
      icon: 'droplet' as IconName,
      title: 'Results in plain language',
      body: 'Each measurement appears next to the reference range supplied with your test.',
    },
    {
      icon: 'user-check' as IconName,
      title: 'You can see the review status',
      body: 'Know whether a clinician has reviewed your result, and when they did.',
    },
    {
      icon: 'activity' as IconName,
      title: 'Your history, organised',
      body: 'Previous tests stay together, so you can see how a measurement has changed.',
    },
  ],
  primaryAction: 'Get started',
  secondaryAction: 'Explore the demo',
} as const;

export const SIGN_IN = {
  title: 'Sign in',
  subtitle: 'Use any details to continue — this is a demonstration prototype.',
  emailLabel: 'Email',
  emailPlaceholder: 'you@example.com',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Enter your password',
  submit: 'Continue',
  demoAction: 'Skip and explore the demo',
  biometricLabel: 'Sign in with biometrics',
  biometricBadge: 'Planned',
  /** Stated plainly so nobody mistakes the prototype for real authentication. */
  notice:
    'No account is created and nothing is transmitted. Production authentication is not implemented in this prototype.',
  emailError: 'Enter an email address to continue.',
  passwordError: 'Enter a password to continue.',
} as const;

export const HOME = {
  overviewSubtitle: "Here's your health overview.",
  latestEyebrow: 'Latest test',
  viewResults: 'View Test Results',
  viewDetails: 'View details',
  measurementsTitle: 'Key Measurements',
  measurementsAction: 'View All',
  trendsTitle: 'Your Health Trends',
  previousTitle: 'Previous results',
  previousAction: 'See all',
  learnTitle: 'About this measurement',
  demoBanner: 'Demonstration data only',
} as const;

export const TEST = {
  title: 'Test',
  heading: 'Ready for your test?',
  subheading: 'Follow the steps to complete your ESTELA test.',
  /** Stated plainly so nothing here reads as a live hardware connection. */
  notice:
    'Prototype walkthrough. This app is not connected to an ESTELA device, and no test is started from this screen.',
  steps: [
    {
      title: 'Connect Device',
      body: 'Make sure your ESTELA device is connected and ready.',
    },
    {
      title: 'Add Sample',
      body: 'Follow the device instructions to place the required sample.',
    },
    {
      title: 'Analyzing',
      body: 'ESTELA is processing the test. Keep the device nearby.',
    },
    {
      title: 'Results Ready',
      body: 'Your result will appear in the application when processing is complete.',
    },
  ],
  viewSample: 'View sample in progress',
} as const;

export const INSIGHTS = {
  title: 'Insights',
  tabs: {
    for_you: 'For You',
    trends: 'Trends',
    learn: 'Learn',
  },
  /** Sets expectations before any card is read. */
  notice:
    'Insights describe what your demonstration data shows. They are not medical advice and not a diagnosis.',
  emptyTitle: 'Nothing here yet',
  emptyBody: 'Insights appear once you have a few results on record.',
} as const;

export const LOCATIONS = {
  title: 'Find an ESTELA Location',
  searchPlaceholder: 'Search by city, state or ZIP code',
  filter: 'Filters',
  nearYou: 'Near You',
  book: 'Book',
  /** The map is drawn, not fetched — said outright rather than implied. */
  mapNotice: 'Illustrative map. This prototype does not use your device location.',
  openLabel: 'Open',
  closedLabel: 'Closed',
  closesAt: (time: string) => `Closes ${time}`,
  distance: (miles: number) => `${miles.toFixed(1)} mi`,
  emptyTitle: 'No locations match',
  emptyBody: 'Try a different city, state or ZIP code.',
  clearSearch: 'Clear search',
} as const;

export const LOCATION_DETAILS = {
  title: 'Location Details',
  bookAppointment: 'Book Appointment',
  getDirections: 'Get Directions',
  about: 'About This Location',
  hours: 'Hours',
  features: {
    walk_ins: { label: 'Walk-ins', detail: 'Welcome' },
    appointments: { label: 'Appointments', detail: 'Available' },
    same_day_results: { label: 'Results', detail: 'Same Day' },
    parking: { label: 'Parking', detail: 'Available' },
  },
  directionsTitle: 'Directions',
  directionsBody:
    'Maps integration is not implemented in this prototype, so no route has been opened. The address is shown above.',
} as const;

export const BOOKING = {
  title: 'Book Appointment',
  steps: ['Location', 'Service', 'Date & Time', 'Confirm'] as const,
  change: 'Change',
  selectService: 'Select a Service',
  selectDate: 'Select Date',
  availableTimes: 'Available Times',
  continue: 'Continue',
  confirmTitle: 'Review your appointment',
  confirmSubtitle: 'Check the details before you confirm.',
  confirmAction: 'Confirm Appointment',
  patient: 'Patient',
  duration: 'Duration',
  price: 'Price',
  /** Prices are for layout, not commerce. */
  priceNote: 'Demonstration pricing. No payment is taken in this prototype.',
  minutes: (n: number) => `${n} min`,
  soldOut: 'Fully booked',

  confirmedTitle: 'Appointment Confirmed!',
  confirmedSubtitle: "You're all set. We look forward to seeing you.",
  addToCalendar: 'Add to Calendar',
  manageAppointment: 'Manage Appointment',
  calendarTitle: 'Add to Calendar',
  calendarBody:
    'Calendar integration is not implemented in this prototype, so nothing has been added to your calendar. The appointment is saved in ESTELA for this session.',
  incompleteTitle: 'Booking incomplete',
  incompleteBody: 'Start again from a location to pick a service, date and time.',
  findLocation: 'Find a location',
} as const;

export const APPOINTMENTS = {
  title: 'Appointments',
  upcoming: 'Upcoming',
  past: 'Past and cancelled',
  reschedule: 'Reschedule',
  cancel: 'Cancel',
  cancelled: 'Cancelled',
  completed: 'Completed',
  bookAnother: 'Book an appointment',
  emptyTitle: 'No appointments yet',
  emptyBody: 'Find an ESTELA location to book your first appointment.',
  cancelConfirmTitle: 'Cancel this appointment?',
  cancelConfirmBody: 'It will be marked cancelled. You can book again at any time.',
  keepIt: 'Keep it',
  confirmCancel: 'Cancel appointment',
  rescheduleTitle: 'Pick a new time',
} as const;

export const SETTINGS = {
  title: 'Settings',
  sections: {
    account: 'Account',
    notifications: 'Notifications',
    privacy: 'Privacy and Security',
    accessibility: 'Accessibility',
    medical: 'Medical',
    about: 'About',
  },
  reduceMotion: 'Reduce motion',
  reduceMotionDetail: 'Follows your device setting.',
  biometric: 'Biometric login',
  biometricBadge: 'Planned',
  biometricDetail: 'Not implemented in this prototype.',
  aboutVersion: 'Version',
  aboutDevice: 'Paired device',
  exit: 'Exit demo',
} as const;

export const HISTORY = {
  title: 'History',
  subtitle: 'Every test on your record, most recent first.',
  trendTitle: (displayName: string) => `${displayName} over time`,
  trendCaption: 'Shaded band shows the reference range supplied with each test.',
  filters: {
    all: 'All',
    reviewed: 'Reviewed',
    pending: 'Pending',
  },
  emptyTitle: 'No results yet',
  emptyBody:
    'Once a sample has been analysed, your results will appear here with the reference range supplied by the laboratory.',
  errorTitle: "Couldn't load your results",
  errorBody: 'Check your connection and try again. Nothing has been lost.',
  retry: 'Try again',
} as const;

export const NOTIFICATIONS = {
  title: 'Notifications',
  markAllRead: 'Mark all as read',
  unreadLabel: 'Unread',
  emptyTitle: 'Nothing new',
  emptyBody: 'Updates about your samples and clinician reviews will appear here.',
} as const;

export const PROFILE = {
  title: 'Profile',
  rows: {
    results: 'My Results',
    appointments: 'Appointments',
    findLocation: 'Find a Location',
    device: 'My Device',
    settings: 'Settings',
    help: 'Help & Support',
    clinician: 'Clinician review demo',
  },
  notificationRows: {
    resultReady: 'Result is ready',
    clinicianReview: 'Clinician review complete',
    clinicianNotes: 'Clinician note added',
  },
  privacyTitle: 'Privacy and security',
  privacyBody:
    'This prototype keeps its demonstration data on your device for the length of the session. It does not create an account, transmit anything, or connect to a laboratory system. Production authentication and encryption are not implemented.',
  legalTitle: 'Legal and medical',
  legalBody: BRAND.legal.prototypeNotice,
  helpTitle: 'Help and support',
  helpBody: `Questions about this prototype can go to ${BRAND.supportEmail}.`,
  clinicianDemoBody: 'See the reviewer side of the workflow.',
  deviceTitle: 'My Device',
  signOut: 'Exit demo',
} as const;

export const PROCESSING = {
  title: 'Your sample',
  /** Prevents any impression of a live device link. */
  notice: 'Demonstration simulation. This prototype is not connected to an analyser.',
  stages: {
    received: { title: 'Sample received', detail: 'Logged and prepared for analysis.' },
    analysing: { title: 'Analysis in progress', detail: 'The analyser is measuring your sample.' },
    awaiting_review: {
      title: 'Awaiting clinician review',
      detail: 'Analysis is complete and queued for a clinician.',
    },
    available: { title: 'Result available', detail: 'Released to your record.' },
  },
} as const;

export const CLINICIAN = {
  title: 'Review queue',
  badge: 'Demo view',
  notice:
    'A lightweight illustration of the reviewer side of the workflow. Sample references are pseudonymous and fabricated.',
  queueTitle: 'Awaiting review',
  noteLabel: 'Clinician note (optional)',
  notePlaceholder: 'Add context for the patient…',
  release: 'Release to patient',
  released: 'Released',
  emptyTitle: 'Queue is clear',
  emptyBody: 'No samples are waiting for review.',
  waiting: (hours: number) => `Waiting ${hours}h`,
} as const;

export const COMMON = {
  back: 'Back',
  close: 'Close',
  loading: 'Loading',
  demoData: 'Demo data',
} as const;
