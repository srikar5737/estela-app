import type { EstelaLocation } from '@/types';

/**
 * Fabricated ESTELA locations, matching the founder's reference.
 *
 * `mapPosition` places each marker on the simulated map as a fraction of its
 * width and height. These are not geographic coordinates — the prototype has no
 * map provider and never asks for or uses device location.
 */
export const DEMO_LOCATIONS: EstelaLocation[] = [
  {
    id: 'health-center',
    name: 'ESTELA Health Center',
    addressLine1: '123 Wellness Ave',
    city: 'New York',
    region: 'NY',
    postalCode: '10021',
    distanceMiles: 0.4,
    status: 'open',
    closesAt: '7:00 PM',
    features: ['walk_ins', 'appointments', 'same_day_results', 'parking'],
    hours: {
      'Mon – Fri': '7:00 AM – 7:00 PM',
      Saturday: '8:00 AM – 4:00 PM',
      Sunday: 'Closed',
    },
    about:
      'Our flagship center, offering the full ESTELA test panel and personalized health insights.',
    mapPosition: { x: 0.66, y: 0.3 },
    isDemoData: true,
  },
  {
    id: 'lab',
    name: 'ESTELA Lab',
    addressLine1: '456 Health St',
    city: 'New York',
    region: 'NY',
    postalCode: '10017',
    distanceMiles: 1.2,
    status: 'open',
    closesAt: '6:00 PM',
    features: ['appointments', 'same_day_results'],
    hours: {
      'Mon – Fri': '8:00 AM – 6:00 PM',
      Saturday: 'Closed',
      Sunday: 'Closed',
    },
    about:
      'A dedicated analysis site for scheduled testing, with results released the same day.',
    mapPosition: { x: 0.3, y: 0.48 },
    isDemoData: true,
  },
  {
    id: 'partner-clinic',
    name: 'ESTELA Partner Clinic',
    addressLine1: '789 Medical Plaza',
    city: 'New York',
    region: 'NY',
    postalCode: '10022',
    distanceMiles: 2.3,
    status: 'open',
    closesAt: '5:00 PM',
    features: ['walk_ins', 'appointments', 'parking'],
    hours: {
      'Mon – Fri': '9:00 AM – 5:00 PM',
      Saturday: '9:00 AM – 1:00 PM',
      Sunday: 'Closed',
    },
    about:
      'A partner practice offering ESTELA testing alongside its own clinical services.',
    mapPosition: { x: 0.5, y: 0.72 },
    isDemoData: true,
  },
  {
    id: 'riverside',
    name: 'ESTELA Riverside',
    addressLine1: '22 Riverside Dr',
    city: 'New York',
    region: 'NY',
    postalCode: '10024',
    distanceMiles: 3.1,
    status: 'closed',
    features: ['appointments', 'parking'],
    hours: {
      'Mon – Fri': '8:00 AM – 4:00 PM',
      Saturday: 'Closed',
      Sunday: 'Closed',
    },
    about: 'A smaller site by the park, currently open for scheduled appointments only.',
    mapPosition: { x: 0.16, y: 0.2 },
    isDemoData: true,
  },
];

/** Where the simulated map draws the "you are here" dot. Not a real position. */
export const DEMO_USER_MAP_POSITION = { x: 0.5, y: 0.42 } as const;

/** Neighbourhood labels for the simulated map, as in the reference. */
export const DEMO_MAP_LABELS = [
  { text: 'RIVERSIDE PARK', x: 0.11, y: 0.33 },
  { text: 'UPPER EAST SIDE', x: 0.72, y: 0.42 },
  { text: 'LENOX HILL', x: 0.52, y: 0.62 },
] as const;

export function findLocation(id: string | undefined): EstelaLocation | undefined {
  return id ? DEMO_LOCATIONS.find((location) => location.id === id) : undefined;
}
