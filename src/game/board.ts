import { PLAYER_PALETTES, Player, PlayerColor } from './types';

export interface GridCoord {
  row: number;
  col: number;
}

export interface PointCoord {
  /** 0..15 coordinate space where cell (r,c) center is (c + 0.5, r + 0.5) */
  x: number;
  y: number;
}

export const HOME_GOAL_POS = 56;
export const LAST_OUTER_POS = 50;
export const FIRST_HOME_COL_POS = 51;

/**
 * Canonical 52-tile clockwise outer track starting at Red's entry tile [6,1].
 */
export const OUTER_TRACK: GridCoord[] = [
  // Red side top (left -> center)
  { row: 6, col: 1 },
  { row: 6, col: 2 },
  { row: 6, col: 3 },
  { row: 6, col: 4 },
  { row: 6, col: 5 },
  // Green left column (up)
  { row: 5, col: 6 },
  { row: 4, col: 6 },
  { row: 3, col: 6 },
  { row: 2, col: 6 }, // 8: star safe
  { row: 1, col: 6 },
  { row: 0, col: 6 },
  // Top middle bridge
  { row: 0, col: 7 },
  { row: 0, col: 8 },
  // Green right column (down)
  { row: 1, col: 8 }, // 13: Green start (safe)
  { row: 2, col: 8 },
  { row: 3, col: 8 },
  { row: 4, col: 8 },
  { row: 5, col: 8 },
  // Blue top row (right)
  { row: 6, col: 9 },
  { row: 6, col: 10 },
  { row: 6, col: 11 },
  { row: 6, col: 12 }, // 21: star safe
  { row: 6, col: 13 },
  { row: 6, col: 14 },
  // Right middle bridge
  { row: 7, col: 14 },
  { row: 8, col: 14 },
  // Blue bottom row (left)
  { row: 8, col: 13 }, // 26: Blue start (safe)
  { row: 8, col: 12 },
  { row: 8, col: 11 },
  { row: 8, col: 10 },
  { row: 8, col: 9 },
  // Yellow right column (down)
  { row: 9, col: 8 },
  { row: 10, col: 8 },
  { row: 11, col: 8 },
  { row: 12, col: 8 }, // 34: star safe
  { row: 13, col: 8 },
  { row: 14, col: 8 },
  // Bottom middle bridge
  { row: 14, col: 7 },
  { row: 14, col: 6 },
  // Yellow left column (up)
  { row: 13, col: 6 }, // 39: Yellow start (safe)
  { row: 12, col: 6 },
  { row: 11, col: 6 },
  { row: 10, col: 6 },
  { row: 9, col: 6 },
  // Red bottom row (left)
  { row: 8, col: 5 },
  { row: 8, col: 4 },
  { row: 8, col: 3 },
  { row: 8, col: 2 }, // 47: star safe
  { row: 8, col: 1 },
  { row: 8, col: 0 },
  // Left middle bridge
  { row: 7, col: 0 },
  { row: 6, col: 0 },
];

export const HOME_COLUMNS: Record<PlayerColor, GridCoord[]> = {
  red: [
    { row: 7, col: 1 },
    { row: 7, col: 2 },
    { row: 7, col: 3 },
    { row: 7, col: 4 },
    { row: 7, col: 5 },
  ],
  green: [
    { row: 1, col: 7 },
    { row: 2, col: 7 },
    { row: 3, col: 7 },
    { row: 4, col: 7 },
    { row: 5, col: 7 },
  ],
  blue: [
    { row: 7, col: 13 },
    { row: 7, col: 12 },
    { row: 7, col: 11 },
    { row: 7, col: 10 },
    { row: 7, col: 9 },
  ],
  yellow: [
    { row: 13, col: 7 },
    { row: 12, col: 7 },
    { row: 11, col: 7 },
    { row: 10, col: 7 },
    { row: 9, col: 7 },
  ],
};

export const SAFE_OUTER_INDICES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);
export const STAR_SAFE_INDICES = new Set<number>([8, 21, 34, 47]);

export const START_INDEX_TO_COLOR: Record<number, PlayerColor> = {
  0: 'red',
  13: 'green',
  26: 'blue',
  39: 'yellow',
};

/** 4 yard slot centers in 0..15 board coordinate space */
export const YARD_SLOT_POINTS: Record<PlayerColor, [PointCoord, PointCoord, PointCoord, PointCoord]> = {
  red: [
    { x: 2.1, y: 2.1 },
    { x: 3.9, y: 2.1 },
    { x: 2.1, y: 3.9 },
    { x: 3.9, y: 3.9 },
  ],
  green: [
    { x: 11.1, y: 2.1 },
    { x: 12.9, y: 2.1 },
    { x: 11.1, y: 3.9 },
    { x: 12.9, y: 3.9 },
  ],
  blue: [
    { x: 11.1, y: 11.1 },
    { x: 12.9, y: 11.1 },
    { x: 11.1, y: 12.9 },
    { x: 12.9, y: 12.9 },
  ],
  yellow: [
    { x: 2.1, y: 11.1 },
    { x: 3.9, y: 11.1 },
    { x: 2.1, y: 12.9 },
    { x: 3.9, y: 12.9 },
  ],
};

