import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Settings, Volume2, VolumeX } from 'lucide-react';
import {
  HOME_GOAL_POS,
  chooseBotMove,
  createInitialPlayers,
  findCaptures,
  getMovableTokenIndices,
  getNextActivePlayerIndex,
  getTargetPosition,
  rollFairDie,
} from './game/board';
import {
  playCaptureKnock,
  playDiceRattle,
  playHomeChime,
  playPawnHop,
  playSixChime,
  playVictoryChord,
  triggerHaptic,
} from './game/audio';
import {
  appendMatchHistory,
  clearSavedMatch,
  loadMatchHistory,
  loadSavedMatch,
  loadSettings,
  saveMatch,
  saveSettings,
} from './game/storage';
import {
  GameSettings,
  MatchHistoryEntry,
  PLAYER_PALETTES,
  Player,
  PlayerColor,
  SavedMatch,
  ScreenMode,
  TurnPhase,
} from './game/types';
import { DiceControl } from './components/DiceControl';
import { LudoBoard } from './components/LudoBoard';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PlayerTray } from './components/PlayerTray';
import { SettingsModal } from './components/SettingsModal';
import { TitleScreen } from './components/TitleScreen';
import { VictoryModal } from './components/VictoryModal';

const TABLE_BG_SRC = '/src/assets/images/walnut_tabletop_bg_1798698492194.jpg';

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [screen, setScreen] = useState<ScreenMode>('TITLE_MENU');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [players, setPlayers] = useState<Player[]>([]);
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [turnPhase, setTurnPhase] = useState<TurnPhase>('ROLL');
  const [diceValue, setDiceValue] = useState(6);
  const [consecutiveSixes, setConsecutiveSixes] = useState(0);
  const [winners, setWinners] = useState<PlayerColor[]>([]);
  const [turnCount, setTurnCount] = useState(1);
  const [lastMessage, setLastMessage] = useState('Tap the die to roll');
  const [hoppingTokenKey, setHoppingTokenKey] = useState<string | null>(null);

  const [savedMatch, setSavedMatch] = useState<SavedMatch | null>(() => loadSavedMatch());
  const [history, setHistory] = useState<MatchHistoryEntry[]>(() => loadMatchHistory());

  // Ephemeral silent ref for outer corner roll arming (zero re-render, zero visual cue)
  const armedNextRollRef = useRef<boolean>(false);
  const timersRef = useRef<number[]>([]);
  const playersRef = useRef<Player[]>(players);
  const settingsRef = useRef<GameSettings>(settings);
  const activeIdxRef = useRef<number>(activePlayerIndex);
  const diceRef = useRef<number>(diceValue);
  const sixesRef = useRef<number>(consecutiveSixes);
  const turnCountRef = useRef<number>(turnCount);
  const winnersRef = useRef<PlayerColor[]>(winners);
  const lastSeatsRef = useRef<Array<{ color: PlayerColor; name: string; isBot: boolean }>>([]);

  playersRef.current = players;
  settingsRef.current = settings;
  activeIdxRef.current = activePlayerIndex;
  diceRef.current = diceValue;
  sixesRef.current = consecutiveSixes;
  turnCountRef.current = turnCount;
  winnersRef.current = winners;

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      if (patch.cornerAssistEnabled === false) {
        armedNextRollRef.current = false;
      }
      return next;
    });
  }, []);

  // Persist active match when settled
  useEffect(() => {
    if (screen !== 'PLAYING' || players.length < 2) return;
    if (turnPhase !== 'ROLL' && turnPhase !== 'SELECT_MOVE') return;
    const payload: SavedMatch = {
      players,
      activePlayerIndex,
      turnPhase,
      diceValue,
      consecutiveSixes,
      winners,
      lastMessage,
      turnCount,
      updatedAt: Date.now(),
    };
    saveMatch(payload);
    setSavedMatch(payload);
  }, [screen, players, activePlayerIndex, turnPhase, diceValue, consecutiveSixes, winners, lastMessage, turnCount]);

  const activePlayer = players[activePlayerIndex] ?? null;

  const selectableTokenIndices = useMemo(() => {
    if (!activePlayer || turnPhase !== 'SELECT_MOVE') return [];
    return getMovableTokenIndices(activePlayer, diceValue);
  }, [activePlayer, turnPhase, diceValue]);

  // Silent outer corner handler — performs zero visual/state mutation
  const handleCornerPress = useCallback((cornerColor: PlayerColor) => {
    if (screen !== 'PLAYING') return;
    const cfg = settingsRef.current;
    if (!cfg.cornerAssistEnabled) return;
    const cur = playersRef.current[activeIdxRef.current];
    if (!cur || cur.isBot) return;
    if (cornerColor !== cur.color) return;

    armedNextRollRef.current = true;
    if (cfg.cornerHapticConfirm) {
      triggerHaptic(12, true);
    }
  }, [screen]);

  const advanceToNextTurn = useCallback(
    (nextPlayers: Player[], fromIdx: number) => {
      armedNextRollRef.current = false;
      const nextIdx = getNextActivePlayerIndex(nextPlayers, fromIdx);
      const nextPlayer = nextPlayers[nextIdx];
      const nextTurn = turnCountRef.current + 1;
      setTurnCount(nextTurn);
      setActivePlayerIndex(nextIdx);
      setConsecutiveSixes(0);
      setTurnPhase(nextPlayer.isBot ? 'AI_THINKING' : 'ROLL');
      setLastMessage(nextPlayer.isBot ? `${nextPlayer.name} is rolling` : `${nextPlayer.name}'s turn`);
    },
    [],
  );

  const finalizeMove = useCallback(
    (movedPlayers: Player[], moverIdx: number, targetPos: number, rolledValue: number) => {
      const cfg = settingsRef.current;
      const mover = movedPlayers[moverIdx];
      let nextPlayers = movedPlayers.map((p) => ({
        ...p,
        tokens: [...p.tokens] as [number, number, number, number],
        stats: { ...p.stats },
      }));

      let bonusTurn = rolledValue === 6;
      let statusNote = `${mover.name} moved`;

      // Capture detection on outer track non-safe squares
      const captures = findCaptures(nextPlayers, mover.color, targetPos);
      if (captures.length > 0) {
        captures.forEach((hit) => {
          nextPlayers[hit.playerIndex].tokens[hit.tokenIndex] = -1;
        });
        nextPlayers[moverIdx].stats.captures += captures.length;
        bonusTurn = true;
        playCaptureKnock(cfg.soundEnabled);
        triggerHaptic([24, 30, 24], cfg.hapticsEnabled);
        const hitName = nextPlayers[captures[0].playerIndex].name;
        statusNote = `${mover.name} sent ${hitName} home · Roll again`;
      }

      // Check home completion
      if (targetPos === HOME_GOAL_POS) {
        playHomeChime(cfg.soundEnabled);
        triggerHaptic([20, 40, 35], cfg.hapticsEnabled);
        const allHome = nextPlayers[moverIdx].tokens.every((t) => t === HOME_GOAL_POS);
        if (allHome) {
          const nextWinners = [...winnersRef.current, mover.color];
          nextPlayers[moverIdx].rank = nextWinners.length;
          setWinners(nextWinners);
          setPlayers(nextPlayers);

          const remaining = nextPlayers.filter((p) => p.rank === null);
          if (remaining.length <= 1) {
            if (remaining.length === 1) {
              const lastIdx = nextPlayers.findIndex((p) => p.color === remaining[0].color);
              if (lastIdx >= 0) {
                nextPlayers[lastIdx].rank = nextPlayers.length;
              }
            }
            const champion = nextPlayers.find((p) => p.rank === 1) ?? nextPlayers[moverIdx];
            playVictoryChord(cfg.soundEnabled);
            triggerHaptic([40, 50, 40, 50, 80], cfg.hapticsEnabled);
            clearSavedMatch();
            setSavedMatch(null);
            setPlayers(nextPlayers);
            setTurnPhase('GAME_OVER');
            setScreen('GAME_OVER');
            setLastMessage(`${champion.name} wins`);
            setHistory(
              appendMatchHistory({
                id: `${Date.now()}`,
                winnerName: champion.name,
                winnerColor: champion.color,
                playerCount: nextPlayers.length,
                turns: turnCountRef.current,
                finishedAt: Date.now(),
              }),
            );
            return;
          }

          statusNote = `${mover.name} finished #${nextWinners.length}`;
          bonusTurn = false;
        } else {
          bonusTurn = true;
          statusNote = `${mover.name} reached home · Roll again`;
        }
      } else if (captures.length === 0 && rolledValue === 6) {
        statusNote = `${mover.name} rolled a 6 · Roll again`;
      }

      setPlayers(nextPlayers);
      setLastMessage(statusNote);

      if (bonusTurn && nextPlayers[moverIdx].rank === null) {
        armedNextRollRef.current = false;
        setTurnPhase(mover.isBot ? 'AI_THINKING' : 'ROLL');
      } else {
        schedule(() => advanceToNextTurn(nextPlayers, moverIdx), cfg.fastMode ? 220 : 380);
      }
    },
    [advanceToNextTurn, schedule],
  );

  const executeTokenMove = useCallback(
    (moverIdx: number, tokenIndex: number, rolledValue: number) => {
      const cfg = settingsRef.current;
      const curPlayers = playersRef.current;
      const mover = curPlayers[moverIdx];
      if (!mover) return;

      const startPos = mover.tokens[tokenIndex];
      const targetPos = getTargetPosition(startPos, rolledValue);
      if (targetPos > HOME_GOAL_POS) return;

      setTurnPhase('MOVING');
      const tokenKey = `${mover.color}-${tokenIndex}`;
      const stepMs = cfg.fastMode ? 75 : 130;

      // Leaving yard jumps straight onto tile 0
      if (startPos === -1) {
        const nextPlayers = curPlayers.map((p, idx) => {
          if (idx !== moverIdx) return p;
          const nextTokens = [...p.tokens] as [number, number, number, number];
          nextTokens[tokenIndex] = 0;
          return { ...p, tokens: nextTokens };
        });
        setPlayers(nextPlayers);
        setHoppingTokenKey(tokenKey);
        playPawnHop(cfg.soundEnabled);
        triggerHaptic(14, cfg.hapticsEnabled);
        schedule(() => {
          setHoppingTokenKey(null);
          finalizeMove(nextPlayers, moverIdx, 0, rolledValue);
        }, stepMs + 40);
        return;
      }

      // Step-by-step animated hopping
      let currentStep = startPos;
      const stepOnce = () => {
        currentStep += 1;
        const nextPlayers = playersRef.current.map((p, idx) => {
          if (idx !== moverIdx) return p;
          const nextTokens = [...p.tokens] as [number, number, number, number];
          nextTokens[tokenIndex] = currentStep;
          return { ...p, tokens: nextTokens };
        });
        setPlayers(nextPlayers);
        setHoppingTokenKey(tokenKey);
        playPawnHop(cfg.soundEnabled);

        if (currentStep < targetPos) {
          schedule(stepOnce, stepMs);
        } else {
          schedule(() => {
            setHoppingTokenKey(null);
            finalizeMove(nextPlayers, moverIdx, targetPos, rolledValue);
          }, stepMs + 30);
        }
      };

      stepOnce();
    },
    [finalizeMove, schedule],
  );

  const performRoll = useCallback(() => {
    const curIdx = activeIdxRef.current;
    const curPlayers = playersRef.current;
    const player = curPlayers[curIdx];
    const cfg = settingsRef.current;
    if (!player) return;

    setTurnPhase('ROLLING');
    setLastMessage(`${player.name} rolling...`);
    playDiceRattle(cfg.soundEnabled);
    triggerHaptic(16, cfg.hapticsEnabled);

    // Capture armed roll state once, then immediately disarm for next roll
    const shouldForceSix = !player.isBot && cfg.cornerAssistEnabled && armedNextRollRef.current;
    armedNextRollRef.current = false;

    const result = shouldForceSix ? 6 : rollFairDie();
    const rollDuration = cfg.fastMode ? 240 : 420;

    schedule(() => {
      setDiceValue(result);
      diceRef.current = result;

      const updatedPlayers = playersRef.current.map((p, idx) => {
        if (idx !== curIdx) return p;
        return {
          ...p,
          stats: {
            ...p.stats,
            rolls: p.stats.rolls + 1,
            sixes: p.stats.sixes + (result === 6 ? 1 : 0),
          },
        };
      });
      setPlayers(updatedPlayers);

      if (result === 6) {
        playSixChime(cfg.soundEnabled);
      }

      const nextSixes = result === 6 ? sixesRef.current + 1 : 0;
      setConsecutiveSixes(nextSixes);

      // Optional classic Three 6s Forfeit rule
      if (cfg.threeSixesForfeit && nextSixes >= 3) {
        setLastMessage(`${player.name} rolled three 6s · Turn passed`);
        schedule(() => advanceToNextTurn(updatedPlayers, curIdx), cfg.fastMode ? 360 : 650);
        return;
      }

      const legal = getMovableTokenIndices(updatedPlayers[curIdx], result);
      if (legal.length === 0) {
        setLastMessage(
          result === 6
            ? `${player.name} has no valid move`
            : `${player.name} rolled ${result} · No move`,
        );
        schedule(() => advanceToNextTurn(updatedPlayers, curIdx), cfg.fastMode ? 360 : 620);
        return;
      }

      // Bot chooses automatically
      if (player.isBot) {
        setLastMessage(`${player.name} rolled ${result}`);
        const pick = chooseBotMove(updatedPlayers, curIdx, result, legal);
        schedule(() => executeTokenMove(curIdx, pick, result), cfg.fastMode ? 240 : 460);
        return;
      }

      // Human auto-move if only 1 legal move and preference enabled
      if (legal.length === 1 && cfg.autoMoveSingle) {
        setLastMessage(`${player.name} rolled ${result}`);
        schedule(() => executeTokenMove(curIdx, legal[0], result), cfg.fastMode ? 160 : 280);
        return;
      }

      setTurnPhase('SELECT_MOVE');
      setLastMessage(`${player.name} rolled ${result} · Choose a pawn`);
    }, rollDuration);
  }, [advanceToNextTurn, executeTokenMove, schedule]);

  // Automatic AI bot turn loop
  useEffect(() => {
    if (screen !== 'PLAYING' || turnPhase !== 'AI_THINKING') return;
    const player = players[activePlayerIndex];
    if (!player || !player.isBot) return;
    const delay = settings.fastMode ? 300 : 580;
    const id = schedule(() => performRoll(), delay);
    return () => {
      window.clearTimeout(id);
      timersRef.current = timersRef.current.filter((t) => t !== id);
    };
  }, [screen, turnPhase, activePlayerIndex, players, settings.fastMode, performRoll, schedule]);

  // Desktop Space/Enter roll shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'PLAYING' || settingsOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.code === 'Space' || e.code === 'Enter') && turnPhase === 'ROLL' && activePlayer && !activePlayer.isBot) {
        e.preventDefault();
        performRoll();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, settingsOpen, turnPhase, activePlayer, performRoll]);

  const handleStartGame = useCallback(
    (seats: Array<{ color: PlayerColor; name: string; isBot: boolean }>) => {
      clearAllTimers();
      armedNextRollRef.current = false;
      lastSeatsRef.current = seats;
      const fresh = createInitialPlayers(seats);
      setPlayers(fresh);
      setActivePlayerIndex(0);
      setDiceValue(6);
      setConsecutiveSixes(0);
      setWinners([]);
      setTurnCount(1);
      setHoppingTokenKey(null);
      setTurnPhase(fresh[0].isBot ? 'AI_THINKING' : 'ROLL');
      setLastMessage(`${fresh[0].name}'s turn · Roll the die`);
      setScreen('PLAYING');
    },
    [clearAllTimers],
  );

  const handleResumeMatch = useCallback(() => {
    if (!savedMatch) return;
    clearAllTimers();
    armedNextRollRef.current = false;
    lastSeatsRef.current = savedMatch.players.map((p) => ({
      color: p.color,
      name: p.name,
      isBot: p.isBot,
    }));
    setPlayers(savedMatch.players);
    setActivePlayerIndex(savedMatch.activePlayerIndex);
    setDiceValue(savedMatch.diceValue);
    setConsecutiveSixes(savedMatch.consecutiveSixes);
    setWinners(savedMatch.winners);
    setTurnCount(savedMatch.turnCount);
    setLastMessage(savedMatch.lastMessage);
    setHoppingTokenKey(null);
    const active = savedMatch.players[savedMatch.activePlayerIndex];
    setTurnPhase(
      active?.isBot ? 'AI_THINKING' : savedMatch.turnPhase === 'SELECT_MOVE' ? 'SELECT_MOVE' : 'ROLL',
    );
    setScreen('PLAYING');
  }, [savedMatch, clearAllTimers]);

  const handleRestartMatch = useCallback(() => {
    const seats =
      lastSeatsRef.current.length >= 2
        ? lastSeatsRef.current
        : playersRef.current.map((p) => ({ color: p.color, name: p.name, isBot: p.isBot }));
    handleStartGame(seats);
  }, [handleStartGame]);

  const handleReturnTitle = useCallback(() => {
    clearAllTimers();
    armedNextRollRef.current = false;
    setScreen('TITLE_MENU');
    setSavedMatch(loadSavedMatch());
  }, [clearAllTimers]);

  const handleTokenClick = useCallback(
    (color: PlayerColor, tokenIndex: number) => {
      if (turnPhase !== 'SELECT_MOVE' || !activePlayer || activePlayer.isBot) return;
      if (color !== activePlayer.color) return;
      if (!selectableTokenIndices.includes(tokenIndex)) return;
      executeTokenMove(activePlayerIndex, tokenIndex, diceValue);
    },
    [turnPhase, activePlayer, selectableTokenIndices, executeTokenMove, activePlayerIndex, diceValue],
  );

  const canHumanRoll = Boolean(screen === 'PLAYING' && turnPhase === 'ROLL' && activePlayer && !activePlayer.isBot);

  const getPlayerStatus = (player: Player): string => {
    if (player.rank) return `#${player.rank} Finish`;
    if (activePlayer?.id !== player.id) return player.isBot ? 'Bot' : 'Waiting';
    if (turnPhase === 'ROLL') return 'Your turn';
    if (turnPhase === 'ROLLING' || turnPhase === 'AI_THINKING') return 'Rolling';
    if (turnPhase === 'SELECT_MOVE') return 'Move pawn';
    if (turnPhase === 'MOVING') return 'Moving';
    return '';
  };

  // Ordered seat lookup for mobile top/bottom corner trays around the board
  const seatByColor = useMemo(() => {
    const map = new Map<PlayerColor, Player>();
    players.forEach((p) => map.set(p.color, p));
    return map;
  }, [players]);

  const topSeats = (['red', 'green'] as PlayerColor[])
    .map((c) => seatByColor.get(c))
    .filter((p): p is Player => Boolean(p));
  const bottomSeats = (['yellow', 'blue'] as PlayerColor[])
    .map((c) => seatByColor.get(c))
    .filter((p): p is Player => Boolean(p));

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#1C110B] text-[#F5EDE0]">
      {/* Rich walnut tabletop background photography with warm readability vignette */}
      <img
        src={TABLE_BG_SRC}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-85"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(28, 17, 11, 0.16) 0%, rgba(16, 9, 6, 0.68) 100%)',
        }}
      />

      {/* Foreground app surface */}
      <div className="relative z-10 flex min-h-dvh flex-col">
        {screen === 'TITLE_MENU' ? (
          <TitleScreen
            savedMatch={savedMatch}
            history={history}
            onResumeMatch={handleResumeMatch}
            onStartGame={handleStartGame}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : (
          <div className="pt-safe pb-safe mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-3 sm:px-6">
            {/* Compact header bar (< 52px on mobile) */}
            <header className="flex h-13 shrink-0 items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReturnTitle}
                aria-label="Back to menu"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl px-2 text-sm font-medium text-[#DFCEB2] transition-colors hover:bg-[#2C1B12]/70 hover:text-[#FAF4E9]"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="font-display text-base font-semibold text-[#F5EDE0]">Royal Ludo</span>
              </button>

              <div className="hidden items-center gap-2 text-xs text-[#CBB79A] tabular-nums sm:flex">
                <span>Turn {turnCount}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[240px] text-[#EDE1CC]">{lastMessage}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                  aria-label={settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C39E63]/20 bg-[#2C1B12]/80 text-[#DFCEB2] transition-colors hover:bg-[#3E2619] hover:text-[#F5EDE0]"
                >
                  {settings.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  aria-label="Open settings"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C39E63]/20 bg-[#2C1B12]/80 text-[#DFCEB2] transition-colors hover:bg-[#3E2619] hover:text-[#F5EDE0]"
                >
                  <Settings className="h-4 w-4" />
                </button>
              </div>
            </header>

            {/* Active Tabletop Grid: stacked portrait on mobile, balanced 2-column on desktop */}
            <main className="flex flex-1 flex-col items-center justify-center gap-3 py-1 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
              {/* Mobile top player trays */}
              {topSeats.length > 0 ? (
                <div
                  className={[
                    'grid w-full max-w-[min(94vw,620px)] gap-2 lg:hidden',
                    topSeats.length === 2 ? 'grid-cols-2' : 'grid-cols-1',
                  ].join(' ')}
                >
                  {topSeats.map((p) => (
                    <PlayerTray
                      key={p.id}
                      player={p}
                      isActive={activePlayer?.id === p.id}
                      statusText={getPlayerStatus(p)}
                      onCornerPress={handleCornerPress}
                      compact
                    />
                  ))}
                </div>
              ) : null}

              {/* Centerpiece wooden Ludo board */}
              <div className="flex w-full items-center justify-center lg:col-span-7 xl:col-span-8">
                <div className="w-full max-w-[min(94vw,calc(100dvh-295px),640px)] lg:max-w-[min(100%,calc(100dvh-105px),680px)]">
                  {activePlayer ? (
                    <LudoBoard
                      players={players}
                      activeColor={activePlayer.color}
                      selectableTokenIndices={selectableTokenIndices}
                      canSelectMove={turnPhase === 'SELECT_MOVE' && !activePlayer.isBot}
                      hoppingTokenKey={hoppingTokenKey}
                      onTokenClick={handleTokenClick}
                      onCornerPress={handleCornerPress}
                    />
                  ) : null}
                </div>
              </div>

              {/* Mobile bottom player trays */}
              {bottomSeats.length > 0 ? (
                <div
                  className={[
                    'grid w-full max-w-[min(94vw,620px)] gap-2 lg:hidden',
                    bottomSeats.length === 2 ? 'grid-cols-2' : 'grid-cols-1',
                  ].join(' ')}
                >
                  {bottomSeats.map((p) => (
                    <PlayerTray
                      key={p.id}
                      player={p}
                      isActive={activePlayer?.id === p.id}
                      statusText={getPlayerStatus(p)}
                      onCornerPress={handleCornerPress}
                      compact
                    />
                  ))}
                </div>
              ) : null}

              {/* Mobile bottom thumb-zone die & turn prompt */}
              <div className="flex w-full max-w-[min(94vw,620px)] items-center justify-between gap-4 rounded-2xl border border-[#C39E63]/20 bg-[#24160F]/85 px-4 py-2.5 lg:hidden">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {activePlayer ? (
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: PLAYER_PALETTES[activePlayer.color].primary }}
                      />
                    ) : null}
                    <span className="truncate font-display text-base font-semibold text-[#FAF4E9]">
                      {activePlayer?.name}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-xs text-[#CBB79A]">{lastMessage}</div>
                </div>
                {activePlayer ? (
                  <DiceControl
                    value={diceValue}
                    rolling={turnPhase === 'ROLLING'}
                    canRoll={canHumanRoll}
                    activeColor={activePlayer.color}
                    onRoll={performRoll}
                    size="sm"
                  />
                ) : null}
              </div>

              {/* Desktop side rail: Turn card, Ivory Die, and Player Roster */}
              <aside className="hidden w-full flex-col gap-4 lg:col-span-5 lg:flex xl:col-span-4">
                <div className="walnut-card-surface rounded-2xl p-6 text-center">
                  {activePlayer ? (
                    <>
                      <div className="text-xs font-medium text-[#C2B094] tabular-nums">
                        Turn {turnCount} · {PLAYER_PALETTES[activePlayer.color].shortLabel}
                      </div>
                      <h2 className="font-display mt-1 text-2xl font-bold text-[#FAF4E9]">
                        {activePlayer.name}
                      </h2>
                      <p className="mt-1 min-h-[20px] text-sm text-[#D8C7AE]">{lastMessage}</p>

                      <div className="mt-5 flex justify-center">
                        <DiceControl
                          value={diceValue}
                          rolling={turnPhase === 'ROLLING'}
                          canRoll={canHumanRoll}
                          activeColor={activePlayer.color}
                          onRoll={performRoll}
                          size="lg"
                          hintText={
                            canHumanRoll
                              ? 'Tap die or press Space'
                              : turnPhase === 'SELECT_MOVE'
                                ? 'Select a highlighted pawn'
                                : activePlayer.isBot
                                  ? 'Bot taking turn'
                                  : ''
                          }
                        />
                      </div>
                    </>
                  ) : null}
                </div>

                <div className="space-y-2">
                  {players.map((p) => (
                    <PlayerTray
                      key={p.id}
                      player={p}
                      isActive={activePlayer?.id === p.id}
                      statusText={getPlayerStatus(p)}
                      onCornerPress={handleCornerPress}
                    />
                  ))}
                </div>
              </aside>
            </main>
          </div>
        )}
      </div>

      {/* Modals & Offline Banner */}
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onUpdateSettings={updateSettings}
        onClose={() => setSettingsOpen(false)}
        onNewGame={handleRestartMatch}
        onReturnTitle={handleReturnTitle}
        showMatchActions={screen !== 'TITLE_MENU'}
      />

      {screen === 'GAME_OVER' && players.length > 0 ? (
        <VictoryModal
          players={players}
          onPlayAgain={handleRestartMatch}
          onMainMenu={handleReturnTitle}
        />
      ) : null}

      <OfflineIndicator />
    </div>
  );
}
