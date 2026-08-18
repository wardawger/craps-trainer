import { useState } from 'react';

interface SetupScreenProps {
  onStart: (bankroll: number, baseUnit: number) => void;
}

export default function SetupScreen({ onStart }: SetupScreenProps) {
  const [bankroll, setBankroll] = useState(500);
  const [baseUnit, setBaseUnit] = useState(10);

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-900 text-white">
      <form
        className="bg-neutral-800 rounded-lg p-8 w-80 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (bankroll > 0 && baseUnit > 0) {
            onStart(bankroll, baseUnit);
          }
        }}
      >
        <h1 className="text-xl font-semibold text-yellow-400">3-Point Molly Trainer</h1>

        <label className="flex flex-col gap-1 text-sm">
          Starting bankroll
          <input
            type="number"
            min={1}
            value={bankroll}
            onChange={(e) => setBankroll(Number(e.target.value))}
            className="bg-neutral-700 rounded px-3 py-2"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Base bet unit
          <input
            type="number"
            min={1}
            value={baseUnit}
            onChange={(e) => setBaseUnit(Number(e.target.value))}
            className="bg-neutral-700 rounded px-3 py-2"
          />
        </label>

        <button
          type="submit"
          className="bg-yellow-500 text-black font-semibold rounded py-2 mt-2 hover:bg-yellow-400"
        >
          Start Session
        </button>
      </form>
    </div>
  );
}
