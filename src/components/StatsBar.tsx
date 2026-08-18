interface StatsBarProps {
  bankroll: number;
  currentBet: number;
  tutorialOn: boolean;
  onToggleTutorial: (on: boolean) => void;
}

export default function StatsBar({ bankroll, currentBet, tutorialOn, onToggleTutorial }: StatsBarProps) {
  return (
    <div className="flex justify-between items-center text-sm text-white/90 px-1">
      <span>Bankroll: ${bankroll.toFixed(2)}</span>
      <span>Bet: ${currentBet.toFixed(2)}</span>
      <label className="flex items-center gap-2 text-xs">
        Tutorial
        <input
          type="checkbox"
          checked={tutorialOn}
          onChange={(e) => onToggleTutorial(e.target.checked)}
        />
      </label>
    </div>
  );
}
