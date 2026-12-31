import React from 'react';
import { Bot, User } from 'lucide-react';
import { HOME_GOAL_POS } from '../game/board';
import { PLAYER_PALETTES, Player, PlayerColor } from '../game/types';

interface PlayerTrayProps {
  player: Player;
  isActive: boolean;
  statusText?: string;
  onCornerPress?: (cornerColor: PlayerColor) => void;
  compact?: boolean;
}

export const PlayerTray: React.FC<PlayerTrayProps> = ({
  player,
  isActive,
  statusText,
  onCornerPress,
  compact = false,
}) => {
  const palette = PLAYER_PALETTES[player.color];
  const homeCount = player.tokens.filter((t) => t === HOME_GOAL_POS).length;

  return (
    <div
      className={[
        'relative flex items-center justify-between gap-2.5 rounded-xl px-3 transition-colors duration-150',
        compact ? 'py-2' : 'py-2.5',
      ].join(' ')}
      style={{
        background: isActive
          ? 'linear-gradient(135deg, rgba(64, 39, 25, 0.96) 0%, rgba(42, 25, 16, 0.96) 100%)'
          : 'rgba(30, 18, 12, 0.72)',
        border: `1px solid ${isActive ? '#C39E63' : 'rgba(195, 158, 99, 0.16)'}`,
        boxShadow: isActive ? '0 8px 20px rgba(0,0,0,0.36)' : 'none',
      }}
    >
      {/* Seamless outer edge region alongside the active player card */}
      {onCornerPress ? (
        <div
          onPointerDown={() => onCornerPress(player.color)}
          className={[
            'pointer-events-auto absolute top-0 bottom-0 w-3.5 cursor-default select-none',
            player.color === 'green' || player.color === 'blue' ? 'right-0' : 'left-0',
          ].join(' ')}
        />
      ) : null}

      <div className="flex min-w-0 items-center gap-2.5">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#FAF4E9] shadow-inner"
          style={{
            background: `linear-gradient(145deg, ${palette.light}, ${palette.dark})`,
            border: '1px solid rgba(255,244,225,0.35)',
          }}
        >
          {player.isBot ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold text-[#F5EDE0]">
              {player.name}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#C8B598]">
            <span>{palette.shortLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{player.rank ? `#${player.rank} Finish` : statusText || (player.isBot ? 'Bot' : 'Player')}</span>
          </div>
        </div>
      </div>

      <div className="shrink-0 text-right tabular-nums">
        <div className="text-sm font-semibold text-[#F5EDE0]">
          {homeCount}/4
        </div>
        <div className="text-[10px] text-[#B9A485]">home</div>
      </div>
    </div>
  );
};
