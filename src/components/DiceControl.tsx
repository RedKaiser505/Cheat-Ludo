import React, { useEffect, useState } from 'react';
import { PLAYER_PALETTES, PlayerColor } from '../game/types';

interface DiceControlProps {
  value: number;
  rolling: boolean;
  canRoll: boolean;
  activeColor: PlayerColor;
  onRoll: () => void;
  size?: 'sm' | 'md' | 'lg';
  hintText?: string;
}

const PIP_LAYOUTS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

export const DiceControl: React.FC<DiceControlProps> = ({
  value,
  rolling,
  canRoll,
  activeColor,
  onRoll,
  size = 'md',
  hintText,
}) => {
  const [displayFace, setDisplayFace] = useState(value);

  useEffect(() => {
    if (!rolling) {
      setDisplayFace(value);
      return;
    }
    const id = window.setInterval(() => {
      setDisplayFace((prev) => ((prev + Math.floor(Math.random() * 5)) % 6) + 1);
    }, 65);
    return () => window.clearInterval(id);
  }, [rolling, value]);

  const sizeClass =
    size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-20 h-20' : 'w-16 h-16';
  const palette = PLAYER_PALETTES[activeColor];
  const pips = PIP_LAYOUTS[Math.min(6, Math.max(1, displayFace))];

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onRoll}
        disabled={!canRoll}
        aria-label={canRoll ? 'Roll dice' : `Dice shows ${value}`}
        className={[
          'relative rounded-2xl p-2 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C39E63]',
          canRoll
            ? 'cursor-pointer active:scale-95 hover:-translate-y-0.5'
            : 'cursor-default opacity-90',
        ].join(' ')}
        style={{
          background: canRoll
            ? `linear-gradient(145deg, ${palette.primary}38, rgba(36,22,15,0.85))`
            : 'rgba(36,22,15,0.55)',
          border: `1.5px solid ${canRoll ? '#C39E63' : 'rgba(195,158,99,0.22)'}`,
          boxShadow: canRoll ? `0 8px 20px rgba(0,0,0,0.45)` : 'inset 0 1px 4px rgba(0,0,0,0.35)',
        }}
      >
        <div
          className={[
            'ivory-die relative flex items-center justify-center rounded-xl',
            sizeClass,
            rolling ? 'animate-die-tumble' : '',
          ].join(' ')}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
            {pips.map(([cx, cy], idx) => (
              <g key={idx}>
                <circle
                  cx={cx}
                  cy={cy + 1.5}
                  r={displayFace === 1 ? 11 : 8.5}
                  fill="rgba(255,255,255,0.55)"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={displayFace === 1 ? 11 : 8.5}
                  fill={displayFace === 1 || displayFace === 6 ? '#7F2017' : '#24160F'}
                />
              </g>
            ))}
          </svg>
        </div>
      </button>

      {hintText ? (
        <span className="text-xs font-medium text-[#DFCEB2] whitespace-nowrap select-none">
          {hintText}
        </span>
      ) : null}
    </div>
  );
};
