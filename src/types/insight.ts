import type { CategoryTone } from '@/theme/palette';
import type { IconName } from './icon';

export type InsightTab = 'for_you' | 'trends' | 'learn';

/**
 * A personalised card on the Insights screen.
 *
 * Insights are educational and reflective by design: each one describes what the
 * demonstration data shows, or explains what a measurement is. None draws a
 * conclusion about the patient's health, recommends treatment, or implies that
 * follow-up is or is not needed.
 */
export interface Insight {
  id: string;
  tab: InsightTab;
  icon: IconName;
  tone: CategoryTone;
  headline: string;
  body: string;
  /** Where the chevron leads. Omit for cards that only inform. */
  href?: string;
  isDemoData: true;
}
