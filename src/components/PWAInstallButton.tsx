import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'row' | 'button';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'button' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    if (variant === 'row') {
      return (
        <button
          type="button"
          onClick={install}
          className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border border-[#C39E63]/30 bg-[#3B2316] px-4 py-2.5 text-left text-sm font-medium text-[#F5EDE0] transition-colors hover:bg-[#492B1B]"
        >
          <span>Install on device</span>
          <Download className="h-4 w-4 shrink-0 text-[#C39E63]" />
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#C39E63]/40 bg-[#3B2316] px-4 py-2 text-sm font-medium text-[#F5EDE0] transition-colors hover:bg-[#492B1B]"
      >
        <Download className="h-4 w-4 shrink-0 text-[#C39E63]" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'row'
              ? 'flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border border-[#C39E63]/25 bg-[#331E13] px-4 py-2.5 text-left text-sm font-medium text-[#F5EDE0] transition-colors hover:bg-[#43281A]'
              : 'inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#C39E63]/35 bg-[#331E13] px-4 py-2 text-sm font-medium text-[#F5EDE0] transition-colors hover:bg-[#43281A]'
          }
        >
          <span>Add to Home Screen</span>
          <Download className="h-4 w-4 shrink-0 text-[#C39E63]" />
        </button>

        {showIOSGuide ? (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4">
            <div className="walnut-card-surface w-full max-w-xs rounded-2xl p-5">
              <h3 className="font-display text-lg font-semibold text-[#F5EDE0]">Add to Home Screen</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D8C7AE]">
                1. Tap the <strong className="text-[#F5EDE0]">Share</strong> button in Safari.
                <br />
                2. Choose <strong className="text-[#F5EDE0]">Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 min-h-[44px] w-full rounded-xl bg-[#C39E63] px-4 py-2 text-sm font-semibold text-[#1E120B]"
              >
                Done
              </button>
            </div>
          </div>
        ) : null}
      </>
    );
  }

  return null;
};
