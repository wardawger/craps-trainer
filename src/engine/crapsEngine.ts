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

  // Resolve come bets independently of phase. Each come bet is treated
  // per-bet based on whether it's fresh (number === null) or established:
  // a fresh come bet's first roll is its own mini come-out roll, while an
  // established come bet wins on its number and loses only on a 7.
  let newComeBets: typeof bets.comeBets;
  {
    const remaining: typeof bets.comeBets = [];
    for (const cb of bets.comeBets) {
      if (cb.number === null) {
        // Fresh come bet: this roll is its own personal come-out roll.
        if (total === 7 || total === 11) {
          bankrollReturn += cb.amount * 2;
          comeBetResults.push({ id: cb.id, result: 'win' });
        } else if (total === 2 || total === 3 || total === 12) {
          comeBetResults.push({ id: cb.id, result: 'lose' });
        } else {
          comeBetResults.push({ id: cb.id, result: 'moved_to_number', number: total as PointNumber });
          remaining.push({ ...cb, number: total as PointNumber });
        }
      } else {
        // Established come bet: wins on its own number, loses on any 7.
        if (cb.number === total) {
          const [num, den] = ODDS_PAYOUT[cb.number];
          const oddsWin = cb.odds > 0 ? cb.odds + (cb.odds * num) / den : 0;
          bankrollReturn += cb.amount * 2 + oddsWin;
          comeBetResults.push({ id: cb.id, result: 'win' });
        } else if (total === 7) {
          comeBetResults.push({ id: cb.id, result: 'lose' });
        } else {
          remaining.push(cb);
        }
      }
    }
    newComeBets = remaining;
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
