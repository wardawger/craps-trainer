import { describe, it, expect } from 'vitest';
import {
  placePassLine,
  placePassLineOdds,
  placeComeBet,
  placeComeOdds,
  resolveRoll,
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

  it('allows a second come bet once the first has moved off the come line', () => {
    const withOne = placeComeBet(emptyBets, 10);
    const firstOnNumber: BetState = {
      ...withOne,
      comeBets: [{ ...withOne.comeBets[0], number: 6 }],
    };
    const result = placeComeBet(firstOnNumber, 10);
    expect(result.comeBets).toHaveLength(2);
  });

  it('refuses a third come bet', () => {
    const withOne = placeComeBet(emptyBets, 10);
    const firstOnNumber: BetState = {
      ...withOne,
      comeBets: [{ ...withOne.comeBets[0], number: 6 }],
    };
    const withTwo = placeComeBet(firstOnNumber, 10);
    const secondOnNumber: BetState = {
      ...withTwo,
      comeBets: [withTwo.comeBets[0], { ...withTwo.comeBets[1], number: 9 }],
    };
    const result = placeComeBet(secondOnNumber, 10);
    expect(result.comeBets).toHaveLength(2);
  });

  it('assigns each come bet a unique id', () => {
    const withOne = placeComeBet(emptyBets, 10);
    const firstOnNumber: BetState = {
      ...withOne,
      comeBets: [{ ...withOne.comeBets[0], number: 6 }],
    };
    const result = placeComeBet(firstOnNumber, 10);
    expect(result.comeBets[0].id).not.toBe(result.comeBets[1].id);
  });

  it('refuses a second come bet while the first is still on the come line (number: null)', () => {
    const withOneOnLine = placeComeBet(emptyBets, 10);
    expect(withOneOnLine.comeBets).toHaveLength(1);
    expect(withOneOnLine.comeBets[0].number).toBeNull();

    const result = placeComeBet(withOneOnLine, 10);
    expect(result.comeBets).toHaveLength(1);
    expect(result).toBe(withOneOnLine);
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

describe('resolveRoll — come-out phase', () => {
  it('wins the pass line on a come-out 7', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 0 }, comeBets: [] };
    const result = resolveRoll('come_out', null, bets, [4, 3]);
    expect(result.outcome.passLineResult).toBe('win');
    expect(result.bankrollReturn).toBe(20);
    expect(result.newBets.passLine).toBeNull();
    expect(result.newPhase).toBe('come_out');
  });

  it('wins the pass line on a come-out 11', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 0 }, comeBets: [] };
    const result = resolveRoll('come_out', null, bets, [5, 6]);
    expect(result.outcome.passLineResult).toBe('win');
    expect(result.bankrollReturn).toBe(20);
  });

  it('loses the pass line on come-out 2, 3, or 12', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 0 }, comeBets: [] };
    for (const roll of [[1, 1], [1, 2], [6, 6]] as [number, number][]) {
      const result = resolveRoll('come_out', null, bets, roll);
      expect(result.outcome.passLineResult).toBe('lose');
      expect(result.bankrollReturn).toBe(0);
      expect(result.newBets.passLine).toBeNull();
    }
  });

  it('sets the point on 4/5/6/8/9/10 and moves to point_on', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 0 }, comeBets: [] };
    const result = resolveRoll('come_out', null, bets, [4, 2]);
    expect(result.outcome.passLineResult).toBe('point_set');
    expect(result.newPhase).toBe('point_on');
    expect(result.newPoint).toBe(6);
    expect(result.newBets.passLine).toEqual({ amount: 10, odds: 0 });
  });
});

