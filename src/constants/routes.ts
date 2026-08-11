/**
 * Every navigation target in one place. Typed routes are intentionally left off
 * so `tsc` doesn't depend on generated files, which makes this the thing that
 * keeps navigation honest — a mistyped path is a change here, not a dead button.
 */
export const ROUTES = {
  launch: '/',
  welcome: '/welcome',
  signIn: '/sign-in',

  // Bottom navigation
  home: '/home',
  history: '/history',
  test: '/test',
  insights: '/insights',
  profile: '/profile',

  // Stack routes
  notifications: '/notifications',
  settings: '/settings',
  clinician: '/clinician',
  locations: '/locations',
  appointments: '/appointments',

  result: (id: string) => `/result/${id}`,
  processing: (id: string) => `/processing/${id}`,
  location: (id: string) => `/locations/${id}`,

  // Booking flow — Location · Service · Date & Time · Confirm
  booking: {
    service: '/booking/service',
    schedule: '/booking/schedule',
    confirm: '/booking/confirm',
    confirmed: '/booking/confirmed',
  },
} as const;
