export type LocationFeature = 'walk_ins' | 'appointments' | 'same_day_results' | 'parking';

export interface EstelaLocation {
  id: string;
  name: string;
  addressLine1: string;
  city: string;
  region: string;
  postalCode: string;
  distanceMiles: number;
  status: 'open' | 'closed';
  /** Display time, e.g. "7:00 PM". Present when `status` is open. */
  closesAt?: string;
  features: LocationFeature[];
  /** Day label → display hours, e.g. { 'Mon – Fri': '7:00 AM – 7:00 PM' }. */
  hours: Record<string, string>;
  about: string;
  /**
   * Position on the simulated map, as a 0–1 fraction of its width and height.
   * Not a real coordinate — this prototype has no map provider and no GPS.
   */
  mapPosition: { x: number; y: number };
  isDemoData: true;
}
