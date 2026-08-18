import { describe, it, expect } from 'vitest';
import { getInstruction, checkMismatch } from './tutorialEngine';
import type { BetState } from './types';

const emptyBets: BetState = { passLine: null, comeBets: [] };

describe('getInstruction', () => {
  it('recommends the pass line bet on come-out with nothing placed', () => {
    const instruction = getInstruction('come_out', null, emptyBets, 10, 500);
    expect(instruction).toEqual({
      message: 'Place $10 on Pass Line',
      targetSpot: 'pass_line',
      recommendedAmount: 10,
    });
  });

  it('recommends pass line odds once the point is set', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 0 }, comeBets: [] };
    const instruction = getInstruction('point_on', 6, bets, 10, 500);
    expect(instruction).toEqual({
      message: 'Add $50 odds behind Pass Line 6',
      targetSpot: 'pass_line_odds',
      recommendedAmount: 50,
    });
  });

  it('recommends a come bet once pass line odds are working and fewer than 2 come bets exist', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 50 }, comeBets: [] };
    const instruction = getInstruction('point_on', 6, bets, 10, 500);
    expect(instruction).toEqual({
      message: 'Place $10 on Come',
      targetSpot: 'come',
      recommendedAmount: 10,
    });
  });

  it('recommends odds for a come bet that has moved to a number', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 0, number: 9 }],
    };
    const instruction = getInstruction('point_on', 6, bets, 10, 500);
    expect(instruction).toEqual({
      message: 'Add $40 odds behind Come 9',
      targetSpot: 'come_odds',
      recommendedAmount: 40,
      number: 9,
    });
  });

  it('reports fully set once pass line + 2 come bets are all working with odds', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [
        { id: 'c1', amount: 10, odds: 40, number: 9 },
        { id: 'c2', amount: 10, odds: 30, number: 4 },
      ],
    };
    const instruction = getInstruction('point_on', 6, bets, 10, 500);
    expect(instruction).toEqual({
      message: "You're fully set — roll away",
      targetSpot: null,
      recommendedAmount: 0,
    });
  });

  it('does not recommend a second come bet while one is already on the come line', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 0, number: null }],
    };
    const instruction = getInstruction('point_on', 6, bets, 10, 500);
    // No branch in the chain covers "a come bet is on the line, nothing to
    // do but roll" as a distinct case, so it falls through to the same
    // catch-all as being fully set. The important assertion is the fix
    // itself: it must NOT recommend placing another come bet.
    expect(instruction).toEqual({
      message: "You're fully set — roll away",
      targetSpot: null,
      recommendedAmount: 0,
    });
  });

  it('caps the recommended amount to the remaining bankroll', () => {
    const instruction = getInstruction('come_out', null, emptyBets, 10, 4);
    expect(instruction).toEqual({
      message: 'Place $4 on Pass Line',
      targetSpot: 'pass_line',
      recommendedAmount: 4,
    });
  });
});

describe('checkMismatch', () => {
  it('returns null when the placed bet matches the instruction', () => {
    const instruction = getInstruction('come_out', null, emptyBets, 10, 500)!;
    expect(checkMismatch(instruction, 'pass_line', 10)).toBeNull();
  });

  it('returns a correction message when the amount is wrong', () => {
    const instruction = getInstruction('come_out', null, emptyBets, 10, 500)!;
    expect(checkMismatch(instruction, 'pass_line', 25)).toBe(
      'Molly calls for $10 here, not $25'
    );
  });

  it('returns null when the placed spot is unrelated to the current instruction', () => {
    const instruction = getInstruction('come_out', null, emptyBets, 10, 500)!;
    expect(checkMismatch(instruction, 'come', 10)).toBeNull();
  });
});
