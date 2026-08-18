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
      setState((prev) => {
        let newBets = prev.bets;
        if (spot === 'pass_line') newBets = placePassLine(prev.bets, chip);
        if (spot === 'come') newBets = placeComeBet(prev.bets, chip);
        if (spot === 'pass_line_odds') newBets = placePassLineOdds(prev.bets, chip);
        if (spot === 'come_odds' && comeNumber) newBets = placeComeOdds(prev.bets, comeNumber, chip);
        if (newBets === prev.bets) return prev;
        return { ...prev, bets: newBets, bankroll: prev.bankroll - chip };
      });
      setMismatchNote(checkMismatch(instruction, spot, chip));
      setSelectedChip(null);
      setShooterSummary(null);
    },
    [selectedChip, state.bankroll, instruction]
  );

  const roll = useCallback(() => {
    const dice: [number, number] = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
    setState((prev) => {
      const result = resolveRoll(prev.phase, prev.point, prev.bets, dice);
      if (result.outcome.sevenOut) {
        setShooterSummary('Seven-out — shooter\'s run ends. New shooter coming up.');
      }
      return {
        ...prev,
        phase: result.newPhase,
        point: result.newPoint,
        bets: result.newBets,
        bankroll: prev.bankroll + result.bankrollReturn,
        lastRoll: dice,
      };
    });
    setMismatchNote(null);
  }, []);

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
