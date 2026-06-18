'use client';

import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { Target, Shield } from 'lucide-react';

export default function DailyChallenge() {
  const dailyChallenge = useGameStore((state) => state.dailyChallenge);
  
  const { goal, highestBalance, badge } = dailyChallenge;

  // Map starting $50 to ending $100 as 0-100%
  const progressPercent = Math.min(
    100,
    Math.max(0, ((highestBalance - 50) / (goal - 50)) * 100)
  );

  // Badge configuration
  const getBadgeConfig = (b: string) => {
    switch (b) {
      case 'Bronze':
        return { color: 'text-[#CD7F32] bg-[#CD7F32]/10 border-[#CD7F32]/20', name: 'Bronze' };
      case 'Silver':
        return { color: 'text-[#E0E0E0] bg-[#E0E0E0]/10 border-[#E0E0E0]/20', name: 'Silver' };
      case 'Gold':
        return { color: 'text-[#FFD700] bg-[#FFD700]/10 border-[#FFD700]/20', name: 'Gold' };
      case 'Diamond':
        return { color: 'text-[#B9F2FF] bg-[#B9F2FF]/10 border-[#B9F2FF]/20', name: 'Diamond' };
      default:
        return null;
    }
  };

  const badgeConfig = getBadgeConfig(badge);

  return (
    <div className="bg-[#0d0e11] border border-[#1e2229] rounded-xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.4)] flex flex-col gap-3 shrink-0 font-mono select-none">
      {/* Header */}
      <div className="flex justify-between items-center">
        <span className="text-[10px] font-bold text-[#848e9c] uppercase tracking-wider flex items-center gap-1.5">
          <Target size={12} className="text-[#FFD700]" />
          <span>Daily Quest</span>
        </span>
        <span className="text-[10px] font-bold text-white uppercase">
          Goal: $50 → $100
        </span>
      </div>

      {/* Progress Bar & Percentage */}
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between text-[10px] font-bold text-[#848e9c]">
          <span>Peak: ${highestBalance.toFixed(0)}</span>
          <span className="text-[#08FF8B]">{progressPercent.toFixed(0)}%</span>
        </div>

        {/* Progress bar tracks custom ticks */}
        <div className="w-full h-2.5 bg-[#181a20] border border-[#2b2d35] rounded-full overflow-hidden flex">
          <div
            className="h-full bg-gradient-to-r from-[#FFD700] to-[#08FF8B] transition-all duration-500 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Badges checklist in horizontal compact row */}
      <div className="flex justify-between border-t border-[#1e2229] pt-2.5 mt-0.5 text-[9px] font-bold text-[#5d6575]">
        {[
          { label: 'Bronze', limit: 60, color: 'text-[#CD7F32]' },
          { label: 'Silver', limit: 80, color: 'text-[#E0E0E0]' },
          { label: 'Gold', limit: 100, color: 'text-[#FFD700]' },
          { label: 'Diamond', limit: 150, color: 'text-[#B9F2FF]' },
        ].map((item) => {
          const reached = highestBalance >= item.limit;
          return (
            <div
              key={item.label}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded border transition-all ${
                reached
                  ? `${item.color} border-current/25 bg-current/5`
                  : 'border-transparent text-[#2b2d35]'
              }`}
            >
              <Shield size={10} className={reached ? 'animate-pulse' : ''} />
              <span>${item.limit}</span>
            </div>
          );
        })}
      </div>

      {badgeConfig && (
        <div className="flex justify-center mt-0.5">
          <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold tracking-wide uppercase ${badgeConfig.color}`}>
            Rank achieved: {badgeConfig.name} Trader
          </span>
        </div>
      )}
    </div>
  );
}
