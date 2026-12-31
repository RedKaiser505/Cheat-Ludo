import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { APP_VERSION, GameSettings } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onClose: () => void;
  onNewGame?: () => void;
  onReturnTitle?: () => void;
  showMatchActions?: boolean;
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, description, checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="flex min-h-[56px] w-full items-center justify-between gap-4 border-b border-[#C39E63]/14 py-3 text-left last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C39E63]/70"
  >
    <div className="min-w-0">
      <div className="text-sm font-medium text-[#F5EDE0]">{label}</div>
      <div className="mt-0.5 text-xs text-[#C2B094]">{description}</div>
    </div>
    <span
      className={[
        'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-150',
        checked ? 'border-[#C39E63] bg-[#C39E63]' : 'border-[#C39E63]/30 bg-[#1B100A]',
      ].join(' ')}
    >
      <span
        className={[
          'inline-block h-5 w-5 rounded-full bg-[#FAF4E9] shadow transition-transform duration-150',
          checked ? 'translate-x-6' : 'translate-x-1',
        ].join(' ')}
      />
    </span>
  </button>
);

const UNLOCK_TAPS_REQUIRED = 7;
const UNLOCK_WINDOW_MS = 3500;

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onUpdateSettings,
  onClose,
  onNewGame,
  onReturnTitle,
  showMatchActions = false,
}) => {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const tapTimestampsRef = useRef<number[]>([]);

  // Always re-lock hidden panel whenever Settings closes or opens fresh
  useEffect(() => {
    if (!open) {
      setAdvancedOpen(false);
      tapTimestampsRef.current = [];
    }
  }, [open]);

  if (!open) return null;

  const handleVersionTap = () => {
    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((ts) => now - ts <= UNLOCK_WINDOW_MS);
    recent.push(now);
    tapTimestampsRef.current = recent;

    if (recent.length >= UNLOCK_TAPS_REQUIRED) {
      tapTimestampsRef.current = [];
      setAdvancedOpen(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/68 p-0 sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="walnut-card-surface animate-sheet-enter max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl px-5 pt-4 pb-6 sm:rounded-2xl"
      >
        {/* Mobile grab handle */}
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#C39E63]/30 sm:hidden" />

        <div className="flex items-center justify-between gap-4 border-b border-[#C39E63]/18 pb-3">
          <h2 id="settings-title" className="font-display text-xl font-semibold text-[#F5EDE0]">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[#D8C7AE] transition-colors hover:bg-[#3E2517] hover:text-[#F5EDE0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-1">
          <ToggleRow
            label="Sound effects"
            description="Wooden dice rattle, pawn steps, and chimes"
            checked={settings.soundEnabled}
            onChange={(soundEnabled) => onUpdateSettings({ soundEnabled })}
          />
          <ToggleRow
            label="Haptics"
            description="Light vibration feedback on supported devices"
            checked={settings.hapticsEnabled}
            onChange={(hapticsEnabled) => onUpdateSettings({ hapticsEnabled })}
          />
          <ToggleRow
            label="Fast animations"
            description="Speeds up dice rolls and pawn movement"
            checked={settings.fastMode}
            onChange={(fastMode) => onUpdateSettings({ fastMode })}
          />
          <ToggleRow
            label="Auto-move single pawn"
            description="Moves automatically when only one piece is legal"
            checked={settings.autoMoveSingle}
            onChange={(autoMoveSingle) => onUpdateSettings({ autoMoveSingle })}
          />
          <ToggleRow
            label="Three 6s forfeit turn"
            description="Classic rule canceling the third consecutive 6"
            checked={settings.threeSixesForfeit}
            onChange={(threeSixesForfeit) => onUpdateSettings({ threeSixesForfeit })}
          />
        </div>

        {/* Hidden section unlocked only after tapping the Version row 7 times */}
        {advancedOpen ? (
          <div className="mt-4 rounded-xl border border-[#C39E63]/35 bg-[#1D110A]/90 px-4 py-3">
            <div className="flex items-center justify-between gap-2 pb-1">
              <span className="text-xs font-semibold text-[#C39E63]">Advanced Options</span>
              <button
                type="button"
                onClick={() => setAdvancedOpen(false)}
                className="text-xs text-[#C2B094] underline-offset-2 hover:text-[#F5EDE0] hover:underline"
              >
                Hide
              </button>
            </div>
            <ToggleRow
              label="Corner roll override"
              description="Tap outer corner near player box before rolling for 6"
              checked={settings.cornerAssistEnabled}
              onChange={(cornerAssistEnabled) => onUpdateSettings({ cornerAssistEnabled })}
            />
            <ToggleRow
              label="Silent arm haptic"
              description="Brief micro-pulse when the corner touch registers"
              checked={settings.cornerHapticConfirm}
              onChange={(cornerHapticConfirm) => onUpdateSettings({ cornerHapticConfirm })}
            />
          </div>
        ) : null}

        <div className="mt-4 space-y-2.5">
          <PWAInstallButton variant="row" />

          {showMatchActions ? (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNewGame?.();
                }}
                className="min-h-[44px] whitespace-nowrap rounded-xl border border-[#C39E63]/30 bg-[#3B2316] px-4 py-2 text-sm font-medium text-[#F5EDE0] transition-colors hover:bg-[#4B2D1D]"
              >
                Restart Match
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReturnTitle?.();
                }}
                className="min-h-[44px] whitespace-nowrap rounded-xl border border-[#C39E63]/20 bg-[#23140D] px-4 py-2 text-sm font-medium text-[#D8C7AE] transition-colors hover:bg-[#331E13] hover:text-[#F5EDE0]"
              >
                Main Menu
              </button>
            </div>
          ) : null}
        </div>

        {/* Normal Android-style version footer (7 rapid taps silently unlocks Advanced Options) */}
        <div className="mt-5 flex items-center justify-between border-t border-[#C39E63]/14 pt-3 text-xs text-[#9E8B70]">
          <span>Royal Ludo</span>
          <div
            onClick={handleVersionTap}
            className="cursor-default select-none py-1 tabular-nums"
          >
            Version {APP_VERSION}
          </div>
        </div>
      </div>
    </div>
  );
};
