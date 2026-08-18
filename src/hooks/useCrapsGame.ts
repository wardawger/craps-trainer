import { useCallback, useState } from 'react';
import type { GameState, PointNumber } from '../engine/types';
import {
  placePassLine,
  placePassLineOdds,
  placeComeBet,
  placeComeOdds,
  resolveRoll,
} from '../engine/crapsEngine';
import {
  getInstruction,
  checkMismatch,
  type BetSpot,
  type TutorialInstruction,
} from '../engine/tutorialEngine';

export interface UseCrapsGame {
  state: GameState;
  instruction: TutorialInstruction | null;
  mismatchNote: string | null;
  shooterSummary: string | null;
  tutorialOn: boolean;
  selectedChip: number | null;
  setTutorialOn: (on: boolean) => void;
  selectChip: (amount: number) => void;
  placeBetOnSpot: (spot: BetSpot, comeNumber?: PointNumber) => void;
  roll: () => void;
}

export function useCrapsGame(startingBankroll: number, baseUnit: number): UseCrapsGame {
  const [state, setState] = useState<GameState>({
    phase: 'come_out',
    point: null,
    bankroll: startingBankroll,
    baseUnit,
    bets: { passLine: null, comeBets: [] },
    lastRoll: null,
  });
  const [tutorialOn, setTutorialOn] = useState(true);
  const [selectedChip, setSelectedChip] = useState<number | null>(null);
  const [mismatchNote, setMismatchNote] = useState<string | null>(null);
  const [shooterSummary, setShooterSummary] = useState<string | null>(null);

  const instruction = getInstruction(state.phase, state.point, state.bets, state.baseUnit, state.bankroll);

  const selectChip = useCallback((amount: number) => setSelectedChip(amount), []);

  const placeBetOnSpot = useCallback(
    (spot: BetSpot, comeNumber?: PointNumber) => {
      if (selectedChip === null || selectedChip > state.bankroll) return;
      const chip = selectedChip;

      let newBets = state.bets;
      if (spot === 'pass_line') newBets = placePassLine(state.bets, chip);
      if (spot === 'come') newBets = placeComeBet(state.bets, chip);
      if (spot === 'pass_line_odds') newBets = placePassLineOdds(state.bets, chip);
      if (spot === 'come_odds' && comeNumber) newBets = placeComeOdds(state.bets, comeNumber, chip);

      if (newBets === state.bets) {
        // Placement was a no-op (engine rejected it) — don't deduct bankroll
        // and don't show a mismatch note, since no bet actually landed.
        setSelectedChip(null);
        return;
      }

      setState((prev) => ({ ...prev, bets: newBets, bankroll: prev.bankroll - chip }));
      setMismatchNote(checkMismatch(instruction, spot, chip));
      setSelectedChip(null);
      setShooterSummary(null);
    },
    [selectedChip, state.bankroll, state.bets, instruction]
  );

  const roll = useCallback(() => {
    const dice: [number, number] = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
    const result = resolveRoll(state.phase, state.point, state.bets, dice);

    setState((prev) => ({
      ...prev,
      phase: result.newPhase,
      point: result.newPoint,
      bets: result.newBets,
      bankroll: prev.bankroll + result.bankrollReturn,
      lastRoll: dice,
    }));
    if (result.outcome.sevenOut) {
      setShooterSummary('Seven-out — shooter\'s run ends. New shooter coming up.');
    }
    setMismatchNote(null);
  }, [state.phase, state.point, state.bets]);

  return {
    state,
    instruction,
    mismatchNote,
    shooterSummary,
    tutorialOn,
    selectedChip,
    setTutorialOn,
    selectChip,
    placeBetOnSpot,
    roll,
  };
}
