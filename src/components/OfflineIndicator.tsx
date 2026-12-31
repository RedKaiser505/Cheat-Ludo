import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl border border-[#C39E63]/35 bg-[#2C1B12]/95 px-3 py-2 text-xs font-medium text-[#F5EDE0] shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#C39E63]" />
      <span>Offline mode · Local play ready</span>
    </div>
  );
};
