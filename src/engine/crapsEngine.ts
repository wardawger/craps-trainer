import type { BetState, PointNumber } from './types';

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
