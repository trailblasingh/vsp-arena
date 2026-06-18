'use client';

import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, BookOpen } from 'lucide-react';

export default function FloatingTicker() {
  const currentPrice = useGameStore((state) => state.currentPrice);
  const marketState = useGameStore((state) => state.marketState);
  const showIchimoku = useGameStore((state) => state.showIchimoku);
  const toggleIchimoku = useGameStore((state) => state.toggleIchimoku);

  const [showEduModal, setShowEduModal] = useState(false);

  const isPositive = marketState.change24h >= 0;

  // Sentiment styling helper
  const getSentimentColor = (sentiment: string) => {
    if (sentiment.includes('Bullish')) return 'text-[#08FF8B]';
    if (sentiment.includes('Bearish')) return 'text-[#FF3D71]';
    return 'text-[#FFD700]';
  };

  const sentimentColor = getSentimentColor(marketState.sentiment);

  return (
    <div className="w-full bg-[#0d0e11] border border-[#1e2229] h-10 px-4 flex items-center justify-between text-xs font-mono select-none rounded-t-xl shrink-0">
      {/* Left: Ticker Symbol & Price */}
      <div className="flex items-center gap-4">
        {/* Symbol */}
        <div className="flex items-center gap-1.5 border-r border-[#1e2229] pr-4 h-full py-2">
          <span className="font-bold text-white tracking-wider">VSP</span>
          <span className="text-[9px] text-[#5d6575] bg-[#1a1c22] px-1 rounded">VIKASHSINGH</span>
        </div>

        {/* Price & Change */}
        <div className="flex items-center gap-3">
          <motion.span
            key={currentPrice}
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 1 }}
            className={`font-bold text-sm ${isPositive ? 'text-[#08FF8B]' : 'text-[#FF3D71]'}`}
          >
            ${currentPrice.toFixed(2)}
          </motion.span>
          <span
            className={`flex items-center gap-0.5 text-[10px] font-bold ${
              isPositive ? 'text-[#08FF8B]' : 'text-[#FF3D71]'
            }`}
          >
            {isPositive ? '+' : ''}
            {marketState.change24h.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Middle/Right: Regime, Sentiment, Indicators, Help */}
      <div className="flex items-center gap-4 text-[10px] sm:text-[11px] text-[#848e9c]">
        {/* Volume */}
        <div className="hidden lg:flex items-center gap-1.5 border-l border-[#1e2229] pl-4">
          <span className="text-[#5d6575]">VOL:</span>
          <span className="text-white font-bold">{marketState.volume}M</span>
        </div>

        {/* Regime */}
        <div className="flex items-center gap-1.5 border-l border-[#1e2229] pl-4">
          <span className="text-[#5d6575]">REGIME:</span>
          <span className="text-[#FFD700] font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] animate-pulse" />
            {marketState.name}
          </span>
        </div>

        {/* Sentiment */}
        <div className="hidden sm:flex items-center gap-1.5 border-l border-[#1e2229] pl-4">
          <span className="text-[#5d6575]">SENTIMENT:</span>
          <span className={`${sentimentColor} font-bold uppercase`}>
            {marketState.sentiment}
          </span>
        </div>

        {/* Controls (Ichimoku & Help Guide) */}
        <div className="flex items-center gap-1 border-l border-[#1e2229] pl-4 h-full py-1.5">
          {/* Ichimoku Toggle */}
          <button
            onClick={toggleIchimoku}
            className={`p-1 rounded hover:bg-[#1a1c22] transition-colors ${
              showIchimoku ? 'text-[#FFD700]' : 'text-[#5d6575] hover:text-white'
            }`}
            title="Toggle Ichimoku Cloud"
          >
            {showIchimoku ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>

          {/* Education Cheat Sheet */}
          <button
            onClick={() => setShowEduModal(true)}
            className="p-1 rounded hover:bg-[#1a1c22] text-[#5d6575] hover:text-white transition-colors"
            title="How to Trade (Cloud Guide)"
          >
            <BookOpen size={14} />
          </button>
        </div>
      </div>

      {/* Educational Modal */}
      <AnimatePresence>
        {showEduModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowEduModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-[#0d0e11] border border-[#1e2229] rounded-2xl p-6 md:p-8 overflow-hidden shadow-[0_0_50px_rgba(255,215,0,0.1)]"
            >
              {/* Premium Gold Accent Border */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#FFD700] to-transparent" />

              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-[#FFD700] flex items-center gap-2 font-mono">
                  <BookOpen className="text-[#FFD700]" />
                  <span>Ichimoku Cloud Cheat Sheet</span>
                </h3>
                <button
                  onClick={() => setShowEduModal(false)}
                  className="text-[#808080] hover:text-white font-mono text-lg transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-5 text-sm text-[#848e9c] leading-relaxed font-mono">
                <div>
                  <h4 className="font-semibold text-white mb-1 flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-400" />
                    Tenkan-Sen (Fast Tracker)
                  </h4>
                  <p className="text-xs">
                    Tracks the fast-moving average price of the last 9 seconds. When it points up and crosses above the blue line, it indicates an immediate buying surge.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-white mb-1 flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-400" />
                    Kijun-Sen (Base Line)
                  </h4>
                  <p className="text-xs">
                    The average price of the last 26 seconds. It acts like a magnetic anchor. If the price travels too far from it, expect it to pull back toward the base line.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-white mb-1 flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#08FF8B]/50" />
                    The Kumo Cloud (Span A & B)
                  </h4>
                  <p className="text-xs">
                    A shaded cloud projected into the future representing support and resistance.
                  </p>
                  <ul className="list-disc list-inside ml-2 mt-1 space-y-1 text-xs text-[#5d6575]">
                    <li><strong className="text-white">Price above Cloud:</strong> Strong Uptrend. Look to BUY.</li>
                    <li><strong className="text-white">Price below Cloud:</strong> Strong Downtrend. Look to SELL.</li>
                    <li><strong className="text-white">Price inside Cloud:</strong> Choppy sideways market. Trade with caution!</li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => setShowEduModal(false)}
                  className="px-5 py-2.5 rounded-lg bg-[#FFD700] hover:bg-[#FFD700]/90 text-black font-semibold text-xs font-mono transition-all shadow-[0_0_15px_rgba(255,215,0,0.25)]"
                >
                  Got it, Let&apos;s Trade!
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
