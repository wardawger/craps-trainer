import type { TutorialInstruction } from '../engine/tutorialEngine';

interface TutorialBannerProps {
  instruction: TutorialInstruction | null;
  mismatchNote: string | null;
  shooterSummary: string | null;
  enabled: boolean;
}

export default function TutorialBanner({ instruction, mismatchNote, shooterSummary, enabled }: TutorialBannerProps) {
  if (!enabled) return null;

  return (
    <div className="bg-black/50 border border-yellow-500 rounded px-3 py-2 text-sm text-center text-white">
      {shooterSummary && <div className="text-yellow-300 mb-1">{shooterSummary}</div>}
      {instruction && <div>💡 {instruction.message}</div>}
      {mismatchNote && <div className="text-orange-300 mt-1 text-xs">{mismatchNote}</div>}
    </div>
  );
}
