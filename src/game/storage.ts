import { DEFAULT_SETTINGS, GameSettings, MatchHistoryEntry, SavedMatch } from './types';

const SETTINGS_KEY = 'royal_ludo_settings_v1';
const MATCH_KEY = 'royal_ludo_saved_match_v1';
const HISTORY_KEY = 'royal_ludo_history_v1';

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
      hapticsEnabled: typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : DEFAULT_SETTINGS.hapticsEnabled,
      fastMode: typeof parsed.fastMode === 'boolean' ? parsed.fastMode : DEFAULT_SETTINGS.fastMode,
      autoMoveSingle: typeof parsed.autoMoveSingle === 'boolean' ? parsed.autoMoveSingle : DEFAULT_SETTINGS.autoMoveSingle,
      threeSixesForfeit: typeof parsed.threeSixesForfeit === 'boolean' ? parsed.threeSixesForfeit : DEFAULT_SETTINGS.threeSixesForfeit,
      cornerAssistEnabled: typeof parsed.cornerAssistEnabled === 'boolean' ? parsed.cornerAssistEnabled : DEFAULT_SETTINGS.cornerAssistEnabled,
      cornerHapticConfirm: typeof parsed.cornerHapticConfirm === 'boolean' ? parsed.cornerHapticConfirm : DEFAULT_SETTINGS.cornerHapticConfirm,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedMatch(): SavedMatch | null {
  try {
    const raw = localStorage.getItem(MATCH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedMatch;
    if (!parsed || !Array.isArray(parsed.players) || parsed.players.length < 2) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveMatch(match: SavedMatch): void {
  try {
    localStorage.setItem(MATCH_KEY, JSON.stringify(match));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSavedMatch(): void {
  try {
    localStorage.removeItem(MATCH_KEY);
  } catch {
    // Ignore
  }
}

export function loadMatchHistory(): MatchHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MatchHistoryEntry[];
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

export function appendMatchHistory(entry: MatchHistoryEntry): MatchHistoryEntry[] {
  const next = [entry, ...loadMatchHistory()].slice(0, 10);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}
