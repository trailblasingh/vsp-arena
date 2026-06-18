'use client';

import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { Volume2, VolumeX, RotateCcw, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const soundEnabled = useGameStore((state) => state.soundEnabled);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const openLinkedInModal = useGameStore((state) => state.openLinkedInModal);
  const dailyChallenge = useGameStore((state) => state.dailyChallenge);

  return (
    <div className="w-full flex flex-col shrink-0 select-none">
      {/* Main Nav Bar */}
      <nav className="w-full bg-[#0d0e11] border-b border-[#1e2229] h-14 px-6 flex justify-between items-center z-40">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#FFD700] to-[#08FF8B] flex items-center justify-center text-black font-black text-base shadow-[0_0_15px_rgba(8,255,139,0.3)]">
            V
          </div>
          <div className="flex flex-col">
            <span className="text-sm md:text-base font-black text-white tracking-wide leading-none font-mono">
              VSP ARENA
            </span>
            <span className="text-[8px] text-[#848e9c] font-mono tracking-widest leading-none mt-1">
              VikashSingh Pvt Ltd
            </span>
          </div>
        </div>

        {/* Creator Link (Middle of Navbar) */}
        <a
          href="https://www.linkedin.com/in/vikashsingh08/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:flex items-center gap-1.5 px-4 py-1.5 rounded-xl border border-[#1e2229] hover:border-[#FFD700]/30 hover:bg-[#181a20] text-xs font-mono transition-all duration-300 group cursor-pointer"
        >
          <span className="text-[#848e9c] group-hover:text-[#FFD700] transition-colors">Created by:</span>
          <span className="text-white font-extrabold text-[11px] lg:text-xs tracking-wide transition-colors group-hover:text-[#FFD700]">
            Vikash Singh- IIM B | CMRM | Quant
          </span>
        </a>

        {/* Badges/Controls */}
        <div className="flex items-center gap-2.5">
          {/* Active Badge Status Indicator */}
          {dailyChallenge.badge !== 'None' && (
            <div className="hidden sm:flex items-center gap-1 bg-[#FFD700]/5 border border-[#FFD700]/20 px-2.5 py-1 rounded-full text-[10px] font-bold text-[#FFD700]">
              <ShieldCheck size={12} className="animate-pulse" />
              <span>{dailyChallenge.badge}</span>
            </div>
          )}

          {/* Audio Toggle */}
          <button
            onClick={toggleSound}
            className="p-2 rounded-xl bg-[#181a20] border border-[#2b2d35] hover:border-[#FFD700]/30 hover:bg-[#20242c] text-[#848e9c] hover:text-white transition-all duration-300 cursor-pointer"
            title={soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {/* Quick Reset Trigger */}
          <button
            onClick={openLinkedInModal}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#181a20] border border-[#2b2d35] hover:border-[#08FF8B]/30 hover:bg-[#20242c] text-[#848e9c] hover:text-[#08FF8B] text-xs font-bold transition-all duration-300 cursor-pointer"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">Reset Arena</span>
          </button>
        </div>
      </nav>

      {/* Tournament Banner */}
      <div className="w-full bg-[#14151b] border-b border-[#1e2229] h-7 px-6 flex items-center justify-between text-[10px] font-mono text-[#848e9c]">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#08FF8B] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#08FF8B]"></span>
          </span>
          <span>🏆 <strong className="text-white uppercase font-extrabold">TODAY&apos;S CHALLENGE:</strong> Turn $50 → $150</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Leader: <strong className="text-[#FFD700]">MarketWizard99 ($340)</strong></span>
          <span className="hidden sm:inline border-l border-[#1e2229] pl-4">Active Traders: <strong className="text-white">243</strong></span>
        </div>
      </div>
    </div>
  );
}
