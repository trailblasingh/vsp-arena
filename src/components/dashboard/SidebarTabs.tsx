'use client';

import React, { useState } from 'react';
import Leaderboard from './Leaderboard';
import TradeHistory from '../trading/TradeHistory';
import { useGameStore } from '../../store/gameStore';
import { Trophy, History, Award } from 'lucide-react';

export default function SidebarTabs() {
  const [activeTab, setActiveTab] = useState<'ranks' | 'history' | 'achievements'>('ranks');
  const achievements = useGameStore((state) => state.achievements);

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#0d0e11] border border-[#1e2229] rounded-xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
      {/* Tab Selectors */}
      <div className="flex border-b border-[#1e2229] bg-[#090a0c] shrink-0 select-none">
        {/* Ranks (Leaderboard) */}
        <button
          onClick={() => setActiveTab('ranks')}
          className={`flex-1 py-3 flex items-center justify-center gap-1.5 text-[10px] font-bold tracking-wider font-mono uppercase transition-colors border-b-2 ${
            activeTab === 'ranks'
              ? 'text-[#FFD700] border-[#FFD700] bg-[#0d0e11]'
              : 'text-[#848e9c] border-transparent hover:text-white hover:bg-[#13161c]'
          }`}
        >
          <Trophy size={12} />
          <span>Ranks</span>
        </button>

        {/* History (Recent Trades) */}
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-3 flex items-center justify-center gap-1.5 text-[10px] font-bold tracking-wider font-mono uppercase transition-colors border-b-2 ${
            activeTab === 'history'
              ? 'text-[#FFD700] border-[#FFD700] bg-[#0d0e11]'
              : 'text-[#848e9c] border-transparent hover:text-white hover:bg-[#13161c]'
          }`}
        >
          <History size={12} />
          <span>History</span>
        </button>

        {/* Achievements */}
        <button
          onClick={() => setActiveTab('achievements')}
          className={`flex-1 py-3 flex items-center justify-center gap-1.5 text-[10px] font-bold tracking-wider font-mono uppercase transition-colors border-b-2 ${
            activeTab === 'achievements'
              ? 'text-[#FFD700] border-[#FFD700] bg-[#0d0e11]'
              : 'text-[#848e9c] border-transparent hover:text-white hover:bg-[#13161c]'
          }`}
        >
          <Award size={12} />
          <span>Badges</span>
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 custom-scrollbar">
        {activeTab === 'ranks' && <Leaderboard />}
        {activeTab === 'history' && <TradeHistory />}
        {activeTab === 'achievements' && (
          <div className="flex flex-col gap-2.5 overflow-y-auto pr-1">
            <div className="text-[10px] font-bold text-[#848e9c] uppercase tracking-wider mb-1 font-mono border-b border-[#1e2229] pb-1.5">
              Unlocked Achievements
            </div>
            
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`flex items-start gap-3 border p-2.5 rounded-lg font-mono transition-all duration-150 ${
                  ach.unlocked
                    ? 'bg-[#FFD700]/5 border-[#FFD700]/25 text-white shadow-[0_0_8px_rgba(255,215,0,0.02)]'
                    : 'bg-[#181a20]/30 border-[#1f2229]/60 text-[#5d6575]'
                }`}
              >
                <span className={`text-2xl ${!ach.unlocked && 'opacity-30 grayscale'}`}>
                  {ach.icon}
                </span>
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] font-extrabold uppercase ${ach.unlocked ? 'text-[#FFD700]' : 'text-[#848e9c]'}`}>
                      {ach.name}
                    </span>
                    {ach.unlocked && (
                      <span className="text-[7px] bg-[#FFD700]/15 text-[#FFD700] px-1.5 py-0.2 rounded font-black tracking-widest">
                        SECURED
                      </span>
                    )}
                  </div>
                  <span className="text-[9px] leading-relaxed text-[#848e9c]">{ach.description}</span>
                  {ach.unlocked && ach.unlockedAt && (
                    <span className="text-[8px] text-[#5d6575] mt-1">Unlocked: {ach.unlockedAt}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
