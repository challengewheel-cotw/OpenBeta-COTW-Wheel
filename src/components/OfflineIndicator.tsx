import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  message: string;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ message }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-[100] mx-auto flex max-w-md items-center gap-2.5 rounded-xl border border-amber-500/50 bg-[#1a150b]/95 px-3.5 py-2 text-xs font-medium text-amber-200 shadow-xl backdrop-blur-md md:bottom-4 md:right-auto">
      <WifiOff className="h-4 w-4 shrink-0 text-amber-400" />
      <span>{message}</span>
    </div>
  );
};