describe('resolveRoll — point_on phase', () => {
  it('wins pass line + odds when the point repeats (point 6, 6:5 odds)', () => {
    const bets: BetState = { passLine: { amount: 10, odds: 50 }, comeBets: [] };
    const result = resolveRoll('point_on', 6, bets, [3, 3]);
    expect(result.outcome.passLineResult).toBe('win');
    expect(result.outcome.pointMade).toBe(true);
    // stake back (20) + odds stake back and win (50 + 50*6/5 = 110) = 130
    expect(result.bankrollReturn).toBe(130);
    expect(result.newPhase).toBe('come_out');
    expect(result.newPoint).toBeNull();
  });

  it('sevens out, losing pass line and established come bet, while a fresh come bet wins its own come-out', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [
        { id: 'c1', amount: 10, odds: 40, number: 9 },
        { id: 'c2', amount: 10, odds: 0, number: null },
      ],
    };
    const result = resolveRoll('point_on', 6, bets, [4, 3]);
    expect(result.outcome.sevenOut).toBe(true);
    expect(result.outcome.passLineResult).toBe('lose');
    expect(result.outcome.comeBetResults).toEqual([
      { id: 'c1', result: 'lose' },
      { id: 'c2', result: 'win' },
    ]);
    // pass line loses (0), c1 (established) loses (0), c2 (fresh) wins its own come-out on 7: 10*2 = 20
    expect(result.bankrollReturn).toBe(20);
    expect(result.newBets).toEqual({ passLine: null, comeBets: [] });
    expect(result.newPhase).toBe('come_out');
    expect(result.newPoint).toBeNull();
  });

  it('wins a come bet whose number is rolled (number 9, 3:2 odds)', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 40, number: 9 }],
    };
    const result = resolveRoll('point_on', 6, bets, [5, 4]);
    expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'win' }]);
    // stake back (20) + odds stake back and win (40 + 40*3/2 = 100) = 120
    expect(result.bankrollReturn).toBe(120);
    expect(result.newBets.comeBets).toHaveLength(0);
  });

  it('moves a come bet on the come line to a number when a point number is rolled', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 0, number: null }],
    };
    const result = resolveRoll('point_on', 6, bets, [5, 4]);
    expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'moved_to_number', number: 9 }]);
    expect(result.newBets.comeBets[0]).toEqual({ id: 'c1', amount: 10, odds: 0, number: 9 });
    expect(result.bankrollReturn).toBe(0);
  });

  it('leaves come bets already on a number untouched when a non-matching, non-7 total is rolled', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 40, number: 9 }],
    };
    // total 4 while come bet is on 9 and point is 6 — nothing resolves
    const result = resolveRoll('point_on', 6, bets, [1, 3]);
    expect(result.outcome.comeBetResults).toEqual([]);
    expect(result.newBets.comeBets[0]).toEqual({ id: 'c1', amount: 10, odds: 40, number: 9 });
  });

  it('resolves a come bet on the same number as the point when the point repeats (both win)', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 50, number: 6 }],
    };
    const result = resolveRoll('point_on', 6, bets, [3, 3]);
    expect(result.outcome.passLineResult).toBe('win');
    expect(result.outcome.pointMade).toBe(true);
    expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'win' }]);
    // pass line: 20 + (50 + 50*6/5) = 130; come bet: 20 + (50 + 50*6/5) = 130; total 260
    expect(result.bankrollReturn).toBe(260);
    expect(result.newBets.comeBets).toHaveLength(0);
  });

  it('moves a come-line bet (number: null) to the point number when the point repeats (pass line wins, come bet just moves)', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 0, number: null }],
    };
    const result = resolveRoll('point_on', 6, bets, [3, 3]);
    expect(result.outcome.passLineResult).toBe('win');
    expect(result.outcome.pointMade).toBe(true);
    expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'moved_to_number', number: 6 }]);
    expect(result.newBets.comeBets[0]).toEqual({ id: 'c1', amount: 10, odds: 0, number: 6 });
    // only the pass line wins here: stake back (20) + odds (50 + 50*6/5 = 110) = 130
    expect(result.bankrollReturn).toBe(130);
  });

  it('wins a fresh come bet (number: null) on its own mini come-out roll of 7 (even though the pass line sevens out)', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 0, number: null }],
    };
    const result = resolveRoll('point_on', 6, bets, [4, 3]);
    expect(result.outcome.sevenOut).toBe(true);
    expect(result.outcome.passLineResult).toBe('lose');
    expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'win' }]);
    expect(result.newBets.comeBets).toHaveLength(0);
    // pass line loses (0) + fresh come bet has no odds: stake back + win = 10 * 2 = 20
    expect(result.bankrollReturn).toBe(20);
  });

  it('wins a fresh come bet (number: null) on its own mini come-out roll of 11', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 0, number: null }],
    };
    const result = resolveRoll('point_on', 6, bets, [5, 6]);
    expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'win' }]);
    expect(result.newBets.comeBets).toHaveLength(0);
    // 11 doesn't affect the pass line while point is on, so bankroll is just the come bet's win: 10 * 2 = 20
    expect(result.bankrollReturn).toBe(20);
  });

  it('loses a fresh come bet (number: null) on its own mini come-out roll of 2, 3, or 12', () => {
    for (const roll of [[1, 1], [1, 2], [6, 6]] as [number, number][]) {
      const bets: BetState = {
        passLine: { amount: 10, odds: 50 },
        comeBets: [{ id: 'c1', amount: 10, odds: 0, number: null }],
      };
      const result = resolveRoll('point_on', 6, bets, roll);
      expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'lose' }]);
      expect(result.newBets.comeBets).toHaveLength(0);
      expect(result.bankrollReturn).toBe(0);
    }
  });
});

describe('resolveRoll — come bets resolve independently of phase', () => {
  it('resolves a carried-over come bet number during a come-out roll (wins on its number)', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 0 },
      comeBets: [{ id: 'c1', amount: 10, odds: 40, number: 9 }],
    };
    const result = resolveRoll('come_out', null, bets, [5, 4]);
    expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'win' }]);
    // come bet: stake back (20) + odds (40 + 40*3/2 = 100) = 120
    expect(result.bankrollReturn).toBe(120);
    expect(result.newBets.comeBets).toHaveLength(0);
  });

  it('loses a carried-over come bet on a come-out natural 7 without treating it as a seven-out', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 0 },
      comeBets: [{ id: 'c1', amount: 10, odds: 40, number: 9 }],
    };
    const result = resolveRoll('come_out', null, bets, [4, 3]);
    expect(result.outcome.passLineResult).toBe('win');
    expect(result.outcome.sevenOut).toBe(false);
    expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'lose' }]);
    expect(result.newBets.comeBets).toHaveLength(0);
    // pass line wins (20), come bet loses (0 return, stake already gone)
    expect(result.bankrollReturn).toBe(20);
  });

  it('still marks sevenOut true and loses come bets on a real point-on seven-out', () => {
    const bets: BetState = {
      passLine: { amount: 10, odds: 50 },
      comeBets: [{ id: 'c1', amount: 10, odds: 40, number: 9 }],
    };
    const result = resolveRoll('point_on', 6, bets, [4, 3]);
    expect(result.outcome.sevenOut).toBe(true);
    expect(result.outcome.passLineResult).toBe('lose');
    expect(result.outcome.comeBetResults).toEqual([{ id: 'c1', result: 'lose' }]);
    expect(result.bankrollReturn).toBe(0);
    expect(result.newBets).toEqual({ passLine: null, comeBets: [] });
  });
});
