import type { Measurement, TrendSeries } from '@/types';

import { daysAgo } from './demoTime';

/**
 * Demonstration health categories, matching the founder's reference.
 *
 * These are fabricated demo categories rather than clinically available assays.
 * Each `explainer` describes what the number represents and stops there — none
 * interprets the value, names a condition, or suggests an action.
 */
export const DEMO_MEASUREMENTS: Measurement[] = [
  {
    id: 'hydration',
    name: 'Hydration',
    icon: 'droplet',
    value: '72',
    unit: '%',
    statusLabel: 'Good',
    state: 'within_range',
    tone: 'periwinkle',
    explainer:
      'A demonstration index of how well hydrated your sample appeared at the time of the test.',
    updatedAt: daysAgo(1, 8, 42),
    isDemoData: true,
  },
  {
    id: 'inflammation',
    name: 'Inflammation',
    icon: 'feather',
    value: '1.8',
    statusLabel: 'Low',
    state: 'within_range',
    tone: 'mint',
    explainer:
      'A demonstration index summarising inflammation-related markers from your sample.',
    updatedAt: daysAgo(1, 8, 42),
    isDemoData: true,
  },
  {
    id: 'cell-health',
    name: 'Cell Health',
    icon: 'target',
    value: '85',
    unit: '%',
    statusLabel: 'Optimal',
    state: 'within_range',
    tone: 'peach',
    explainer:
      'A demonstration composite of the red blood cell measurements taken during your test.',
    updatedAt: daysAgo(1, 8, 42),
    isDemoData: true,
  },
];

/**
 * Trend series for the dashboard chart. Axis bounds are fixed per series so the
 * chart doesn't rescale distractingly when the selection changes.
 */
export const DEMO_TRENDS: TrendSeries[] = [
  {
    id: 'hydration',
    name: 'Hydration',
    unit: '%',
    axisMin: 0,
    axisMax: 100,
    points: [
      { value: 58, at: daysAgo(29) },
      { value: 71, at: daysAgo(25) },
      { value: 66, at: daysAgo(22) },
      { value: 79, at: daysAgo(18) },
      { value: 62, at: daysAgo(14) },
      { value: 57, at: daysAgo(11) },
      { value: 68, at: daysAgo(7) },
      { value: 64, at: daysAgo(4) },
      { value: 72, at: daysAgo(1) },
    ],
    summary:
      'Hydration over the last four weeks has moved between 57 and 79, most recently 72.',
    isDemoData: true,
  },
  {
    id: 'inflammation',
    name: 'Inflammation',
    axisMin: 0,
    axisMax: 5,
    points: [
      { value: 2.6, at: daysAgo(29) },
      { value: 2.4, at: daysAgo(25) },
      { value: 2.7, at: daysAgo(22) },
      { value: 2.1, at: daysAgo(18) },
      { value: 2.3, at: daysAgo(14) },
      { value: 2.0, at: daysAgo(11) },
      { value: 1.9, at: daysAgo(7) },
      { value: 2.1, at: daysAgo(4) },
      { value: 1.8, at: daysAgo(1) },
    ],
    summary:
      'Inflammation over the last four weeks has moved between 1.8 and 2.7, most recently 1.8.',
    isDemoData: true,
  },
  {
    id: 'cell-health',
    name: 'Cell Health',
    unit: '%',
    axisMin: 0,
    axisMax: 100,
    points: [
      { value: 74, at: daysAgo(29) },
      { value: 78, at: daysAgo(25) },
      { value: 76, at: daysAgo(22) },
      { value: 81, at: daysAgo(18) },
      { value: 79, at: daysAgo(14) },
      { value: 83, at: daysAgo(11) },
      { value: 82, at: daysAgo(7) },
      { value: 84, at: daysAgo(4) },
      { value: 85, at: daysAgo(1) },
    ],
    summary:
      'Cell Health over the last four weeks has moved between 74 and 85, most recently 85.',
    isDemoData: true,
  },
];
