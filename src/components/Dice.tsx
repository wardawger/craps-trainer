import { useEffect, useRef, useState } from 'react';

interface DiceProps {
  lastRoll: [number, number] | null;
  onRoll: () => void;
}

const PIPS: Record<number, string> = {
  1: '⚀',
  2: '⚁',
  3: '⚂',
  4: '⚃',
  5: '⚄',
  6: '⚅',
};

export default function Dice({ lastRoll, onRoll }: DiceProps) {
  const [rolling, setRolling] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleClick = () => {
    if (rolling) return;
    setRolling(true);
    timeoutRef.current = window.setTimeout(() => {
      onRoll();
      setRolling(false);
      timeoutRef.current = null;
    }, 400);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={rolling}
      className={`w-14 h-14 rounded-full bg-gradient-to-br from-red-500 to-red-900 flex items-center justify-center text-2xl text-white shadow-lg ${
        rolling ? 'animate-spin' : ''
      }`}
    >
      {lastRoll ? `${PIPS[lastRoll[0]]}${PIPS[lastRoll[1]]}` : '🎲'}
    </button>
  );
}
