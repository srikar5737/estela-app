/**
 * Where a value sits against the reference range supplied with the test.
 * `indeterminate` covers both "no value yet" and "no reference range provided" —
 * it is never inferred as in-range.
 */
export type ResultRangeStatus = 'within_range' | 'below_range' | 'above_range' | 'indeterminate';

/**
 * Where the sample sits in the clinician workflow. Deliberately independent of
 * `ResultRangeStatus`: a value can be inside the reference range and still be
 * awaiting review, and the UI must never conflate the two.
 */
export type ResultReviewStatus = 'processing' | 'awaiting_review' | 'reviewed' | 'released';

export interface Reviewer {
  name: string;
  role: string;
}

/** Every kind of panel this app knows how to render. Widen this union — and
 *  nothing else structural — to add a biomarker. */
export type TestTypeId = 'hematocrit';

export interface BloodTestResult {
  id: string;
  testType: TestTypeId;
  /** Full clinical name, e.g. "Hematocrit". */
  displayName: string;
  /** Abbreviation used in dense list rows, e.g. "HCT". */
  shortName: string;

  /**
   * Absent while a sample is still being analysed. Optional rather than
   * defaulted, so a pending test can never render as a real measurement.
   */
  value?: number;
  unit: string;

  /**
   * Bounds as supplied by the laboratory or device configuration for this
   * specific panel. Optional — some panels arrive without a range, and the app
   * says so rather than substituting one.
   */
  referenceMin?: number;
  referenceMax?: number;
  /** Human-readable range, e.g. "36.0 – 46.0 %". */
  referenceLabel: string;
  /** Attribution, so a range is never presented as universally correct. */
  referenceSource: string;

  rangeStatus: ResultRangeStatus;
  reviewStatus: ResultReviewStatus;

  /** ISO 8601. When the sample was taken. */
  collectedAt: string;
  /** ISO 8601. When analysis finished. */
  completedAt?: string;
  /** ISO 8601. When a clinician signed it off. */
  reviewedAt?: string;
  reviewedBy?: Reviewer;
  clinicianNote?: string;

  /** Identifier of the analyser that ran the sample. */
  deviceId?: string;

  /** Present on every record in this prototype. There is no real patient data. */
  isDemoData: true;
}

/** A single point on the trend series. */
export interface TrendPoint {
  id: string;
  value: number;
  collectedAt: string;
  rangeStatus: ResultRangeStatus;
}

/** Stages shown on the processing screen, in order. */
export type ProcessingStageId = 'received' | 'analysing' | 'awaiting_review' | 'available';

export interface ProcessingStage {
  id: ProcessingStageId;
  title: string;
  detail: string;
  /** ISO 8601, present once the stage has been reached. */
  at?: string;
  state: 'complete' | 'active' | 'upcoming';
  /** 0–1, only meaningful for the active stage. */
  progress?: number;
}

/** One entry in the clinician review queue demo. */
export interface ReviewQueueItem {
  id: string;
  /** Pseudonymous reference — the reviewer demo shows no patient names. */
  patientRef: string;
  displayName: string;
  value: number;
  unit: string;
  referenceLabel: string;
  rangeStatus: ResultRangeStatus;
  collectedAt: string;
  /** Hours the sample has been waiting. */
  waitingHours: number;
}
