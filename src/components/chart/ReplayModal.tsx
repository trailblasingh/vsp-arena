'use client';
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../../store/gameStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Clock } from 'lucide-react';

export default function ReplayModal() {
  const lastTradeReplay = useGameStore((state) => state.lastTradeReplay);
  const showReplay = useGameStore((state) => state.showReplay);
  const closeReplay = useGameStore((state) => state.closeReplay);
  
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const trade = lastTradeReplay;

  // Reset replay state when trade changes or modal opens
  useEffect(() => {
    if (showReplay && trade) {
      setCurrentIndex(0);
      setIsPlaying(true);
    }
  }, [showReplay, trade]);

  // Handle Playback Interval
  useEffect(() => {
    if (!trade || !showReplay) return;

    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentIndex((prev) => {
          if (prev >= trade.priceHistory.length - 1) {
            setIsPlaying(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return prev;
          }
          return prev + 1;
        });
      }, 150); // Fast playback: 150ms per second tick
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, trade, showReplay]);

  if (!trade || !showReplay) return null;

  const priceHistory = trade.priceHistory;
  const historyLen = priceHistory.length;
  
  // Calculate limits for SVG scaling
  const minP = Math.min(...priceHistory);
  const maxP = Math.max(...priceHistory);
  const pRange = maxP - minP || 0.01;

  // SVG Geometry configs
  const svgW = 500;
  const svgH = 240;
  const paddingX = 40;
  const paddingY = 30;

  // Convert price and index to SVG coordinates
  const getCoords = (price: number, idx: number) => {
    const x = paddingX + (idx / (historyLen - 1)) * (svgW - 2 * paddingX);
    const y = svgH - paddingY - ((price - minP) / pRange) * (svgH - 2 * paddingY);
    return { x, y };
  };

  // Generate SVG path for the visible subset of prices
  const visiblePrices = priceHistory.slice(0, currentIndex + 1);
  let pathD = '';
  visiblePrices.forEach((price, idx) => {
    const { x, y } = getCoords(price, idx);
    if (idx === 0) {
      pathD += `M ${x} ${y}`;
    } else {
      pathD += ` L ${x} ${y}`;
    }
  });

  // Entry line height
  const entryCoords = getCoords(trade.entryPrice, 0);
  const entryY = entryCoords.y;

  // Current replayed price and metrics
  const replayedPrice = priceHistory[currentIndex];
  const replayedTime = currentIndex; // 1s per tick
  const isBuy = trade.type === 'BUY';
  const isReplayWinning = isBuy ? replayedPrice > trade.entryPrice : replayedPrice < trade.entryPrice;
  const isReplayFlat = replayedPrice === trade.entryPrice;


  const isFinalStep = currentIndex === historyLen - 1;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeReplay}
          className="absolute inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative w-full max-w-xl bg-[#0d0d0d] border border-[#222] rounded-2xl p-6 md:p-8 overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)]"
        >
          {/* Accent Line */}
          <div
            className={`absolute top-0 left-0 right-0 h-[3px] ${
              trade.status === 'WON' ? 'bg-[#FFD700]' : 'bg-[#FF4D4D]'
            }`}
          />

          {/* Header */}
          <div className="flex justify-between items-center mb-5">
            <div>
              <span className="text-[10px] text-[#808080] font-mono uppercase tracking-wider block mb-1">
                Trade Analysis
              </span>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Replay Trade:</span>
                <span
                  className={`px-2 py-0.5 rounded text-xs font-mono font-bold uppercase ${
                    isBuy ? 'bg-[#00FF88]/10 text-[#00FF88]' : 'bg-[#FF4D4D]/10 text-[#FF4D4D]'
                  }`}
                >
                  {trade.type} ${trade.amount}
                </span>
              </h3>
            </div>
            <button
              onClick={closeReplay}
              className="text-[#808080] hover:text-white font-mono text-lg transition-colors p-1"
            >
              ✕
            </button>
          </div>

          {/* Chart Display */}
          <div className="relative w-full bg-[#070707] border border-[#1a1a1a] rounded-xl p-2 mb-5 flex items-center justify-center overflow-hidden">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto">
              {/* Grid Lines */}
              <line x1={paddingX} y1={paddingY} x2={svgW - paddingX} y2={paddingY} stroke="#131313" strokeWidth="1" />
              <line x1={paddingX} y1={svgH / 2} x2={svgW - paddingX} y2={svgH / 2} stroke="#131313" strokeWidth="1" />
              <line x1={paddingX} y1={svgH - paddingY} x2={svgW - paddingX} y2={svgH - paddingY} stroke="#131313" strokeWidth="1" />
              
              {/* Entry Level Reference Line */}
              <line
                x1={paddingX}
                y1={entryY}
                x2={svgW - paddingX}
                y2={entryY}
                stroke="rgba(255, 255, 255, 0.2)"
                strokeDasharray="4,4"
                strokeWidth="1.5"
              />
              
              <text
                x={paddingX + 5}
                y={entryY - 6}
                fill="rgba(255, 255, 255, 0.4)"
                fontSize="10"
                fontFamily="monospace"
              >
                Entry: ${trade.entryPrice.toFixed(2)}
              </text>

              {/* Price Line Path */}
              {pathD && (
                <path
                  d={pathD}
                  fill="none"
                  stroke={isReplayFlat ? '#A0A0A0' : isReplayWinning ? '#00FF88' : '#FF4D4D'}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="drop-shadow-[0_0_8px_currentColor]"
                />
              )}

              {/* Entry Dot Indicator */}
              <circle cx={entryCoords.x} cy={entryCoords.y} r="5" fill="#FFD700" />

              {/* Current/Exit Dot Indicator */}
              {currentIndex > 0 && (
                <circle
                  cx={getCoords(replayedPrice, currentIndex).x}
                  cy={getCoords(replayedPrice, currentIndex).y}
                  r="6"
                  fill={isReplayFlat ? '#ffffff' : isReplayWinning ? '#00FF88' : '#FF4D4D'}
                  className="animate-pulse"
                />
              )}
            </svg>
          </div>

          {/* Control Bar & Stats */}
          <div className="grid grid-cols-3 gap-4 bg-[#141414] p-4 rounded-xl border border-[#222] mb-5 items-center">
            {/* Ticker & Price */}
            <div className="flex flex-col">
              <span className="text-[10px] text-[#606060] font-mono uppercase">Replay Price</span>
              <span className="text-sm font-mono font-bold text-white">
                ${replayedPrice.toFixed(2)}
              </span>
            </div>

            {/* Live Timer */}
            <div className="flex flex-col items-center justify-center">
              <span className="text-[10px] text-[#606060] font-mono uppercase mb-0.5">Time</span>
              <div className="flex items-center gap-1 font-mono font-bold text-sm text-[#FFD700]">
                <Clock size={12} />
                <span>{replayedTime}s / 30s</span>
              </div>
            </div>

            {/* PNL projection */}
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-[#606060] font-mono uppercase">P/L Impact</span>
              <span
                className={`text-sm font-mono font-bold ${
                  isReplayFlat ? 'text-white' : isReplayWinning ? 'text-[#00FF88]' : 'text-[#FF4D4D]'
                }`}
              >
                {isReplayFlat ? '' : isReplayWinning ? '+' : '-'}${trade.amount}
              </span>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex justify-between items-center">
            {/* Playback Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                disabled={isFinalStep && !isPlaying}
                className="w-10 h-10 rounded-lg flex items-center justify-center bg-[#202020] hover:bg-[#303030] text-white transition-colors"
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
              </button>
              
              <button
                onClick={() => {
                  setCurrentIndex(0);
                  setIsPlaying(true);
                }}
                className="w-10 h-10 rounded-lg flex items-center justify-center bg-[#202020] hover:bg-[#303030] text-white transition-colors"
                title="Restart Replay"
              >
                <RotateCcw size={16} />
              </button>
            </div>

            {/* Status Summary */}
            <div className="text-right">
              {isFinalStep ? (
                <span
                  className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                    trade.status === 'WON'
                      ? 'bg-[#00FF88]/10 border-[#00FF88]/30 text-[#00FF88]'
                      : 'bg-[#FF4D4D]/10 border-[#FF4D4D]/30 text-[#FF4D4D]'
                  }`}
                >
                  Trade {trade.status === 'WON' ? 'Won' : 'Lost'}!
                </span>
              ) : (
                <span className="text-xs text-[#808080] font-medium italic animate-pulse">
                  Replaying...
                </span>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
