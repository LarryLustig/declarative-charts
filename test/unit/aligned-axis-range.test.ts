import { describe, it, expect } from 'vitest';
import { alignedAxisRange, niceStepAtLeast } from '../../src/chart-utils';

/**
 * The range chosen for a second value axis.
 *
 * It is not free to pick ticks: the grid lines belong to the first axis, and
 * the second has to choose a range that puts round numbers on them. Every
 * assertion here is some form of "the data fits, and the steps are countable".
 */

/** The tick values a range implies when divided into `intervals` equal parts. */
const steps = (range: { min: number; max: number }, intervals: number) =>
  Array.from({ length: intervals + 1 }, (_, i) =>
    Number((range.min + ((range.max - range.min) * i) / intervals).toPrecision(12)));

describe('niceStepAtLeast', () => {
  it.each([
    [0.174, 0.2], [0.2, 0.2], [0.21, 0.25], [0.26, 0.5], [0.6, 1],
    [1, 1], [3, 5], [7, 10], [268, 500], [0.0026, 0.005]
  ])('%f rounds up to %f', (rough, expected) => {
    expect(niceStepAtLeast(rough)).toBeCloseTo(expected, 12);
  });

  it('never rounds down, which would leave the last interval short of the data', () => {
    for (const rough of [0.11, 1.01, 2.01, 2.6, 5.5, 99, 0.00031]) {
      expect(niceStepAtLeast(rough)).toBeGreaterThanOrEqual(rough);
    }
  });

  it('survives the floating-point residue of an exact division', () => {
    // 0.6 / 3 is 0.19999999999999998 and 0.2 / 0.1 is 2.0000000000000004.
    expect(niceStepAtLeast(0.6 / 3)).toBeCloseTo(0.2, 12);
  });

  it('returns something usable for zero, negative and non-finite input', () => {
    for (const rough of [0, -3, NaN, Infinity]) expect(niceStepAtLeast(rough)).toBe(1);
  });
});

describe('alignedAxisRange', () => {
  it('a pareto share on five intervals: 0.87 becomes 0 to 1', () => {
    const range = alignedAxisRange({ min: 0, max: 0.87 }, 5);
    expect(range).toEqual({ min: 0, max: 1 });
    expect(steps(range, 5)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
  });

  it('four intervals use quarters: 0 to 100 in steps of 25', () => {
    expect(steps(alignedAxisRange({ min: 0, max: 92 }, 4), 4)).toEqual([0, 25, 50, 75, 100]);
  });

  it('always covers the data', () => {
    for (const intervals of [2, 3, 4, 5, 6, 8, 10]) {
      for (const max of [0.013, 0.31, 1, 7, 42, 99, 101, 1340, 250000]) {
        for (const min of [0, -max / 3, -max * 2]) {
          const range = alignedAxisRange({ min, max }, intervals);
          expect(range.min).toBeLessThanOrEqual(min + 1e-9);
          expect(range.max).toBeGreaterThanOrEqual(max - 1e-9);
        }
      }
    }
  });

  it('starts an all-positive axis at zero, as the first axis does', () => {
    expect(alignedAxisRange({ min: 40, max: 90 }, 5).min).toBe(0);
  });

  it('snaps a negative lower bound to a step, so zero is a tick', () => {
    const range = alignedAxisRange({ min: -12, max: 30 }, 5);
    expect(steps(range, 5)).toContain(0);
    expect(range.min).toBeLessThanOrEqual(-12);
    expect(range.max).toBeGreaterThanOrEqual(30);
  });

  it('keeps both stated bounds exactly, round or not', () => {
    expect(alignedAxisRange({ min: 0, max: 5 }, 5, 0.13, 0.91)).toEqual({ min: 0.13, max: 0.91 });
  });

  it('keeps a stated minimum and rounds the top', () => {
    const range = alignedAxisRange({ min: 0, max: 87 }, 5, 50);
    expect(range.min).toBe(50);
    expect(range.max).toBeGreaterThanOrEqual(87);
    expect(steps(range, 5)).toEqual([50, 60, 70, 80, 90, 100]);
  });

  it('keeps a stated maximum and rounds the bottom', () => {
    const range = alignedAxisRange({ min: -7, max: 80 }, 5, undefined, 100);
    expect(range.max).toBe(100);
    expect(range.min).toBeLessThanOrEqual(-7);
  });

  it('gives an empty or flat extent a real span rather than a zero-width axis', () => {
    for (const extent of [{ min: 0, max: 0 }, { min: Infinity, max: -Infinity }, { min: NaN, max: NaN }]) {
      const range = alignedAxisRange(extent, 5);
      expect(range.max).toBeGreaterThan(range.min);
      expect(Number.isFinite(range.min) && Number.isFinite(range.max)).toBe(true);
    }
  });

  it('does not accept stated bounds given the wrong way round', () => {
    const range = alignedAxisRange({ min: 0, max: 1 }, 5, 10, 2);
    expect(range.max).toBeGreaterThan(range.min);
  });
});
