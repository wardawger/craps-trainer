// src/engine/odds.test.ts
import { describe, it, expect } from 'vitest';
import { maxOdds, ODDS_PAYOUT } from './odds';

describe('maxOdds', () => {
  it('uses 3x on 4 and 10', () => {
    expect(maxOdds(4, 10)).toBe(30);
    expect(maxOdds(10, 10)).toBe(30);
  });

  it('uses 4x on 5 and 9', () => {
    expect(maxOdds(5, 10)).toBe(40);
    expect(maxOdds(9, 10)).toBe(40);
  });

  it('uses 5x on 6 and 8', () => {
    expect(maxOdds(6, 10)).toBe(50);
    expect(maxOdds(8, 10)).toBe(50);
  });
});

describe('ODDS_PAYOUT', () => {
  it('pays true odds for every point number', () => {
    expect(ODDS_PAYOUT[4]).toEqual([2, 1]);
    expect(ODDS_PAYOUT[10]).toEqual([2, 1]);
    expect(ODDS_PAYOUT[5]).toEqual([3, 2]);
    expect(ODDS_PAYOUT[9]).toEqual([3, 2]);
    expect(ODDS_PAYOUT[6]).toEqual([6, 5]);
    expect(ODDS_PAYOUT[8]).toEqual([6, 5]);
  });
});
