import type { BetState, PointNumber } from '../engine/types';
import type { BetSpot } from '../engine/tutorialEngine';
import tableBg from '../assets/table-bg.jpg';

interface TableProps {
  bets: BetState;
  point: PointNumber | null;
  recommendedSpot: BetSpot | null | undefined;
  onSpotClick: (spot: BetSpot, comeNumber?: PointNumber) => void;
}

const NUMBER_BOXES: PointNumber[] = [4, 5, 6, 8, 9, 10];

function highlightClass(active: boolean) {
  return active
    ? 'border-yellow-300 shadow-[0_0_10px_rgba(255,210,63,0.9)] bg-yellow-300/15'
    : 'border-yellow-500/60 bg-yellow-500/5 hover:bg-yellow-500/10';
}

export default function Table({ bets, point, recommendedSpot, onSpotClick }: TableProps) {
  const comeOnLine = bets.comeBets.find((cb) => cb.number === null);
  const comeNeedingOdds = bets.comeBets.find((cb) => cb.number !== null && cb.odds === 0);

  return (
    <div
      className="relative w-full rounded-lg overflow-hidden"
      style={{
        aspectRatio: '655 / 635',
        backgroundImage: `url(${tableBg})`,
        backgroundSize: '156.5% auto',
        backgroundPosition: '0% 0%',
      }}
    >
      <div className="absolute grid grid-cols-6 gap-[2%]" style={{ top: '20%', left: '38%', width: '60%', height: '14%' }}>
        {NUMBER_BOXES.map((n) => {
          const hasComeOdds = comeNeedingOdds?.number === n;
          return (
            <button
              key={n}
              type="button"
              className={`border-2 rounded ${highlightClass(hasComeOdds)}`}
              onClick={() => hasComeOdds && onSpotClick('come_odds', n)}
            />
          );
        })}
      </div>

      <button
        type="button"
        className={`absolute border-2 rounded ${highlightClass(recommendedSpot === 'come')}`}
        style={{ top: '41%', left: '23%', width: '64%', height: '9%' }}
        onClick={() => onSpotClick('come')}
      />

      <button
        type="button"
        className={`absolute border-2 rounded ${highlightClass(
          recommendedSpot === 'pass_line' || recommendedSpot === 'pass_line_odds'
        )}`}
        style={{ top: '68%', left: '23%', width: '64%', height: '8%' }}
        onClick={() => onSpotClick(bets.passLine ? 'pass_line_odds' : 'pass_line')}
      />

      <div
        className="absolute border-2 rounded-lg border-yellow-500/40 bg-yellow-500/5"
        style={{ top: '9%', left: '16%', width: '7.5%', height: '60%' }}
      />

      {point && (
        <div className="absolute top-2 right-2 bg-black/60 text-yellow-300 text-xs px-2 py-1 rounded">
          Point: {point}
        </div>
      )}

      {comeOnLine && (
        <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
          Come bet in transit — waiting for a number
        </div>
      )}
    </div>
  );
}
