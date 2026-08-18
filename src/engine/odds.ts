import type { PointNumber } from './types';

const ODDS_MULTIPLE: Record<PointNumber, number> = {
  4: 3,
  10: 3,
  5: 4,
  9: 4,
  6: 5,
  8: 5,
};

export const ODDS_PAYOUT: Record<PointNumber, [number, number]> = {
  4: [2, 1],
  10: [2, 1],
  5: [3, 2],
  9: [3, 2],
  6: [6, 5],
  8: [6, 5],
};

export function maxOdds(point: PointNumber, baseUnit: number): number {
  return ODDS_MULTIPLE[point] * baseUnit;
}
