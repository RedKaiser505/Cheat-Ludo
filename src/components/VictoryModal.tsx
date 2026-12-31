import React from 'react';
import { Award, RotateCcw } from 'lucide-react';
import { PLAYER_PALETTES, Player } from '../game/types';

interface VictoryModalProps {
  players: Player[];
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  players,
  onPlayAgain,
  onMainMenu,
}) => {
  const ranked = [...players].sort((a, b) => {
    const ar = a.rank ?? 99;
    const br = b.rank ?? 99;
    if (ar !== br) return ar - br;
    const aHome = a.tokens.filter((t) => t === 56).length;
    const bHome = b.tokens.filter((t) => t === 56).length;
    return bHome - aHome;
  });

  const winner = ranked[0];
  const winnerPalette = PLAYER_PALETTES[winner.color];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="victory-title"
        className="walnut-card-surface animate-sheet-enter w-full max-w-md rounded-2xl p-6 text-center"
      >
        <div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg"
          style={{
            background: `linear-gradient(145deg, ${winnerPalette.light}, ${winnerPalette.dark})`,
            border: '1.5px solid #C39E63',
          }}
        >
          <Award className="h-7 w-7 text-[#FAF4E9]" />
        </div>

        <h2 id="victory-title" className="font-display mt-4 text-3xl font-bold text-[#FAF4E9]">
          {winner.name} wins
        </h2>
        <p className="mt-1 text-sm text-[#CBB79A]">
          All four {winnerPalette.shortLabel.toLowerCase()} pawns reached home
        </p>

        <div className="mt-5 divide-y divide-[#C39E63]/14 rounded-xl border border-[#C39E63]/18 bg-[#1C110B]/70 px-4 text-left">
          {ranked.map((p, idx) => {
            const pal = PLAYER_PALETTES[p.color];
            return (
              <div key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm tabular-nums">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="w-5 text-xs font-semibold text-[#C39E63]">#{idx + 1}</span>
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: pal.primary }}
                  />
                  <span className="truncate font-medium text-[#F5EDE0]">{p.name}</span>
                </div>
                <div className="shrink-0 text-xs text-[#C2B094]">
                  {p.stats.captures} cap · {p.stats.sixes} sixes · {p.stats.rolls} rolls
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#C39E63] px-4 py-2.5 text-sm font-semibold text-[#1B100A] transition-colors hover:bg-[#D2B078]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-xl border border-[#C39E63]/30 bg-[#321E14] px-4 py-2.5 text-sm font-medium text-[#F5EDE0] transition-colors hover:bg-[#43281A]"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
