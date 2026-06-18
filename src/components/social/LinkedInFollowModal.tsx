'use client';

import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useCountdown } from '../../hooks/useCountdown';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, RefreshCw } from 'lucide-react';
import SocialReset from './SocialReset';

const LinkedInIcon = ({ size = 24 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function LinkedInFollowModal() {
  const isLinkedInModalOpen = useGameStore((state) => state.isLinkedInModalOpen);
  const closeLinkedInModal = useGameStore((state) => state.closeLinkedInModal);
  const triggerFollow = useGameStore((state) => state.triggerFollow);
  const resetBalance = useGameStore((state) => state.resetBalance);
  const cooldownStart = useGameStore((state) => state.cooldownStart);

  const [clickedLink, setClickedLink] = useState(false);

  // 5-minute cooldown (300 seconds)
  const cooldownEndTimestamp = cooldownStart ? cooldownStart + 300 : null;
  const remainingCooldown = useCountdown(cooldownEndTimestamp);

  if (!isLinkedInModalOpen) return null;

  const handleOpenLinkedIn = () => {
    setClickedLink(true);
    triggerFollow();
    window.open('https://www.linkedin.com/in/vikashsingh08/?utm_source=chatgpt.com', '_blank', 'noopener,noreferrer');
  };

  const handleConfirmFollow = () => {
    resetBalance();
    setClickedLink(false);
  };

  const isCooldownActive = remainingCooldown > 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeLinkedInModal}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative w-full max-w-md bg-[#0e0e0e] border border-[#222] rounded-2xl p-6 md:p-8 overflow-hidden shadow-[0_0_50px_rgba(0,122,255,0.1)]"
        >
          {/* Accent Line */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#0077B5]" />

          {/* Close Button */}
          <button
            onClick={closeLinkedInModal}
            className="absolute top-4 right-4 text-[#808080] hover:text-white font-mono text-lg transition-colors p-1"
          >
            ✕
          </button>

          {/* Icon Header */}
          <div className="flex flex-col items-center text-center mt-2 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[#0077B5]/10 border border-[#0077B5]/30 flex items-center justify-center text-[#0077B5] mb-4 shadow-[0_0_20px_rgba(0,119,181,0.2)]">
              <LinkedInIcon size={24} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">
              Need More Demo Funds?
            </h3>
            <p className="text-xs text-[#A0A0A0] max-w-[280px]">
              Follow <strong className="text-white">Vikash Singh</strong> on LinkedIn to instant-refill your balance back to <strong className="text-[#00FF88]">$50</strong>!
            </p>
          </div>

          {/* Cooldown Display */}
          {isCooldownActive ? (
            <div className="mb-4">
              <SocialReset />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Step 1: Follow on LinkedIn */}
              <button
                onClick={handleOpenLinkedIn}
                className="w-full py-3.5 rounded-xl bg-[#0077B5] hover:bg-[#0077B5]/90 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(0,119,181,0.25)]"
              >
                <LinkedInIcon size={16} />
                <span>1. Open Vikash&apos;s Profile</span>
              </button>

              {/* Step 2: Confirm Follow */}
              <button
                onClick={handleConfirmFollow}
                disabled={!clickedLink}
                className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border transition-all ${
                  clickedLink
                    ? 'bg-[#00FF88]/10 text-[#00FF88] border-[#00FF88]/30 hover:bg-[#00FF88]/20 hover:border-[#00FF88]'
                    : 'bg-transparent text-[#404040] border-[#1c1c1c] cursor-not-allowed'
                }`}
              >
                <RefreshCw size={14} className={clickedLink ? 'animate-spin' : ''} />
                <span>2. I Followed (Refill $50)</span>
              </button>

              {!clickedLink && (
                <div className="flex items-center gap-1.5 text-[10px] text-[#606060] justify-center mt-2">
                  <AlertCircle size={12} />
                  <span>Click Step 1 to unlock the confirm button</span>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