/** Compact finished positions inside each player's home triangle */
export const FINISHED_TOKEN_POINTS: Record<PlayerColor, [PointCoord, PointCoord, PointCoord, PointCoord]> = {
  red: [
    { x: 6.45, y: 7.05 },
    { x: 6.45, y: 7.95 },
    { x: 6.86, y: 7.3 },
    { x: 6.86, y: 7.72 },
  ],
  green: [
    { x: 7.05, y: 6.45 },
    { x: 7.95, y: 6.45 },
    { x: 7.3, y: 6.86 },
    { x: 7.72, y: 6.86 },
  ],
  blue: [
    { x: 8.55, y: 7.05 },
    { x: 8.55, y: 7.95 },
    { x: 8.14, y: 7.3 },
    { x: 8.14, y: 7.72 },
  ],
  yellow: [
    { x: 7.05, y: 8.55 },
    { x: 7.95, y: 8.55 },
    { x: 7.3, y: 8.14 },
    { x: 7.72, y: 8.14 },
  ],
};

/** Maps a player's logical track position (0..50) to shared outer ring index (0..51). */
export function getOuterTrackIndex(color: PlayerColor, pos: number): number | null {
  if (pos < 0 || pos > LAST_OUTER_POS) {
    return null;
  }
  const offset = PLAYER_PALETTES[color].startIndex;
  return (offset + pos) % 52;
}

/** Converts any token position to board point coordinates (0..15 space). */
export function getTokenPoint(color: PlayerColor, tokenIndex: number, pos: number): PointCoord {
  if (pos === -1) {
    return YARD_SLOT_POINTS[color][tokenIndex];
  }
  if (pos >= 0 && pos <= LAST_OUTER_POS) {
    const outerIdx = getOuterTrackIndex(color, pos)!;
    const cell = OUTER_TRACK[outerIdx];
    return { x: cell.col + 0.5, y: cell.row + 0.5 };
  }
  if (pos >= FIRST_HOME_COL_POS && pos < HOME_GOAL_POS) {
    const cell = HOME_COLUMNS[color][pos - FIRST_HOME_COL_POS];
    return { x: cell.col + 0.5, y: cell.row + 0.5 };
  }
  return FINISHED_TOKEN_POINTS[color][tokenIndex];
}

