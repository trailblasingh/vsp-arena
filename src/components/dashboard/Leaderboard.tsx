'use client';

import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { Trophy, Edit2, Check } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Leaderboard() {
  const leaderboard = useGameStore((state) => state.leaderboard);
  const userName = useGameStore((state) => state.userName);
  const setUserName = useGameStore((state) => state.setUserName);

  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(userName);

  const handleSaveName = () => {
    const trimmed = tempName.trim();
    if (trimmed && trimmed.length <= 15) {
      setUserName(trimmed);
      setIsEditing(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-[#151515] pb-3">
        <span className="text-xs font-bold text-[#808080] uppercase tracking-wider flex items-center gap-1.5">
          <Trophy size={14} className="text-[#FFD700]" />
          <span>Local Leaderboard</span>
        </span>

        {/* User Name Editor */}
        <div className="flex items-center gap-2">
          {isEditing ? (
            <div className="flex items-center gap-1 bg-[#151515] border border-[#222] rounded px-1.5 py-0.5">
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                maxLength={15}
                className="bg-transparent text-xs text-white outline-none w-24 font-bold"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName();
                }}
              />
              <button onClick={handleSaveName} className="text-[#00FF88] p-0.5">
                <Check size={12} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1 text-[10px] text-[#A0A0A0] hover:text-[#FFD700] bg-[#151515] border border-[#222] px-2 py-0.5 rounded font-bold transition-all"
            >
              <span>Edit Name ({userName})</span>
              <Edit2 size={8} />
            </button>
          )}
        </div>
      </div>

      {/* Target Challenge Banner */}
      <div className="bg-[#FF3D71]/10 border border-[#FF3D71]/20 px-3 py-2 rounded-lg text-center select-none font-mono">
        <span className="text-[9px] text-[#FF3D71] font-bold uppercase block tracking-wider mb-0.5">💥 BOSS CHALLENGE</span>
        <span className="text-[10px] text-white font-extrabold">Beat Vikash Singh&apos;s Target: $500.00</span>
      </div>

      {/* Leaderboard Table */}
      <div className="flex flex-col gap-2 mt-1">
        {/* Table Header */}
        <div className="grid grid-cols-12 text-[9px] text-[#606060] font-mono uppercase font-bold tracking-wider px-3 pb-1 border-b border-[#131313]">
          <span className="col-span-2 text-center">Rank</span>
          <span className="col-span-4">Name</span>
          <span className="col-span-3 text-right">Balance</span>
          <span className="col-span-3 text-right">Stats</span>
        </div>

        {/* Rows */}
        {leaderboard.map((entry, idx) => {
          const isUser = entry.name === userName;
          const rank = idx + 1;

          // Rank badge styling
          let rankColor = 'text-[#808080]';
          if (rank === 1) rankColor = 'text-[#FFD700] drop-shadow-[0_0_5px_rgba(255,215,0,0.4)]';
          else if (rank === 2) rankColor = 'text-[#C0C0C0]';
          else if (rank === 3) rankColor = 'text-[#CD7F32]';

          return (
            <motion.div
              layout
              key={entry.name + entry.balance}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className={`grid grid-cols-12 items-center text-xs font-semibold py-2 px-3 rounded-xl border ${
                isUser
                  ? 'bg-[#FFD700]/5 border-[#FFD700]/20 text-white shadow-[0_0_10px_rgba(255,215,0,0.05)]'
                  : 'bg-[#121212]/50 border-[#1c1c1c] text-[#A0A0A0]'
              }`}
            >
              {/* Rank */}
              <span className={`col-span-2 text-center font-mono font-bold text-sm ${rankColor}`}>
                #{rank}
              </span>

              {/* Name */}
              <span className={`col-span-4 truncate font-bold ${isUser ? 'text-[#FFD700]' : 'text-white'}`}>
                {entry.name}
              </span>

              {/* Balance */}
              <span className="col-span-3 text-right font-mono font-bold text-white">
                ${entry.balance.toFixed(0)}
              </span>

              {/* Win Rate & Streak details */}
              <span className="col-span-3 text-right font-mono text-[10px] text-[#606060]">
                {entry.winRate}% WR / {entry.winStreak}🔥
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
