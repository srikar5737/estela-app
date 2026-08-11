import type { Insight } from '@/types';

import { ROUTES } from '@/constants/routes';

/**
 * Insight cards, matching the founder's reference.
 *
 * Every card either describes what the demonstration data shows or explains what
 * a measurement is. None concludes anything about the patient's health, and none
 * implies that follow-up is or is not needed — that is a clinician's call, not an
 * app's.
 */
export const DEMO_INSIGHTS: Insight[] = [
  {
    id: 'hydration-progress',
    tab: 'for_you',
    icon: 'droplet',
    tone: 'periwinkle',
    headline: 'Great progress!',
    body: 'Your hydration measurements have improved 12% over the last 7 days.',
    href: ROUTES.history,
    isDemoData: true,
  },
  {
    id: 'stay-consistent',
    tab: 'for_you',
    icon: 'feather',
    tone: 'mint',
    headline: 'Stay consistent',
    body: 'Regular testing helps you track how a measurement changes over time.',
    href: ROUTES.test,
    isDemoData: true,
  },
  {
    id: 'cell-health',
    tab: 'for_you',
    icon: 'target',
    tone: 'peach',
    headline: 'Optimal cell health',
    body: 'Your cell health index is in the range this demonstration data describes as optimal.',
    href: ROUTES.history,
    isDemoData: true,
  },
  {
    id: 'latest-in-range',
    tab: 'for_you',
    icon: 'check-circle',
    tone: 'lavender',
    headline: 'Latest result reviewed',
    body: 'Your most recent hematocrit result sits within the reference range supplied with the test, and a clinician has released it to you.',
    href: ROUTES.history,
    isDemoData: true,
  },

  {
    id: 'hydration-trend',
    tab: 'trends',
    icon: 'trending-up',
    tone: 'periwinkle',
    headline: 'Hydration over four weeks',
    body: 'Nine measurements between 57 and 79, most recently 72.',
    href: ROUTES.history,
    isDemoData: true,
  },
  {
    id: 'inflammation-trend',
    tab: 'trends',
    icon: 'activity',
    tone: 'mint',
    headline: 'Inflammation over four weeks',
    body: 'Nine measurements between 1.8 and 2.7, most recently 1.8.',
    href: ROUTES.history,
    isDemoData: true,
  },
  {
    id: 'testing-cadence',
    tab: 'trends',
    icon: 'calendar',
    tone: 'lavender',
    headline: 'You have tested nine times',
    body: 'Your tests span roughly six months, most recently three days ago.',
    href: ROUTES.history,
    isDemoData: true,
  },

  {
    id: 'learn-hematocrit',
    tab: 'learn',
    icon: 'droplet',
    tone: 'periwinkle',
    headline: 'What hematocrit measures',
    body: 'Hematocrit is the percentage of your blood that is made up of red blood cells. It is one of several measurements a clinician reads together.',
    isDemoData: true,
  },
  {
    id: 'learn-reference-range',
    tab: 'learn',
    icon: 'git-commit',
    tone: 'mint',
    headline: 'Why reference ranges differ',
    body: 'A reference range is supplied by the laboratory for each panel. Ranges vary between laboratories and between people, so a range from one test should not be applied to another.',
    isDemoData: true,
  },
  {
    id: 'learn-review',
    tab: 'learn',
    icon: 'user-check',
    tone: 'lavender',
    headline: 'What clinician review means',
    body: 'Analysis being complete and a clinician having reviewed the result are two separate steps. ESTELA shows both so you always know which has happened.',
    isDemoData: true,
  },
  {
    id: 'learn-process',
    tab: 'learn',
    icon: 'cpu',
    tone: 'peach',
    headline: 'How an ESTELA test works',
    body: 'Four steps: connect the device, add your sample, wait for analysis, then read the result in the app.',
    href: ROUTES.test,
    isDemoData: true,
  },
];
