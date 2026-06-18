'use client';

import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { useCountdown } from '../../hooks/useCountdown';
import { Clock } from 'lucide-react';

export default function SocialReset() {
  const cooldownStart = useGameStore((state) => state.cooldownStart);

  // 5 minute cooldown calculation (300 seconds)
  const cooldownEndTimestamp = cooldownStart ? cooldownStart + 300 : null;
  const remainingCooldown = useCountdown(cooldownEndTimestamp);

  const isCooldownActive = remainingCooldown > 0;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isCooldownActive) {
    return (
      <div className="text-xs text-[#808080] font-semibold flex items-center gap-1.5 justify-center py-2 px-3 bg-[#151515] border border-[#222] rounded-xl">
        <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-pulse" />
        <span>Demo refill available immediately!</span>
      </div>
    );
  }

  return (
    <div className="bg-[#141414] border border-[#222] p-4 rounded-xl flex flex-col items-center text-center gap-2">
      <Clock className="text-[#FFD700] animate-pulse" size={20} />
      <div className="text-xs text-[#808080] font-semibold">
        Refill Cooldown Active
      </div>
      <div className="text-xl font-mono font-bold text-white">
        Next Reset In: {formatTime(remainingCooldown)}
      </div>
      <p className="text-[10px] text-[#505050] leading-normal">
        To prevent spam, refills are restricted to once every 5 minutes.
      </p>
    </div>
  );
}
