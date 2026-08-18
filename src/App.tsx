import { useState } from 'react';
import SetupScreen from './components/SetupScreen';
import Table from './components/Table';
import ChipTray from './components/ChipTray';
import Dice from './components/Dice';
import TutorialBanner from './components/TutorialBanner';
import StatsBar from './components/StatsBar';
import { useCrapsGame } from './hooks/useCrapsGame';

function GameScreen({ startingBankroll, baseUnit }: { startingBankroll: number; baseUnit: number }) {
  const game = useCrapsGame(startingBankroll, baseUnit);
  const currentBet =
    (game.state.bets.passLine?.amount ?? 0) +
    (game.state.bets.passLine?.odds ?? 0) +
    game.state.bets.comeBets.reduce((sum, cb) => sum + cb.amount + cb.odds, 0);

  return (
    <div className="min-h-screen bg-neutral-900 text-white p-4 flex flex-col gap-3 max-w-xl mx-auto">
      <Table
        bets={game.state.bets}
        point={game.state.point}
        recommendedSpot={game.instruction?.targetSpot}
        onSpotClick={game.placeBetOnSpot}
      />

      <TutorialBanner
        instruction={game.instruction}
        mismatchNote={game.mismatchNote}
        shooterSummary={game.shooterSummary}
        enabled={game.tutorialOn}
      />

      <div className="flex justify-between items-center">
        <ChipTray selectedChip={game.selectedChip} onSelectChip={game.selectChip} />
        <Dice lastRoll={game.state.lastRoll} onRoll={game.roll} />
      </div>

      <StatsBar
        bankroll={game.state.bankroll}
        currentBet={currentBet}
        tutorialOn={game.tutorialOn}
        onToggleTutorial={game.setTutorialOn}
      />
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState<{ bankroll: number; baseUnit: number } | null>(null);

  if (!session) {
    return <SetupScreen onStart={(bankroll, baseUnit) => setSession({ bankroll, baseUnit })} />;
  }

  return <GameScreen startingBankroll={session.bankroll} baseUnit={session.baseUnit} />;
}
