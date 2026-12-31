import React, { useState } from 'react';
import { Bot, Play, RotateCcw, Settings, User } from 'lucide-react';
import {
  COLOR_ORDER,
  MATCH_PRESETS,
  MatchHistoryEntry,
  PLAYER_PALETTES,
  PlayerColor,
  SavedMatch,
} from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

interface SeatConfig {
  color: PlayerColor;
  enabled: boolean;
  name: string;
  isBot: boolean;
}

interface TitleScreenProps {
  savedMatch: SavedMatch | null;
  history: MatchHistoryEntry[];
  onResumeMatch: () => void;
  onStartGame: (seats: Array<{ color: PlayerColor; name: string; isBot: boolean }>) => void;
  onOpenSettings: () => void;
}

const EMBLEM_SRC = '/src/assets/images/playstore_ludo_icon_clean.jpg';

const DEFAULT_SEATS: SeatConfig[] = [
  { color: 'red', enabled: true, name: 'You', isBot: false },
  { color: 'green', enabled: true, name: 'Arthur', isBot: true },
  { color: 'blue', enabled: true, name: 'Clara', isBot: true },
  { color: 'yellow', enabled: true, name: 'Devon', isBot: true },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  savedMatch,
  history,
  onResumeMatch,
  onStartGame,
  onOpenSettings,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<string>('solo-vs-bots');
  const [seats, setSeats] = useState<SeatConfig[]>(DEFAULT_SEATS);
  const [imgFailed, setImgFailed] = useState(false);

  const activeCount = seats.filter((s) => s.enabled).length;

  const applyPreset = (presetId: string) => {
    const preset = MATCH_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPreset(presetId);
    const map = new Map(preset.seats.map((s) => [s.color, s]));
    setSeats(
      COLOR_ORDER.map((color) => {
        const found = map.get(color);
        if (found) {
          return { color, enabled: true, name: found.name, isBot: found.isBot };
        }
        return {
          color,
          enabled: false,
          name: PLAYER_PALETTES[color].name,
          isBot: true,
        };
      }),
    );
  };

  const toggleSeatEnabled = (color: PlayerColor) => {
    setSelectedPreset('custom');
    setSeats((prev) => {
      const target = prev.find((s) => s.color === color);
      const count = prev.filter((s) => s.enabled).length;
      if (target?.enabled && count <= 2) return prev;
      return prev.map((s) => (s.color === color ? { ...s, enabled: !s.enabled } : s));
    });
  };

  const toggleSeatBot = (color: PlayerColor) => {
    setSelectedPreset('custom');
    setSeats((prev) =>
      prev.map((s) =>
        s.color === color
          ? {
              ...s,
              isBot: !s.isBot,
              name: !s.isBot
                ? s.name === 'You' || s.name.startsWith('Player ')
                  ? PLAYER_PALETTES[color].name
                  : s.name
                : s.name,
            }
          : s,
      ),
    );
  };

  const updateSeatName = (color: PlayerColor, name: string) => {
    setSeats((prev) => prev.map((s) => (s.color === color ? { ...s, name } : s)));
  };

  const handleLaunch = () => {
    const chosen = seats
      .filter((s) => s.enabled)
      .map((s) => ({
        color: s.color,
        name: s.name.trim() || PLAYER_PALETTES[s.color].name,
        isBot: s.isBot,
      }));
    if (chosen.length >= 2) {
      onStartGame(chosen);
    }
  };

  return (
    <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-4 py-4 sm:px-8 sm:py-6">
      {/* Compact top bar */}
      <header className="flex items-center justify-between gap-4 pb-4">
        <span className="font-display text-lg font-semibold tracking-tight text-[#F5EDE0] whitespace-nowrap shrink-0">
          Royal Ludo
        </span>
        <div className="flex items-center gap-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C39E63]/25 bg-[#2C1B12]/90 text-[#DFCEB2] transition-colors hover:bg-[#3E2619] hover:text-[#F5EDE0]"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main balanced two-column tabletop spread */}
      <main className="grid flex-1 items-center gap-8 py-2 lg:grid-cols-12 lg:gap-12">
        {/* Left: Heirloom Board Emblem & Headline */}
        <section className="flex flex-col items-center text-center lg:col-span-5 lg:items-start lg:text-left">
          <div className="wood-frame-surface relative mb-6 h-44 w-44 overflow-hidden rounded-3xl p-2 sm:h-52 sm:w-52">
            {!imgFailed ? (
              <img
                src={EMBLEM_SRC}
                alt="Classic wooden Ludo tabletop emblem"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-2xl bg-[#3D2213] text-[#C39E63]">
                <span className="font-display text-3xl font-bold">RL</span>
              </div>
            )}
          </div>

          <h1
            className="font-display text-4xl font-bold tracking-tight text-[#FAF4E9] sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Classic Wooden Ludo
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#D8C7AE] sm:text-base">
            Pass and play with friends around one screen, or challenge smart AI opponents across the carved ivory board.
          </p>

          {savedMatch ? (
            <button
              type="button"
              onClick={onResumeMatch}
              className="mt-6 inline-flex min-h-[48px] items-center gap-2.5 whitespace-nowrap rounded-xl border border-[#C39E63]/55 bg-[#3A2215] px-5 py-2.5 text-sm font-semibold text-[#F5EDE0] shadow-lg transition-colors hover:bg-[#4B2C1B]"
            >
              <RotateCcw className="h-4 w-4 text-[#C39E63]" />
              <span>Resume Saved Match · Turn {savedMatch.turnCount}</span>
            </button>
          ) : null}

          {history.length > 0 ? (
            <div className="mt-7 w-full max-w-sm border-t border-[#C39E63]/16 pt-4 text-left">
              <div className="text-xs font-medium text-[#BFA988]">Recent winners</div>
              <div className="mt-2 space-y-1.5">
                {history.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-xs text-[#DFCEB2] tabular-nums"
                  >
                    <span className="truncate font-medium">{item.winnerName}</span>
                    <span className="ml-3 shrink-0 text-[#B49E7D]">
                      {item.playerCount}p · {item.turns} turns
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        {/* Right: Match Setup Card */}
        <section className="walnut-card-surface w-full rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-[#F5EDE0]">New Match</h2>
            <span className="text-xs text-[#C2B094] tabular-nums">{activeCount} players selected</span>
          </div>

          {/* Quick mode presets */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {MATCH_PRESETS.map((preset) => {
              const active = selectedPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className={[
                    'flex min-h-[54px] flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition-colors',
                    active
                      ? 'border-[#C39E63] bg-[#46291A] text-[#FAF4E9]'
                      : 'border-[#C39E63]/16 bg-[#1E120B]/70 text-[#D8C7AE] hover:bg-[#311D13]',
                  ].join(' ')}
                >
                  <span className="text-sm font-semibold whitespace-nowrap">{preset.label}</span>
                  <span className="text-[11px] text-[#BBA788] whitespace-nowrap">{preset.subtitle}</span>
                </button>
              );
            })}
          </div>

          {/* Per-seat configuration */}
          <div className="mt-5 divide-y divide-[#C39E63]/14 border-t border-b border-[#C39E63]/14">
            {seats.map((seat) => {
              const palette = PLAYER_PALETTES[seat.color];
              return (
                <div
                  key={seat.color}
                  className={[
                    'flex items-center gap-3 py-3 transition-opacity',
                    seat.enabled ? 'opacity-100' : 'opacity-45',
                  ].join(' ')}
                >
                  <button
                    type="button"
                    onClick={() => toggleSeatEnabled(seat.color)}
                    aria-label={`${seat.enabled ? 'Remove' : 'Add'} ${palette.shortLabel} seat`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-xs font-bold text-[#FAF4E9] transition-transform active:scale-95"
                    style={{
                      background: seat.enabled
                        ? `linear-gradient(145deg, ${palette.light}, ${palette.dark})`
                        : '#2A1910',
                      borderColor: seat.enabled ? 'rgba(255,244,225,0.4)' : 'rgba(195,158,99,0.2)',
                    }}
                  >
                    {palette.shortLabel.slice(0, 1)}
                  </button>

                  <input
                    type="text"
                    value={seat.name}
                    disabled={!seat.enabled}
                    maxLength={14}
                    onChange={(e) => updateSeatName(seat.color, e.target.value)}
                    aria-label={`${palette.shortLabel} player name`}
                    className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-[#C39E63]/18 bg-[#180E09]/80 px-3 text-sm text-[#F5EDE0] placeholder:text-[#8E7A5F] focus:border-[#C39E63] focus:outline-none disabled:cursor-not-allowed"
                  />

                  <button
                    type="button"
                    disabled={!seat.enabled}
                    onClick={() => toggleSeatBot(seat.color)}
                    className={[
                      'inline-flex min-h-[40px] min-w-[78px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-colors',
                      seat.isBot
                        ? 'border-[#C39E63]/22 bg-[#2B1A11] text-[#D8C7AE]'
                        : 'border-[#C39E63]/55 bg-[#46291A] text-[#FAF4E9]',
                    ].join(' ')}
                  >
                    {seat.isBot ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
                    <span>{seat.isBot ? 'Bot' : 'Human'}</span>
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleLaunch}
            className="mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#C39E63] px-6 py-3 text-base font-semibold text-[#1B100A] shadow-lg transition-all hover:bg-[#D2B078] active:scale-[0.99]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start Game</span>
          </button>
        </section>
      </main>
    </div>
  );
};
