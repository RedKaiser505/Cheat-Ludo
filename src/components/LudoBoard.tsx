import React, { useMemo } from 'react';
import {
  HOME_COLUMNS,
  HOME_GOAL_POS,
  OUTER_TRACK,
  STAR_SAFE_INDICES,
  START_INDEX_TO_COLOR,
  YARD_SLOT_POINTS,
  getStackOffset,
  getTokenPoint,
} from '../game/board';
import { PLAYER_PALETTES, Player, PlayerColor } from '../game/types';

interface LudoBoardProps {
  players: Player[];
  activeColor: PlayerColor;
  selectableTokenIndices: number[];
  canSelectMove: boolean;
  hoppingTokenKey: string | null;
  onTokenClick: (playerColor: PlayerColor, tokenIndex: number) => void;
  onCornerPress: (cornerColor: PlayerColor) => void;
}

/** 5-pointed classic brass star path centered at (cx, cy) */
function starPath(cx: number, cy: number, outerR: number, innerR: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(3)},${(cy + r * Math.sin(angle)).toFixed(3)}`);
  }
  return `M${pts.join('L')}Z`;
}

/** Small arrow chevron inside start / home entry squares */
function chevronPath(cx: number, cy: number, dir: 'right' | 'down' | 'left' | 'up'): string {
  const s = 0.22;
  switch (dir) {
    case 'right':
      return `M${cx - s * 0.55},${cy - s} L${cx + s * 0.7},${cy} L${cx - s * 0.55},${cy + s}`;
    case 'down':
      return `M${cx - s},${cy - s * 0.55} L${cx},${cy + s * 0.7} L${cx + s},${cy - s * 0.55}`;
    case 'left':
      return `M${cx + s * 0.55},${cy - s} L${cx - s * 0.7},${cy} L${cx + s * 0.55},${cy + s}`;
    case 'up':
      return `M${cx - s},${cy + s * 0.55} L${cx},${cy - s * 0.7} L${cx + s},${cy + s * 0.55}`;
  }
}

const YARD_ORIGINS: Array<{ color: PlayerColor; x: number; y: number }> = [
  { color: 'red', x: 0, y: 0 },
  { color: 'green', x: 9, y: 0 },
  { color: 'blue', x: 9, y: 9 },
  { color: 'yellow', x: 0, y: 9 },
];

export const LudoBoard: React.FC<LudoBoardProps> = ({
  players,
  activeColor,
  selectableTokenIndices,
  canSelectMove,
  hoppingTokenKey,
  onTokenClick,
  onCornerPress,
}) => {
  // Build coordinate grouping map so pawns sharing a square offset cleanly
  const renderedTokens = useMemo(() => {
    const groups = new Map<string, Array<{ color: PlayerColor; tokenIndex: number; pos: number; selectable: boolean; isActivePlayer: boolean }>>();

    players.forEach((player) => {
      const isActivePlayer = player.color === activeColor;
      player.tokens.forEach((pos, tokenIndex) => {
        const selectable = isActivePlayer && canSelectMove && selectableTokenIndices.includes(tokenIndex);
        let groupKey: string;
        if (pos === -1) {
          groupKey = `yard-${player.color}-${tokenIndex}`;
        } else if (pos === HOME_GOAL_POS) {
          groupKey = `home-${player.color}-${tokenIndex}`;
        } else {
          const pt = getTokenPoint(player.color, tokenIndex, pos);
          groupKey = `pt-${pt.x.toFixed(1)}-${pt.y.toFixed(1)}`;
        }
        const list = groups.get(groupKey) ?? [];
        list.push({ color: player.color, tokenIndex, pos, selectable, isActivePlayer });
        groups.set(groupKey, list);
      });
    });

    const items: Array<{
      key: string;
      color: PlayerColor;
      tokenIndex: number;
      pos: number;
      x: number;
      y: number;
      scale: number;
      selectable: boolean;
      isActivePlayer: boolean;
    }> = [];

    groups.forEach((list) => {
      const count = list.length;
      list.forEach((entry, idx) => {
        const base = getTokenPoint(entry.color, entry.tokenIndex, entry.pos);
        const offset = getStackOffset(idx, count);
        const scale =
          entry.pos === HOME_GOAL_POS
            ? 0.72
            : count > 1
              ? count === 2
                ? 0.84
                : 0.74
              : 1;
        items.push({
          key: `${entry.color}-${entry.tokenIndex}`,
          color: entry.color,
          tokenIndex: entry.tokenIndex,
          pos: entry.pos,
          x: base.x + offset.x,
          y: base.y + offset.y,
          scale,
          selectable: entry.selectable,
          isActivePlayer: entry.isActivePlayer,
        });
      });
    });

    // Draw inactive tokens first, active & selectable tokens last so they sit on top
    return items.sort((a, b) => {
      if (a.selectable !== b.selectable) return a.selectable ? 1 : -1;
      if (a.isActivePlayer !== b.isActivePlayer) return a.isActivePlayer ? 1 : -1;
      return 0;
    });
  }, [players, activeColor, selectableTokenIndices, canSelectMove]);

  return (
    <div className="wood-frame-surface relative aspect-square w-full select-none rounded-[22px] p-[3.2%]">
      {/* Indistinguishable outer corner frame regions matching each player box */}
      <div
        onPointerDown={() => onCornerPress('red')}
        className="absolute top-0 left-0 z-20 h-[12.5%] w-[12.5%] cursor-default select-none"
      />
      <div
        onPointerDown={() => onCornerPress('green')}
        className="absolute top-0 right-0 z-20 h-[12.5%] w-[12.5%] cursor-default select-none"
      />
      <div
        onPointerDown={() => onCornerPress('blue')}
        className="absolute bottom-0 right-0 z-20 h-[12.5%] w-[12.5%] cursor-default select-none"
      />
      <div
        onPointerDown={() => onCornerPress('yellow')}
        className="absolute bottom-0 left-0 z-20 h-[12.5%] w-[12.5%] cursor-default select-none"
      />

      {/* Inner recessed brass hairline border */}
      <div className="board-ivory-surface relative h-full w-full overflow-hidden rounded-[12px]">
        <svg viewBox="0 0 15 15" className="block h-full w-full">
          <defs>
            {/* Pawn radial lacquer shaders */}
            {(['red', 'green', 'blue', 'yellow'] as PlayerColor[]).map((c) => {
              const p = PLAYER_PALETTES[c];
              return (
                <radialGradient key={c} id={`pawn-${c}`} cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor={p.light} />
                  <stop offset="55%" stopColor={p.primary} />
                  <stop offset="100%" stopColor={p.dark} />
                </radialGradient>
              );
            })}
            <linearGradient id="board-sheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FAF4E9" />
              <stop offset="100%" stopColor="#EBE0CA" />
            </linearGradient>
            <filter id="pawn-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0.06" stdDeviation="0.055" floodColor="#1E120B" floodOpacity="0.45" />
            </filter>
          </defs>

          {/* Warm ivory board surface */}
          <rect x="0" y="0" width="15" height="15" fill="url(#board-sheen)" />

          {/* Four Corner Home Yards */}
          {YARD_ORIGINS.map(({ color, x, y }) => {
            const p = PLAYER_PALETTES[color];
            const isSeatActive = players.some((pl) => pl.color === color);
            const isTurn = activeColor === color && isSeatActive;
            return (
              <g key={color} opacity={isSeatActive ? 1 : 0.72}>
                <rect x={x} y={y} width="6" height="6" fill={p.primary} />
                {/* Subtle carved wood frame outline */}
                <rect
                  x={x + 0.04}
                  y={y + 0.04}
                  width="5.92"
                  height="5.92"
                  fill="none"
                  stroke="#3E2314"
                  strokeWidth="0.08"
                />
                {/* Inner ivory tray */}
                <rect
                  x={x + 0.92}
                  y={y + 0.92}
                  width="4.16"
                  height="4.16"
                  rx="0.42"
                  fill="#F7F0E4"
                  stroke={isTurn ? '#C39E63' : '#5E3822'}
                  strokeWidth={isTurn ? '0.12' : '0.06'}
                />
                {/* Four recessed pawn sockets */}
                {YARD_SLOT_POINTS[color].map((slot, sIdx) => (
                  <g key={sIdx}>
                    <circle
                      cx={slot.x}
                      cy={slot.y}
                      r="0.54"
                      fill={p.softBg}
                      stroke={p.primary}
                      strokeWidth="0.06"
                    />
                    <circle
                      cx={slot.x}
                      cy={slot.y}
                      r="0.44"
                      fill="none"
                      stroke="#3E2314"
                      strokeOpacity="0.18"
                      strokeWidth="0.03"
                    />
                  </g>
                ))}
              </g>
            );
          })}

          {/* 52 Outer Track Squares */}
          {OUTER_TRACK.map((cell, idx) => {
            const startColor = START_INDEX_TO_COLOR[idx];
            const isStar = STAR_SAFE_INDICES.has(idx);
            const fill = startColor ? PLAYER_PALETTES[startColor].primary : '#F6EFE2';
            return (
              <g key={`outer-${idx}`}>
                <rect
                  x={cell.col}
                  y={cell.row}
                  width="1"
                  height="1"
                  fill={fill}
                  stroke="#6D4B33"
                  strokeWidth="0.04"
                />
                {startColor ? (
                  <>
                    <circle
                      cx={cell.col + 0.5}
                      cy={cell.row + 0.5}
                      r="0.34"
                      fill="none"
                      stroke="#F6EFE2"
                      strokeOpacity="0.6"
                      strokeWidth="0.045"
                    />
                    <path
                      d={chevronPath(
                        cell.col + 0.5,
                        cell.row + 0.5,
                        PLAYER_PALETTES[startColor].homeEntryArrow,
                      )}
                      fill="none"
                      stroke="#FAF4E9"
                      strokeWidth="0.07"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                ) : null}
                {isStar ? (
                  <path
                    d={starPath(cell.col + 0.5, cell.row + 0.5, 0.31, 0.13)}
                    fill="#C39E63"
                    fillOpacity="0.42"
                    stroke="#8A6838"
                    strokeWidth="0.045"
                  />
                ) : null}
              </g>
            );
          })}

          {/* Four 5-square Home Columns */}
          {(['red', 'green', 'blue', 'yellow'] as PlayerColor[]).map((color) =>
            HOME_COLUMNS[color].map((cell, idx) => (
              <rect
                key={`homecol-${color}-${idx}`}
                x={cell.col}
                y={cell.row}
                width="1"
                height="1"
                fill={PLAYER_PALETTES[color].primary}
                stroke="#4B2B1A"
                strokeWidth="0.045"
              />
            )),
          )}

          {/* Home entry directional triangles on edge squares */}
          <path d={chevronPath(0.5, 7.5, 'right')} fill="none" stroke={PLAYER_PALETTES.red.primary} strokeWidth="0.07" strokeLinecap="round" strokeLinejoin="round" />
          <path d={chevronPath(7.5, 0.5, 'down')} fill="none" stroke={PLAYER_PALETTES.green.primary} strokeWidth="0.07" strokeLinecap="round" strokeLinejoin="round" />
          <path d={chevronPath(14.5, 7.5, 'left')} fill="none" stroke={PLAYER_PALETTES.blue.primary} strokeWidth="0.07" strokeLinecap="round" strokeLinejoin="round" />
          <path d={chevronPath(7.5, 14.5, 'up')} fill="none" stroke={PLAYER_PALETTES.yellow.primary} strokeWidth="0.07" strokeLinecap="round" strokeLinejoin="round" />

          {/* Center Finishing Medallion (3x3 area: 6..9) */}
          <polygon points="6,6 7.5,7.5 6,9" fill={PLAYER_PALETTES.red.primary} stroke="#3E2314" strokeWidth="0.045" />
          <polygon points="6,6 9,6 7.5,7.5" fill={PLAYER_PALETTES.green.primary} stroke="#3E2314" strokeWidth="0.045" />
          <polygon points="9,6 9,9 7.5,7.5" fill={PLAYER_PALETTES.blue.primary} stroke="#3E2314" strokeWidth="0.045" />
          <polygon points="6,9 9,9 7.5,7.5" fill={PLAYER_PALETTES.yellow.primary} stroke="#3E2314" strokeWidth="0.045" />
          <circle cx="7.5" cy="7.5" r="0.46" fill="#F5EDE0" stroke="#C39E63" strokeWidth="0.08" />
          <path d={starPath(7.5, 7.5, 0.25, 0.11)} fill="#C39E63" />

          {/* Crisp outer hairline border inside ivory field */}
          <rect x="0.02" y="0.02" width="14.96" height="14.96" fill="none" stroke="#4B2B1A" strokeWidth="0.06" />

          {/* Subtle corner brass pins for classic craft */}
          <circle cx="0.32" cy="0.32" r="0.085" fill="#C39E63" fillOpacity="0.6" />
          <circle cx="14.68" cy="0.32" r="0.085" fill="#C39E63" fillOpacity="0.6" />
          <circle cx="14.68" cy="14.68" r="0.085" fill="#C39E63" fillOpacity="0.6" />
          <circle cx="0.32" cy="14.68" r="0.085" fill="#C39E63" fillOpacity="0.6" />

          {/* Tokens Layer */}
          {renderedTokens.map((tok) => {
            const isHopping = hoppingTokenKey === tok.key;
            const palette = PLAYER_PALETTES[tok.color];
            const radius = 0.37 * tok.scale;
            return (
              <g
                key={tok.key}
                transform={`translate(${tok.x}, ${tok.y})`}
                onClick={() => tok.selectable && onTokenClick(tok.color, tok.tokenIndex)}
                className={tok.selectable ? 'cursor-pointer' : ''}
                style={{
                  transition: 'transform 135ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <g className={isHopping ? 'animate-token-hop' : ''}>
                  {/* Invisible generous touch target for mobile fingers */}
                  {tok.selectable ? <circle cx="0" cy="0" r="0.58" fill="transparent" /> : null}

                  {/* Legal move selection ring */}
                  {tok.selectable ? (
                    <circle
                      cx="0"
                      cy="0"
                      r={radius + 0.14}
                      fill="none"
                      stroke="#FFF9EC"
                      strokeWidth="0.09"
                      className="animate-token-ready"
                    />
                  ) : null}

                  {/* Base wooden rim */}
                  <circle
                    cx="0"
                    cy="0"
                    r={radius}
                    fill={palette.rim}
                    stroke="#2B180E"
                    strokeWidth="0.05"
                    filter="url(#pawn-shadow)"
                  />

                  {/* Carved lacquer body */}
                  <circle cx="0" cy="0" r={radius * 0.8} fill={`url(#pawn-${tok.color})`} />

                  {/* Inner ivory finial cap */}
                  <circle
                    cx={-radius * 0.08}
                    cy={-radius * 0.08}
                    r={radius * 0.34}
                    fill="rgba(255,250,240,0.9)"
                    stroke={palette.dark}
                    strokeWidth="0.03"
                  />

                  {/* Crisp specular highlight */}
                  <circle cx={-radius * 0.25} cy={-radius * 0.3} r={radius * 0.13} fill="rgba(255,255,255,0.65)" />
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
