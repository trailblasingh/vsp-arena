'use client';

import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useCountdown } from '../../hooks/useCountdown';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Clock } from 'lucide-react';
import BuyButton from './BuyButton';
import SellButton from './SellButton';

export default function OrderPanel() {
  const balance = useGameStore((state) => state.balance);
  const activeTrade = useGameStore((state) => state.activeTrade);
  const currentPrice = useGameStore((state) => state.currentPrice);
  const placeTrade = useGameStore((state) => state.placeTrade);
  const trades = useGameStore((state) => state.trades);
  const maxStreak = useGameStore((state) => state.maxStreak);
  const openLinkedInModal = useGameStore((state) => state.openLinkedInModal);
  
  const [amount, setAmount] = useState<number>(10);
  const [error, setError] = useState<string | null>(null);

  const timeLeft = useCountdown(activeTrade ? activeTrade.exitTime : null);
  const sizes = [10, 20, 30, 40, 50];

  const handleTrade = (type: 'BUY' | 'SELL') => {
    setError(null);
    const result = placeTrade(type, amount);
    if (!result.success && result.error) {
      setError(result.error);
      // Clear error after 3 seconds
      setTimeout(() => setError(null), 3000);
    }
  };

  const isBroke = balance < 10;
  const isBuy = activeTrade?.type === 'BUY';
  const isWinning = activeTrade ? (isBuy ? currentPrice > activeTrade.entryPrice : currentPrice < activeTrade.entryPrice) : false;
  const isFlat = activeTrade ? currentPrice === activeTrade.entryPrice : false;

  const totalTrades = trades.length;
  const wins = trades.filter((t) => t.status === 'WON').length;
  const winRate = totalTrades > 0 ? Math.round((wins / totalTrades) * 100) : 0;
  const isBlown = isBroke && !activeTrade;

  // Account Blown Game Over state
  if (isBlown) {
    return (
      <div className="bg-[#0d0e11] border border-[#FF3D71]/30 rounded-xl p-5 shadow-[0_4px_24px_rgba(255,61,113,0.15)] flex flex-col gap-4 text-center font-mono select-none shrink-0">
        <div className="border-b border-[#1e2229] pb-2 text-left">
          <h3 className="text-xs font-extrabold text-[#FF3D71] uppercase tracking-wider font-mono">Terminal Error</h3>
        </div>
        
        <span className="text-5xl mb-1 animate-bounce">💥</span>
        <h2 className="text-xl font-black text-[#FF3D71] tracking-wider animate-pulse">ACCOUNT BLOWN</h2>
        <p className="text-[10px] text-[#848e9c]">Margin call triggered. Total liquidation.</p>

        {/* Stats Summary */}
        <div className="bg-[#13151a] border border-[#1f2229] p-3 rounded-lg flex flex-col gap-2 mt-2">
          <div className="flex justify-between text-xs">
            <span className="text-[#5d6575] font-bold">Final Balance</span>
            <span className="text-white font-extrabold">${balance.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs border-t border-[#1f2229] pt-2">
            <span className="text-[#5d6575] font-bold">Total Trades</span>
            <span className="text-white font-extrabold">{totalTrades}</span>
          </div>
          <div className="flex justify-between text-xs border-t border-[#1f2229] pt-2">
            <span className="text-[#5d6575] font-bold">Win Rate</span>
            <span className="text-white font-extrabold">{winRate}%</span>
          </div>
          <div className="flex justify-between text-xs border-t border-[#1f2229] pt-2">
            <span className="text-[#5d6575] font-bold">Max Streak</span>
            <span className="text-white font-extrabold">{maxStreak} Wins 🔥</span>
          </div>
        </div>

        {/* Refill Refresher */}
        <button
          onClick={openLinkedInModal}
          className="mt-4 py-3 rounded-xl bg-gradient-to-r from-[#FFD700] to-[#08FF8B] hover:opacity-90 text-black font-extrabold text-xs transition-all shadow-[0_0_15px_rgba(8,255,139,0.3)] hover:shadow-[0_0_25px_rgba(8,255,139,0.45)] cursor-pointer"
        >
          REFILL & RESTART 🔄
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#0d0e11] border border-[#1e2229] rounded-xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.4)] flex flex-col gap-4 shrink-0">
      {/* Title Header */}
      <div className="border-b border-[#1e2229] pb-2 flex justify-between items-center">
        <h3 className="text-xs font-extrabold text-white uppercase tracking-wider font-mono">
          {activeTrade ? 'Active Position' : 'Order Desk'}
        </h3>
        <span className="text-[10px] font-mono text-[#848e9c]">VSP / USD</span>
      </div>

      {/* Large Glowing Balance Card */}
      <div className="bg-[#13151a] border border-[#1f2229] p-3.5 rounded-lg flex flex-col items-center justify-center text-center shadow-inner relative overflow-hidden select-none">
        <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-transparent via-[#FFD700] to-transparent" />
        <span className="text-[9px] text-[#5d6575] font-bold uppercase tracking-wider mb-1 font-mono">Current Balance</span>
        <span className="text-2xl font-black text-[#FFD700] drop-shadow-[0_0_15px_rgba(255,215,0,0.3)] font-mono">
          ${balance.toFixed(2)}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {!activeTrade ? (
          /* Normal Sizing Desk */
          <motion.div
            key="order-inputs"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.12 }}
            className="flex flex-col gap-4"
          >
            {/* Stake Selector */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-[#848e9c] uppercase tracking-wider font-mono">Stake Amount</span>
                <span className="text-[10px] font-mono text-[#FFD700]">Min $10 / Max $50</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {sizes.map((size) => {
                  const isSelected = amount === size;
                  const canAfford = balance >= size;
                  return (
                    <button
                      key={size}
                      disabled={!canAfford}
                      onClick={() => {
                        setAmount(size);
                        setError(null);
                      }}
                      className={`py-2 rounded-lg text-xs font-extrabold font-mono transition-all duration-150 border ${
                        isSelected
                          ? 'bg-[#FFD700] text-black border-[#FFD700] shadow-[0_0_10px_rgba(255,215,0,0.25)]'
                          : !canAfford
                          ? 'bg-transparent text-[#2b2d35] border-[#1b1c21] cursor-not-allowed'
                          : 'bg-[#181a20] text-[#848e9c] border-[#2b2d35] hover:bg-[#20242c] hover:text-white'
                      }`}
                    >
                      ${size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Buy / Sell buttons */}
            <div className="grid grid-cols-2 gap-3 mt-1">
              <BuyButton
                disabled={isBroke || balance < amount}
                onClick={() => handleTrade('BUY')}
                amount={amount}
              />
              <SellButton
                disabled={isBroke || balance < amount}
                onClick={() => handleTrade('SELL')}
                amount={amount}
              />
            </div>
          </motion.div>
        ) : (
          /* Active Position Monitoring Card */
          <motion.div
            key="active-monitor"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.12 }}
            className="flex flex-col gap-4 font-mono select-none"
          >
            {/* Position details */}
            <div className="flex justify-between items-center bg-[#181a20] border border-[#2b2d35] p-3 rounded-lg">
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] text-[#848e9c] uppercase tracking-wider font-bold">Direction</span>
                <span className={`text-xs font-black tracking-wider uppercase ${isBuy ? 'text-[#08FF8B]' : 'text-[#FF3D71]'}`}>
                  {activeTrade.type} ${activeTrade.amount}
                </span>
              </div>
              <div className="flex flex-col items-end gap-0.5">
                <span className="text-[9px] text-[#848e9c] uppercase tracking-wider font-bold">Status</span>
                <span className={`text-[9px] font-black px-1.5 py-0.2 rounded uppercase ${
                  isFlat ? 'bg-[#181a20] text-white' : isWinning ? 'bg-[#08FF8B]/10 text-[#08FF8B]' : 'bg-[#FF3D71]/10 text-[#FF3D71]'
                }`}>
                  {isFlat ? 'Flat' : isWinning ? 'WINNING' : 'LOSING'}
                </span>
              </div>
            </div>

            {/* Price Details Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#13151a] p-2.5 rounded-lg border border-[#1f2229]">
                <span className="text-[9px] text-[#5d6575] font-bold uppercase block mb-1">Entry Price</span>
                <span className="text-white text-sm font-extrabold">${activeTrade.entryPrice.toFixed(2)}</span>
              </div>
              <div className="bg-[#13151a] p-2.5 rounded-lg border border-[#1f2229]">
                <span className="text-[9px] text-[#5d6575] font-bold uppercase block mb-1">Mark Price</span>
                <span className="text-white text-sm font-extrabold">${currentPrice.toFixed(2)}</span>
              </div>
            </div>

            {/* Live PNL Display */}
            <div className="flex flex-col items-center justify-center bg-[#13151a] border border-[#1f2229] py-4 rounded-lg relative overflow-hidden">
              <div className={`absolute top-0 bottom-0 left-0 w-1 ${isFlat ? 'bg-white' : isWinning ? 'bg-[#08FF8B]' : 'bg-[#FF3D71]'}`} />
              <span className="text-[9px] text-[#5d6575] font-bold uppercase tracking-wider mb-1">Live Profit / Loss</span>
              <motion.span
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className={`text-3xl font-black ${
                  isFlat ? 'text-white' : isWinning ? 'text-[#08FF8B] drop-shadow-[0_0_15px_rgba(8,255,139,0.3)]' : 'text-[#FF3D71] drop-shadow-[0_0_15px_rgba(255,61,113,0.3)]'
                }`}
              >
                {isFlat ? '' : isWinning ? '+' : '-'}${activeTrade.amount.toFixed(2)}
              </motion.span>
            </div>

            {/* Huge Countdown Timer */}
            <div className="flex flex-col items-center justify-center bg-[#13151a] border border-[#1f2229] py-3 rounded-lg">
              <span className="text-[9px] text-[#5d6575] font-bold uppercase tracking-wider mb-1">Time Remaining</span>
              <div className="flex items-center gap-1.5 text-2xl font-black text-[#FFD700] animate-pulse">
                <Clock size={20} />
                <span>{timeLeft}s</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error / Alert Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="flex items-center gap-2 text-xs font-semibold text-[#FF3D71] bg-[#FF3D71]/10 border border-[#FF3D71]/20 p-2.5 rounded-lg"
          >
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
