import { describe, it, expect } from 'vitest';
import {
  placePassLine,
  placePassLineOdds,
  placeComeBet,
  placeComeOdds,
} from './crapsEngine';
import type { BetState } from './types';

const emptyBets: BetState = { passLine: null, comeBets: [] };

describe('placePassLine', () => {
  it('places a pass line bet with zero odds', () => {
    const result = placePassLine(emptyBets, 10);
    expect(result.passLine).toEqual({ amount: 10, odds: 0 });
  });

  it('does not overwrite an existing pass line bet', () => {
    const withBet = placePassLine(emptyBets, 10);
    const result = placePassLine(withBet, 25);
    expect(result.passLine).toEqual({ amount: 10, odds: 0 });
  });
});

describe('placePassLineOdds', () => {
  it('adds odds to an existing pass line bet', () => {
    const withBet = placePassLine(emptyBets, 10);
    const result = placePassLineOdds(withBet, 50);
    expect(result.passLine).toEqual({ amount: 10, odds: 50 });
  });

  it('does nothing if there is no pass line bet', () => {
    const result = placePassLineOdds(emptyBets, 50);
    expect(result.passLine).toBeNull();
  });

  it('does not overwrite existing odds', () => {
    const withOdds = placePassLineOdds(placePassLine(emptyBets, 10), 50);
    const result = placePassLineOdds(withOdds, 999);
    expect(result.passLine?.odds).toBe(50);
  });
});

describe('placeComeBet', () => {
  it('places a come bet on the come line with no number yet', () => {
    const result = placeComeBet(emptyBets, 10);
    expect(result.comeBets).toHaveLength(1);
    expect(result.comeBets[0]).toMatchObject({ amount: 10, odds: 0, number: null });
  });

  it('allows a second come bet', () => {
    const withOne = placeComeBet(emptyBets, 10);
    const result = placeComeBet(withOne, 10);
    expect(result.comeBets).toHaveLength(2);
  });

  it('refuses a third come bet', () => {
    const withTwo = placeComeBet(placeComeBet(emptyBets, 10), 10);
    const result = placeComeBet(withTwo, 10);
    expect(result.comeBets).toHaveLength(2);
  });

  it('assigns each come bet a unique id', () => {
    const result = placeComeBet(placeComeBet(emptyBets, 10), 10);
    expect(result.comeBets[0].id).not.toBe(result.comeBets[1].id);
  });
});

describe('placeComeOdds', () => {
  it('adds odds to the come bet on the given number', () => {
    let bets = placeComeBet(emptyBets, 10);
    bets = {
      ...bets,
      comeBets: [{ ...bets.comeBets[0], number: 6 }],
    };
    const result = placeComeOdds(bets, 6, 50);
    expect(result.comeBets[0].odds).toBe(50);
  });

  it('does not affect come bets on a different number', () => {
    let bets = placeComeBet(emptyBets, 10);
    bets = {
      ...bets,
      comeBets: [{ ...bets.comeBets[0], number: 6 }],
    };
    const result = placeComeOdds(bets, 8, 40);
    expect(result.comeBets[0].odds).toBe(0);
  });
});
