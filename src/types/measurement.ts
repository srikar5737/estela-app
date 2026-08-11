import type { CategoryTone } from '@/theme/palette';
import type { HealthState } from '@/theme/healthState';
import type { IconName } from './icon';

/**
 * A headline health category shown on the dashboard.
 *
 * These are demonstration categories, not clinically available assays — every
 * record carries `isDemoData` and the app-level demonstration notice covers
 * them. `explainer` is deliberately descriptive rather than interpretive: it
 * says what the number represents, never what it means for the patient.
 */
export interface Measurement {
  id: string;
  /** Category name, e.g. "Hydration". */
  name: string;
  icon: IconName;
  /** Formatted for display, e.g. "72" — the unit is separate. */
  value: string;
  unit?: string;
  /** Short qualitative label from the demo data, e.g. "Good", "Low", "Optimal". */
  statusLabel: string;
  state: HealthState;
  /** Which pastel surface the card uses. */
  tone: CategoryTone;
  /** Plain-language description of what the category represents. */
  explainer: string;
  /** ISO 8601 — when this category was last measured. */
  updatedAt: string;
  isDemoData: true;
}

/** One series shown on the dashboard trend chart. */
export interface TrendSeries {
  id: string;
  /** Matches a `Measurement.name` so the selector reads consistently. */
  name: string;
  unit?: string;
  /** Oldest to newest. */
  points: { value: number; at: string }[];
  /** Axis floor and ceiling — fixed per series rather than derived, so the
   *  chart doesn't rescale distractingly as the selection changes. */
  axisMin: number;
  axisMax: number;
  /** Accessible one-line summary of the series. */
  summary: string;
  isDemoData: true;
}