/** Generates a fair uniform random die roll between 1 and 6. */
export function rollFairDie(): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return (buf[0] % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

/** Returns token indices (0..3) that can legally move with the given roll. */
export function getMovableTokenIndices(player: Player, diceValue: number): number[] {
  const indices: number[] = [];
  for (let i = 0; i < 4; i++) {
    const pos = player.tokens[i];
    if (pos === HOME_GOAL_POS) continue;
    if (pos === -1) {
      if (diceValue === 6) indices.push(i);
    } else if (pos + diceValue <= HOME_GOAL_POS) {
      indices.push(i);
    }
  }
  return indices;
}

/** Computes the next logical position for a token given a roll. */
export function getTargetPosition(currentPos: number, diceValue: number): number {
  if (currentPos === -1 && diceValue === 6) return 0;
  return currentPos + diceValue;
}

/** Checks if moving `color` to `targetPos` captures any opponent token. */
export function findCaptures(
  players: Player[],
  moverColor: PlayerColor,
  targetPos: number,
): Array<{ playerIndex: number; tokenIndex: number; color: PlayerColor }> {
  const outerIdx = getOuterTrackIndex(moverColor, targetPos);
  if (outerIdx === null || SAFE_OUTER_INDICES.has(outerIdx)) {
    return [];
  }

  const hits: Array<{ playerIndex: number; tokenIndex: number; color: PlayerColor }> = [];
  players.forEach((p, pIdx) => {
    if (p.color === moverColor) return;
    const sameTileTokens: number[] = [];
    p.tokens.forEach((tokPos, tIdx) => {
      if (getOuterTrackIndex(p.color, tokPos) === outerIdx) {
        sameTileTokens.push(tIdx);
      }
    });
    // Classic rule: a single opponent pawn can be captured (or send all stacked if on non-safe).
    // Standard casual Ludo allows capturing any non-safe opponent token.
    sameTileTokens.forEach((tIdx) => {
      hits.push({ playerIndex: pIdx, tokenIndex: tIdx, color: p.color });
    });
  });

  return hits;
}

/** Checks if a player's square position is currently threatened by an opponent behind them. */
function isThreatened(players: Player[], playerColor: PlayerColor, pos: number): boolean {
  const outerIdx = getOuterTrackIndex(playerColor, pos);
  if (outerIdx === null || SAFE_OUTER_INDICES.has(outerIdx)) return false;

  for (const opp of players) {
    if (opp.color === playerColor) continue;
    for (const oppPos of opp.tokens) {
      const oppOuter = getOuterTrackIndex(opp.color, oppPos);
      if (oppOuter === null) continue;
      const dist = (outerIdx - oppOuter + 52) % 52;
      if (dist >= 1 && dist <= 6) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Evaluates all legal moves and picks a smart tactical token index for AI bots.
 */
export function chooseBotMove(
  players: Player[],
  playerIndex: number,
  diceValue: number,
  legalTokens: number[],
): number {
  if (legalTokens.length === 1) return legalTokens[0];

  const player = players[playerIndex];
  let bestToken = legalTokens[0];
  let bestScore = -Infinity;

  for (const tIdx of legalTokens) {
    const curPos = player.tokens[tIdx];
    const targetPos = getTargetPosition(curPos, diceValue);
    let score = 0;

    // Prioritize reaching home goal
    if (targetPos === HOME_GOAL_POS) {
      score += 140;
    }

    // Prioritize captures heavily
    const captures = findCaptures(players, player.color, targetPos);
    if (captures.length > 0) {
      score += 120 + captures.length * 25;
    }

    // Prioritize leaving the yard when a 6 is rolled
    if (curPos === -1 && diceValue === 6) {
      const tokensInYard = player.tokens.filter((t) => t === -1).length;
      score += 62 + tokensInYard * 5;
    }

    // Reward entering safe home stretch
    if (curPos <= LAST_OUTER_POS && targetPos >= FIRST_HOME_COL_POS) {
      score += 80;
    }

    // Reward landing on safe star squares
    const targetOuter = getOuterTrackIndex(player.color, targetPos);
    if (targetOuter !== null && SAFE_OUTER_INDICES.has(targetOuter)) {
      score += 36;
    }

    // Reward escaping immediate threat
    if (isThreatened(players, player.color, curPos)) {
      score += 48;
    }

    // Mild penalty for moving into an opponent's 1..6 range on a non-safe tile
    if (targetPos >= 0 && targetPos <= LAST_OUTER_POS && isThreatened(players, player.color, targetPos)) {
      score -= 28;
    }

    // Mild reward for advancing furthest piece & mild jitter so bots feel human
    score += targetPos * 0.45 + Math.random() * 6;

    if (score > bestScore) {
      bestScore = score;
      bestToken = tIdx;
    }
  }

  return bestToken;
}

/** Finds the next player index clockwise who hasn't finished yet. */
export function getNextActivePlayerIndex(players: Player[], currentIndex: number): number {
  const total = players.length;
  for (let step = 1; step <= total; step++) {
    const candidate = (currentIndex + step) % total;
    if (players[candidate].rank === null) {
      return candidate;
    }
  }
  return currentIndex;
}

/** Computes subtle spread offsets so multiple pawns on the same tile stack clearly. */
export function getStackOffset(indexInStack: number, stackSize: number): PointCoord {
  if (stackSize <= 1) return { x: 0, y: 0 };
  const spread = stackSize === 2 ? 0.16 : 0.19;
  if (stackSize === 2) {
    return indexInStack === 0 ? { x: -spread, y: 0 } : { x: spread, y: 0 };
  }
  if (stackSize === 3) {
    const offsets = [
      { x: 0, y: -spread * 0.85 },
      { x: -spread, y: spread * 0.7 },
      { x: spread, y: spread * 0.7 },
    ];
    return offsets[indexInStack % 3];
  }
  const offsets = [
    { x: -spread, y: -spread },
    { x: spread, y: -spread },
    { x: -spread, y: spread },
    { x: spread, y: spread },
  ];
  return offsets[indexInStack % 4];
}

export function createInitialPlayers(
  seats: Array<{ color: PlayerColor; name: string; isBot: boolean }>,
): Player[] {
  return seats.map((seat, idx) => ({
    id: `${seat.color}-${idx}`,
    color: seat.color,
    name: seat.name.trim() || PLAYER_PALETTES[seat.color].name,
    isBot: seat.isBot,
    tokens: [-1, -1, -1, -1],
    rank: null,
    stats: { rolls: 0, sixes: 0, captures: 0 },
  }));
}

/** Checks if a given color's outer board tile is safe. */
export function isTileSafe(outerIdx: number): boolean {
  return SAFE_OUTER_INDICES.has(outerIdx);
}
