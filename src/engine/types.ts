export type PointNumber = 4 | 5 | 6 | 8 | 9 | 10;

export type GamePhase = 'come_out' | 'point_on';

export interface PassLineBet {
  amount: number;
  odds: number;
}

export interface ComeBet {
  id: string;
  amount: number;
  odds: number;
  number: PointNumber | null;
}

export interface BetState {
  passLine: PassLineBet | null;
  comeBets: ComeBet[];
}

export interface GameState {
  phase: GamePhase;
  point: PointNumber | null;
  bankroll: number;
  baseUnit: number;
  bets: BetState;
  lastRoll: [number, number] | null;
}
