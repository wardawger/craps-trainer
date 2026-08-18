import type { BetState, GamePhase, PointNumber } from './types';
import { maxOdds } from './odds';

export type BetSpot = 'pass_line' | 'come' | 'pass_line_odds' | 'come_odds';

export interface TutorialInstruction {
  message: string;
  targetSpot: BetSpot | null;
  recommendedAmount: number;
  number?: PointNumber;
}

export function getInstruction(
  phase: GamePhase,
  point: PointNumber | null,
  bets: BetState,
  baseUnit: number,
  bankroll: number
): TutorialInstruction | null {
  const cap = (amount: number) => Math.min(amount, bankroll);

  if (phase === 'come_out' && !bets.passLine) {
    return {
      message: `Place $${cap(baseUnit)} on Pass Line`,
      targetSpot: 'pass_line',
      recommendedAmount: cap(baseUnit),
    };
  }

  if (phase === 'point_on' && bets.passLine && bets.passLine.odds === 0) {
    const odds = maxOdds(point as PointNumber, baseUnit);
    return {
      message: `Add $${cap(odds)} odds behind Pass Line ${point}`,
      targetSpot: 'pass_line_odds',
      recommendedAmount: cap(odds),
    };
  }

  const comeNeedingOdds = bets.comeBets.find((cb) => cb.number !== null && cb.odds === 0);
  if (phase === 'point_on' && comeNeedingOdds) {
    const odds = maxOdds(comeNeedingOdds.number as PointNumber, baseUnit);
    return {
      message: `Add $${cap(odds)} odds behind Come ${comeNeedingOdds.number}`,
      targetSpot: 'come_odds',
      recommendedAmount: cap(odds),
      number: comeNeedingOdds.number as PointNumber,
    };
  }

  const comeOnLine = bets.comeBets.some((cb) => cb.number === null);
  if (phase === 'point_on' && bets.comeBets.length < 2 && !comeOnLine) {
    return {
      message: `Place $${cap(baseUnit)} on Come`,
      targetSpot: 'come',
      recommendedAmount: cap(baseUnit),
    };
  }

  if (phase === 'point_on') {
    return {
      message: "You're fully set — roll away",
      targetSpot: null,
      recommendedAmount: 0,
    };
  }

  return null;
}

export function checkMismatch(
  instruction: TutorialInstruction | null,
  placedSpot: BetSpot,
  placedAmount: number
): string | null {
  if (!instruction || instruction.targetSpot !== placedSpot) return null;
  if (placedAmount !== instruction.recommendedAmount) {
    return `Molly calls for $${instruction.recommendedAmount} here, not $${placedAmount}`;
  }
  return null;
}
