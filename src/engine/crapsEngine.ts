import type { BetState, PointNumber, GamePhase } from './types';
import { ODDS_PAYOUT } from './odds';

export function placePassLine(bets: BetState, amount: number): BetState {
  if (bets.passLine) return bets;
  return { ...bets, passLine: { amount, odds: 0 } };
}

export function placePassLineOdds(bets: BetState, amount: number): BetState {
  if (!bets.passLine || bets.passLine.odds > 0) return bets;
  return { ...bets, passLine: { ...bets.passLine, odds: amount } };
}

export function placeComeBet(bets: BetState, amount: number): BetState {
  if (bets.comeBets.length >= 2) return bets;
  if (bets.comeBets.some((cb) => cb.number === null)) return bets;
  const id = `come-${bets.comeBets.length}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return { ...bets, comeBets: [...bets.comeBets, { id, amount, odds: 0, number: null }] };
}

export function placeComeOdds(bets: BetState, number: PointNumber, amount: number): BetState {
  return {
    ...bets,
    comeBets: bets.comeBets.map((cb) =>
      cb.number === number && cb.odds === 0 ? { ...cb, odds: amount } : cb
    ),
  };
}

export interface RollOutcome {
  roll: [number, number];
  total: number;
  passLineResult: 'win' | 'lose' | 'point_set' | 'none';
  comeBetResults: Array<{ id: string; result: 'win' | 'lose' | 'moved_to_number'; number?: PointNumber }>;
  sevenOut: boolean;
  pointMade: boolean;
}

export interface ResolveRollResult {
  outcome: RollOutcome;
  newBets: BetState;
  newPhase: GamePhase;
  newPoint: PointNumber | null;
  bankrollReturn: number;
}

const POINT_NUMBERS: PointNumber[] = [4, 5, 6, 8, 9, 10];

export function resolveRoll(
  phase: GamePhase,
  point: PointNumber | null,
  bets: BetState,
  roll: [number, number]
): ResolveRollResult {
  const total = roll[0] + roll[1];
  let bankrollReturn = 0;
  let newPassLine = bets.passLine;
  let passLineResult: RollOutcome['passLineResult'] = 'none';
  let sevenOut = false;
  let pointMade = false;
  let newPhase = phase;
  let newPoint = point;
  const comeBetResults: RollOutcome['comeBetResults'] = [];

  // Resolve come bets independently of phase: a 7 always kills live come
  // bets, a matching number always wins, and a come-line bet always moves
  // onto a point number — none of this depends on come-out vs. point-on.
  let newComeBets: typeof bets.comeBets;
  if (total === 7) {
    comeBetResults.push(...bets.comeBets.map((cb) => ({ id: cb.id, result: 'lose' as const })));
    newComeBets = [];
  } else {
    const remaining: typeof bets.comeBets = [];
    for (const cb of bets.comeBets) {
      if (cb.number === total) {
        const [num, den] = ODDS_PAYOUT[total as PointNumber];
        const oddsWin = cb.odds > 0 ? cb.odds + (cb.odds * num) / den : 0;
        bankrollReturn += cb.amount * 2 + oddsWin;
        comeBetResults.push({ id: cb.id, result: 'win' });
      } else {
        remaining.push(cb);
      }
    }
    if ((POINT_NUMBERS as number[]).includes(total)) {
      newComeBets = remaining.map((cb) => {
        if (cb.number === null) {
          comeBetResults.push({ id: cb.id, result: 'moved_to_number', number: total as PointNumber });
          return { ...cb, number: total as PointNumber };
        }
        return cb;
      });
    } else {
      newComeBets = remaining;
    }
  }

  if (phase === 'come_out') {
    if (total === 7 || total === 11) {
      if (newPassLine) {
        bankrollReturn += newPassLine.amount * 2;
        passLineResult = 'win';
        newPassLine = null;
      }
    } else if (total === 2 || total === 3 || total === 12) {
      if (newPassLine) {
        passLineResult = 'lose';
        newPassLine = null;
      }
    } else {
      newPoint = total as PointNumber;
      newPhase = 'point_on';
      passLineResult = 'point_set';
    }
  } else {
    if (total === point) {
      if (newPassLine) {
        const [num, den] = ODDS_PAYOUT[point];
        const oddsWin = newPassLine.odds > 0 ? newPassLine.odds + (newPassLine.odds * num) / den : 0;
        bankrollReturn += newPassLine.amount * 2 + oddsWin;
        passLineResult = 'win';
        newPassLine = null;
      }
      pointMade = true;
      newPhase = 'come_out';
      newPoint = null;
    } else if (total === 7) {
      sevenOut = true;
      if (newPassLine) {
        passLineResult = 'lose';
        newPassLine = null;
      }
      newPhase = 'come_out';
      newPoint = null;
    }
  }

  return {
    outcome: { roll, total, passLineResult, comeBetResults, sevenOut, pointMade },
    newBets: { passLine: newPassLine, comeBets: newComeBets },
    newPhase,
    newPoint,
    bankrollReturn,
  };
}
