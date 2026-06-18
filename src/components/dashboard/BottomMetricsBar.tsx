'use client';
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { motion, useAnimation } from 'framer-motion';
import { Wallet, Percent, Award, Flame, Target } from 'lucide-react';

export default function BottomMetricsBar() {
  const balance = useGameStore((state) => state.balance);
  const trades = useGameStore((state) => state.trades);
  const streakCount = useGameStore((state) => state.streakCount);
  const maxStreak = useGameStore((state) => state.maxStreak);
  const dailyChallenge = useGameStore((state) => state.dailyChallenge);

  const [prevBalance, setPrevBalance] = useState(balance);
  const balanceControls = useAnimation();

  // Balance animations
  useEffect(() => {
    if (balance > prevBalance) {
      balanceControls.start({
        color: '#08FF8B',
        scale: [1, 1.08, 1],
        transition: { duration: 0.3 }
      });
    } else if (balance < prevBalance) {
      balanceControls.start({
        color: '#FF3D71',
        scale: [1, 0.92, 1],
        transition: { duration: 0.3 }
      });
    }
    setPrevBalance(balance);
  }, [balance, prevBalance, balanceControls]);

  const totalTrades = trades.length;
  const wins = trades.filter((t) => t.status === 'WON').length;
  const winRate = totalTrades > 0 ? Math.round((wins / totalTrades) * 100) : 0;

  const lastSixTrades = trades.slice(0, 6).reverse(); // Reverse so older of the 6 is left, newest is right
  const dotSlots = Array.from({ length: 6 });

  // Win Rate text helper
  let ratingText = 'No Trades';
  let ratingColor = 'text-[#808080]';
  if (totalTrades > 0) {
    if (winRate >= 70) {
      ratingText = 'PRO';
      ratingColor = 'text-[#FFD700]';
    } else if (winRate >= 50) {
      ratingText = 'GAIN';
      ratingColor = 'text-[#08FF8B]';
    } else {
      ratingText = 'BEG';
      ratingColor = 'text-[#FF3D71]';
    }
  }

  // Streak status text
  let streakText = 'No Streak';
  let streakIcon = <Flame size={12} className="text-[#848e9c]" />;
  if (streakCount >= 10) {
    streakText = `WIZARD ⚡`;
  } else if (streakCount >= 5) {
    streakText = `FIRE 🚀`;
    streakIcon = <Flame size={12} className="text-orange-500" />;
  } else if (streakCount >= 3) {
    streakText = `HOT 🔥`;
    streakIcon = <Flame size={12} className="text-[#FF3D71]" />;
  } else if (streakCount > 0) {
    streakText = `${streakCount} Wins`;
    streakIcon = <Flame size={12} className="text-[#08FF8B]" />;
  }

  // Goal Progress (ends at $100)
  const { goal, highestBalance, badge } = dailyChallenge;
  const goalProgress = Math.min(100, Math.max(0, ((highestBalance - 50) / (goal - 50)) * 100));

  return (
    <div className="w-full bg-[#0d0e11] border-t border-[#1e2229] h-12 px-6 flex items-center justify-between text-xs font-mono select-none">
      {/* 1. Wallet Balance */}
      <div className="flex items-center gap-2">
        <Wallet size={14} className="text-[#FFD700]" />
        <span className="text-[#5d6575] font-bold">BAL:</span>
        <motion.span
          animate={balanceControls}
          className="text-white font-extrabold text-sm font-mono tracking-wide"
        >
          ${balance.toFixed(2)}
        </motion.span>
      </div>

      {/* 2. Win Rate */}
      <div className="flex items-center gap-2 border-l border-[#1e2229] pl-6">
        <Percent size={14} className="text-[#08FF8B]" />
        <span className="text-[#5d6575] font-bold">WR:</span>
        <span className="text-white font-extrabold">{totalTrades > 0 ? `${winRate}%` : '—'}</span>
        {totalTrades > 0 && (
          <span className={`text-[9px] font-bold bg-[#1a1c22] px-1 rounded ${ratingColor}`}>
            {ratingText}
          </span>
        )}
      </div>

      {/* 3. Trades Stats & Visual Matrix */}
      <div className="hidden sm:flex items-center gap-2 border-l border-[#1e2229] pl-6">
        <Award size={14} className="text-[#848e9c]" />
        <span className="text-[#5d6575] font-bold">HISTORY:</span>
        <div className="flex items-center gap-1.5 ml-1">
          {dotSlots.map((_, idx) => {
            const trade = lastSixTrades[idx];
            if (!trade) {
              return (
                <div
                  key={idx}
                  className="w-2.5 h-2.5 rounded-full bg-[#181a20] border border-[#2b2d35]"
                  title="No trade yet"
                />
              );
            }
            const isWon = trade.status === 'WON';
            return (
              <div
                key={trade.id}
                className={`w-2.5 h-2.5 rounded-full shadow-[0_0_6px_currentColor] transition-all duration-300 ${
                  isWon
                    ? 'bg-[#08FF8B] text-[#08FF8B]/50'
                    : 'bg-[#FF3D71] text-[#FF3D71]/50'
                }`}
                title={`${trade.type} ${isWon ? 'Won' : 'Lost'}`}
              />
            );
          })}
        </div>
        <span className="text-[#5d6575] font-mono text-[10px] ml-1.5">({totalTrades})</span>
      </div>

      {/* 4. Streaks */}
      <div className="flex items-center gap-2 border-l border-[#1e2229] pl-6">
        {streakIcon}
        <span className="text-[#5d6575] font-bold">STREAK:</span>
        <span className="text-white font-extrabold">{streakText}</span>
        <span className="text-[9px] text-[#5d6575] hidden md:inline">(Max: {maxStreak})</span>
      </div>

      {/* 5. Daily Goal Progress */}
      <div className="hidden md:flex items-center gap-3 border-l border-[#1e2229] pl-6">
        <Target size={14} className="text-[#FFD700]" />
        <span className="text-[#5d6575] font-bold">GOAL:</span>
        <div className="flex items-center gap-2">
          <div className="w-20 h-1.5 bg-[#181a20] rounded-full overflow-hidden border border-[#2b2d35]">
            <div
              className="h-full bg-gradient-to-r from-[#FFD700] to-[#08FF8B] rounded-full transition-all duration-300"
              style={{ width: `${goalProgress}%` }}
            />
          </div>
          <span className="text-white font-bold text-[10px]">${highestBalance.toFixed(0)}/$100</span>
          {badge !== 'None' && (
            <span className="text-[9px] font-extrabold text-[#FFD700] bg-[#FFD700]/10 border border-[#FFD700]/20 px-1 rounded uppercase">
              {badge}
            </span>
          )}
        </div>
      </div>

      {/* 6. Author Credit */}
      <div className="hidden md:flex items-center gap-2 border-l border-[#1e2229] pl-6 text-[9px] text-[#848e9c] shrink-0 font-mono">
        <span>Created by: <strong className="text-white font-bold">Vikash Singh- IIM B | CMRM | Quant</strong></span>
      </div>
    </div>
  );
}
