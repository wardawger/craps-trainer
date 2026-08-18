const CHIP_VALUES = [1, 5, 10, 25, 100] as const;

const CHIP_COLORS: Record<(typeof CHIP_VALUES)[number], string> = {
  1: 'from-red-500 to-red-900',
  5: 'from-blue-500 to-blue-900',
  10: 'from-green-500 to-green-900',
  25: 'from-purple-500 to-purple-900',
  100: 'from-neutral-300 to-neutral-600',
};

interface ChipTrayProps {
  selectedChip: number | null;
  onSelectChip: (amount: number) => void;
}

export default function ChipTray({ selectedChip, onSelectChip }: ChipTrayProps) {
  return (
    <div className="flex gap-2">
      {CHIP_VALUES.map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onSelectChip(value)}
          className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-[10px] font-bold text-white bg-gradient-to-br ${CHIP_COLORS[value]} ${
            selectedChip === value ? 'border-yellow-300 scale-110' : 'border-white/80'
          } transition-transform`}
        >
          {value}
        </button>
      ))}
    </div>
  );
}
