export type PlayerColor = 'red' | 'green' | 'blue' | 'yellow';

export type ScreenMode = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

export type TurnPhase =
  | 'ROLL'
  | 'ROLLING'
  | 'SELECT_MOVE'
  | 'MOVING'
  | 'AI_THINKING'
  | 'GAME_OVER';

export interface PlayerStats {
  rolls: number;
  sixes: number;
  captures: number;
}

export interface Player {
  id: string;
  color: PlayerColor;
  name: string;
  isBot: boolean;
  /** -1 = yard, 0..50 = shared outer track offset, 51..55 = private home column, 56 = home goal */
  tokens: [number, number, number, number];
  rank: number | null;
  stats: PlayerStats;
}

export interface MatchPreset {
  id: string;
  label: string;
  subtitle: string;
  seats: Array<{ color: PlayerColor; name: string; isBot: boolean }>;
}

export interface GameSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  fastMode: boolean;
  autoMoveSingle: boolean;
  threeSixesForfeit: boolean;
  /** Hidden board option toggled only via the unlocked Settings drawer */
  cornerAssistEnabled: boolean;
  /** Optional subtle haptic pulse when armed (default off for silence) */
  cornerHapticConfirm: boolean;
}

export interface SavedMatch {
  players: Player[];
  activePlayerIndex: number;
  turnPhase: TurnPhase;
  diceValue: number;
  consecutiveSixes: number;
  winners: PlayerColor[];
  lastMessage: string;
  turnCount: number;
  updatedAt: number;
}

export interface MatchHistoryEntry {
  id: string;
  winnerName: string;
  winnerColor: PlayerColor;
  playerCount: number;
  turns: number;
  finishedAt: number;
}

export interface ColorPalette {
  name: string;
  shortLabel: string;
  primary: string;
  dark: string;
  light: string;
  softBg: string;
  rim: string;
  cornerName: 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left';
  startIndex: number;
  homeEntryArrow: 'right' | 'down' | 'left' | 'up';
}

export const COLOR_ORDER: PlayerColor[] = ['red', 'green', 'blue', 'yellow'];

export const PLAYER_PALETTES: Record<PlayerColor, ColorPalette> = {
  red: {
    name: 'Crimson',
    shortLabel: 'Red',
    primary: '#B9382C',
    dark: '#7F2017',
    light: '#DE6559',
    softBg: '#EBD3CE',
    rim: '#F4DFDA',
    cornerName: 'top-left',
    startIndex: 0,
    homeEntryArrow: 'right',
  },
  green: {
    name: 'Emerald',
    shortLabel: 'Green',
    primary: '#2D7A4E',
    dark: '#1C5133',
    light: '#4FA272',
    softBg: '#CFE0D5',
    rim: '#DCEBE1',
    cornerName: 'top-right',
    startIndex: 13,
    homeEntryArrow: 'down',
  },
  blue: {
    name: 'Royal',
    shortLabel: 'Blue',
    primary: '#2B5B9E',
    dark: '#1B3B69',
    light: '#5280BF',
    softBg: '#CDD8E8',
    rim: '#DCE4F0',
    cornerName: 'bottom-right',
    startIndex: 26,
    homeEntryArrow: 'left',
  },
  yellow: {
    name: 'Ochre',
    shortLabel: 'Gold',
    primary: '#C8921F',
    dark: '#8C620D',
    light: '#E3B247',
    softBg: '#EFE2C2',
    rim: '#F6EBD0',
    cornerName: 'bottom-left',
    startIndex: 39,
    homeEntryArrow: 'up',
  },
};

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
  fastMode: false,
  autoMoveSingle: true,
  threeSixesForfeit: false,
  cornerAssistEnabled: false,
  cornerHapticConfirm: false,
};

export const MATCH_PRESETS: MatchPreset[] = [
  {
    id: 'solo-vs-bots',
    label: 'Solo vs 3 Bots',
    subtitle: '1 player · 3 AI',
    seats: [
      { color: 'red', name: 'You', isBot: false },
      { color: 'green', name: 'Arthur', isBot: true },
      { color: 'blue', name: 'Clara', isBot: true },
      { color: 'yellow', name: 'Devon', isBot: true },
    ],
  },
  {
    id: 'pass-and-play-4',
    label: '4-Player Tabletop',
    subtitle: 'Pass & Play',
    seats: [
      { color: 'red', name: 'Player 1', isBot: false },
      { color: 'green', name: 'Player 2', isBot: false },
      { color: 'blue', name: 'Player 3', isBot: false },
      { color: 'yellow', name: 'Player 4', isBot: false },
    ],
  },
  {
    id: 'duel-local',
    label: '2-Player Duel',
    subtitle: 'Pass & Play',
    seats: [
      { color: 'red', name: 'Player 1', isBot: false },
      { color: 'blue', name: 'Player 2', isBot: false },
    ],
  },
  {
    id: 'duel-bot',
    label: '1 vs 1 Bot',
    subtitle: 'Quick Match',
    seats: [
      { color: 'red', name: 'You', isBot: false },
      { color: 'blue', name: 'Arthur', isBot: true },
    ],
  },
];

export const APP_VERSION = '1.4.2';
