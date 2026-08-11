import { computeRangeGeometry, deriveRangeStatus, formatValue, hasReferenceRange } from './range';

/**
 * Range classification is the one piece of logic in this app where being wrong
 * has consequences, so it is asserted rather than eyeballed.
 */
describe('deriveRangeStatus', () => {
  it('classifies a value inside the bounds', () => {
    expect(deriveRangeStatus(42.1, 36, 46)).toBe('within_range');
  });

  it('treats both bounds as inclusive, the way laboratories publish them', () => {
    expect(deriveRangeStatus(36, 36, 46)).toBe('within_range');
    expect(deriveRangeStatus(46, 36, 46)).toBe('within_range');
  });

  it('classifies values outside the bounds', () => {
    expect(deriveRangeStatus(34.8, 36, 46)).toBe('below_range');
    expect(deriveRangeStatus(47.9, 36, 46)).toBe('above_range');
  });

  it('is indeterminate with no value — never in-range by default', () => {
    expect(deriveRangeStatus(undefined, 36, 46)).toBe('indeterminate');
  });

  it('is indeterminate when no reference range was supplied', () => {
    expect(deriveRangeStatus(41, undefined, undefined)).toBe('indeterminate');
  });

  it('supports one-sided ranges', () => {
    expect(deriveRangeStatus(30, 36, undefined)).toBe('below_range');
    expect(deriveRangeStatus(40, 36, undefined)).toBe('within_range');
    expect(deriveRangeStatus(50, undefined, 46)).toBe('above_range');
    expect(deriveRangeStatus(40, undefined, 46)).toBe('within_range');
  });

  it('rejects non-finite values rather than plotting them', () => {
    expect(deriveRangeStatus(Number.NaN, 36, 46)).toBe('indeterminate');
    expect(deriveRangeStatus(Number.POSITIVE_INFINITY, 36, 46)).toBe('indeterminate');
  });
});

describe('hasReferenceRange', () => {
  it('is true when either bound is present', () => {
    expect(hasReferenceRange({ referenceMin: 36, referenceMax: 46 })).toBe(true);
    expect(hasReferenceRange({ referenceMin: 36, referenceMax: undefined })).toBe(true);
  });

  it('is false when the panel arrived without bounds', () => {
    expect(hasReferenceRange({ referenceMin: undefined, referenceMax: undefined })).toBe(false);
  });
});

describe('computeRangeGeometry', () => {
  it('returns null when there is nothing meaningful to plot', () => {
    expect(computeRangeGeometry(undefined, 36, 46)).toBeNull();
    expect(computeRangeGeometry(41, undefined, 46)).toBeNull();
    expect(computeRangeGeometry(41, 36, undefined)).toBeNull();
  });

  it('returns null for an inverted or zero-width range', () => {
    expect(computeRangeGeometry(41, 46, 36)).toBeNull();
    expect(computeRangeGeometry(41, 40, 40)).toBeNull();
  });

  it('puts the band inside the domain with padding on both sides', () => {
    const geometry = computeRangeGeometry(41, 36, 46);
    expect(geometry).not.toBeNull();
    expect(geometry!.bandStart).toBeGreaterThan(0);
    expect(geometry!.bandEnd).toBeLessThan(1);
    expect(geometry!.bandEnd).toBeGreaterThan(geometry!.bandStart);
  });

  it('places a mid-range value at the centre of the band', () => {
    const geometry = computeRangeGeometry(41, 36, 46);
    expect(geometry!.position).toBeCloseTo(0.5, 5);
  });

  it('keeps an out-of-range marker visible and strictly outside the band', () => {
    const below = computeRangeGeometry(30, 36, 46);
    expect(below!.position).toBeGreaterThan(0);
    expect(below!.position).toBeLessThan(below!.bandStart);

    const above = computeRangeGeometry(52, 36, 46);
    expect(above!.position).toBeLessThan(1);
    expect(above!.position).toBeGreaterThan(above!.bandEnd);
  });

  it('never returns a position outside the track', () => {
    for (const value of [-100, 0, 36, 41, 46, 1000]) {
      const geometry = computeRangeGeometry(value, 36, 46);
      expect(geometry!.position).toBeGreaterThanOrEqual(0);
      expect(geometry!.position).toBeLessThanOrEqual(1);
    }
  });
});

describe('formatValue', () => {
  it('formats to one decimal place so columns stay aligned', () => {
    expect(formatValue(42)).toBe('42.0');
    expect(formatValue(42.14)).toBe('42.1');
  });

  it('shows an em dash rather than a zero when there is no measurement', () => {
    expect(formatValue(undefined)).toBe('—');
    expect(formatValue(Number.NaN)).toBe('—');
  });
});
