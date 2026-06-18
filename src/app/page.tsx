'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useTrading } from '../hooks/useTrading';
import { useGameStore } from '../store/gameStore';
import { useCountdown } from '../hooks/useCountdown';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Clock } from 'lucide-react';

// Subcomponents
import Navbar from '../components/common/Navbar';
import FloatingTicker from '../components/trading/FloatingTicker';
import OrderPanel from '../components/trading/OrderPanel';
import DailyChallenge from '../components/dashboard/DailyChallenge';
import SidebarTabs from '../components/dashboard/SidebarTabs';
import BottomMetricsBar from '../components/dashboard/BottomMetricsBar';

// Modals
import LinkedInFollowModal from '../components/social/LinkedInFollowModal';
import ReplayModal from '../components/chart/ReplayModal';

// SSR-Safe dynamic import for Lightweight Charts component
const TradingChart = dynamic(() => import('../components/chart/TradingChart'), {
  ssr: false,
  loading: () => (
    <div className="w-full flex-1 bg-[#0A0A0A] border-x border-[#1e2229] flex items-center justify-center">
      <div className="flex flex-col items-center gap-2">
        <div className="w-6 h-6 rounded-full border-2 border-t-[#FFD700] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        <span className="text-[#848e9c] text-[10px] font-mono animate-pulse">Loading Chart Feed...</span>
      </div>
    </div>
  ),
});

export default function Home() {
  // Start the 1-second trading clock engine
  useTrading();

  const activeTrade = useGameStore((state) => state.activeTrade);
  const currentPrice = useGameStore((state) => state.currentPrice);
  const trades = useGameStore((state) => state.trades);
  const streakCount = useGameStore((state) => state.streakCount);
  const achievements = useGameStore((state) => state.achievements);

  const timeLeft = useCountdown(activeTrade ? activeTrade.exitTime : null);

  const isBuy = activeTrade?.type === 'BUY';
  const isWinning = activeTrade ? (isBuy ? currentPrice > activeTrade.entryPrice : currentPrice < activeTrade.entryPrice) : false;

  // Floating Toast Notifications state
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'info' | 'success' | 'error' }[]>([]);

  const addToast = (message: string, type: 'info' | 'success' | 'error') => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  // Local resolution state for victory/defeat popup overlay
  const [resolution, setResolution] = useState<{
    show: boolean;
    status: 'WON' | 'LOST';
    amount: number;
    streak: number;
  } | null>(null);

  const prevTradesCountRef = useRef(trades.length);
  const prevActiveTradeRef = useRef<typeof activeTrade>(null);
  const unlockedIdsRef = useRef<string[]>(achievements.filter((a) => a.unlocked).map((a) => a.id));

  // Track achievements unlocks
  useEffect(() => {
    const currentlyUnlocked = achievements.filter((a) => a.unlocked).map((a) => a.id);
    const prevUnlocked = unlockedIdsRef.current;
    if (prevUnlocked.length > 0) {
      const newlyUnlocked = currentlyUnlocked.filter((id) => !prevUnlocked.includes(id));
      newlyUnlocked.forEach((id) => {
        const ach = achievements.find((a) => a.id === id);
        if (ach) {
          setTimeout(() => {
            addToast(`🏆 BADGE SECURED: ${ach.name.toUpperCase()}`, 'success');
          }, 0);
        }
      });
    }
    unlockedIdsRef.current = currentlyUnlocked;
  }, [achievements]);

  // Track trade execution alerts (Order Opened)
  useEffect(() => {
    const prevActiveTrade = prevActiveTradeRef.current;
    if (activeTrade && !prevActiveTrade) {
      setTimeout(() => {
        addToast(`${activeTrade.type} $${activeTrade.amount} ORDER PLACED ⚡`, 'info');
      }, 0);
    }
    prevActiveTradeRef.current = activeTrade;
  }, [activeTrade]);

  // Listen to new trades settling
  useEffect(() => {
    const prevTradesCount = prevTradesCountRef.current;
    if (trades.length > prevTradesCount) {
      const lastTrade = trades[0];
      if (prevTradesCount > 0 && lastTrade && (lastTrade.status === 'WON' || lastTrade.status === 'LOST')) {
        // Trigger fullscreen popup
        setTimeout(() => {
          setResolution({
            show: true,
            status: lastTrade.status === 'WON' ? 'WON' : 'LOST',
            amount: lastTrade.amount,
            streak: streakCount,
          });

          // Trigger toast alerts
          if (lastTrade.status === 'WON') {
            addToast(`TRADE WON! 🚀 +$${lastTrade.amount.toFixed(2)}`, 'success');
            
            import('canvas-confetti').then((confetti) => {
              confetti.default({
                particleCount: 120,
                spread: 80,
                origin: { y: 0.5 }
              });
            });
          } else {
            addToast(`TRADE LOST 📉 -$${lastTrade.amount.toFixed(2)}`, 'error');
          }
        }, 0);

        // Close resolution popup after 3 seconds
        const timer = setTimeout(() => {
          setResolution((prev) => (prev ? { ...prev, show: false } : null));
        }, 3000);

        prevTradesCountRef.current = trades.length;
        return () => clearTimeout(timer);
      }
      prevTradesCountRef.current = trades.length;
    }
  }, [trades, streakCount]);

  return (
    <div className="h-screen bg-[#060709] text-white flex flex-col overflow-hidden relative">
      {/* Navigation Header with Tournament Banner */}
      <Navbar />

      {/* Main Trading Arena - takes remaining vertical space, zero scroll */}
      <main className="flex-1 w-full max-w-[1920px] mx-auto p-3 flex flex-col lg:flex-row gap-3 min-h-0 overflow-hidden">
        {/* Left Arena Section (Ticker, Chart) - dominant 75-80% */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          {/* Real-time Ticker banner strip */}
          <FloatingTicker />

          {/* Interactive Trading Chart */}
          <TradingChart />

          {/* Huge Chart Countdown Overlay */}
          {activeTrade && (
            <div className="absolute top-14 right-4 z-10 bg-black/75 backdrop-blur-md border border-[#1e2229] px-4 py-2.5 rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.6)] flex flex-col items-center select-none font-mono">
              <span className="text-[9px] font-bold text-[#848e9c] tracking-wider mb-0.5 font-mono">TIME REMAINING</span>
              <span className={`text-4xl font-black tracking-wider flex items-center gap-1.5 animate-pulse ${
                isWinning ? 'text-[#08FF8B]' : 'text-[#FF3D71]'
              }`}>
                <Clock size={24} />
                {timeLeft}s
              </span>
            </div>
          )}

          {/* Rounded bottom bar spacer for chart integration */}
          <div className="w-full h-1 bg-[#0d0e11] border-x border-b border-[#1e2229] rounded-b-xl shrink-0" />
        </div>

        {/* Right Sidebar Controls (Order Desk, Challenge, Tabs) - fixed 320px */}
        <div className="w-full lg:w-[320px] shrink-0 flex flex-col gap-3 min-h-0">
          {/* Operations Order Desk / Account Blown panel */}
          <OrderPanel />

          {/* Persistent Daily Challenge widget */}
          <DailyChallenge />

          {/* Sidebar Tabs (Quest/Ranks, History, Badges achievements) */}
          <SidebarTabs />
        </div>
      </main>

      {/* Bottom status stats bar */}
      <BottomMetricsBar />

      {/* Floating Toast Notifications list */}
      <div className="fixed top-24 right-4 z-50 flex flex-col gap-2 pointer-events-none select-none max-w-sm w-full font-mono">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className={`p-3 rounded-lg border flex items-center justify-between shadow-2xl pointer-events-auto border-l-4 ${
                toast.type === 'success'
                  ? 'bg-[#0d0e11] border-[#1e2229] border-l-[#08FF8B] text-white'
                  : toast.type === 'error'
                  ? 'bg-[#0d0e11] border-[#1e2229] border-l-[#FF3D71] text-white'
                  : 'bg-[#0d0e11] border-[#1e2229] border-l-[#FFD700] text-white'
              }`}
            >
              <span className="text-[10px] font-extrabold tracking-wide leading-tight uppercase">
                {toast.message}
              </span>
              <button
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="text-[#5d6575] hover:text-white ml-3 text-[10px] cursor-pointer"
              >
                ✕
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Dopamine Resolution Modal Overlay */}
      <AnimatePresence>
        {resolution && resolution.show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Dark Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
            />

            {/* Resolution Card */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={resolution.status === 'WON' 
                ? { scale: 1, opacity: 1 } 
                : { scale: 1, opacity: 1, x: [0, -10, 10, -10, 10, 0] }
              }
              exit={{ scale: 0.9, opacity: 0 }}
              transition={resolution.status === 'WON' 
                ? { type: 'spring', duration: 0.4 } 
                : { x: { duration: 0.4 }, default: { duration: 0.2 } }
              }
              className={`relative w-full max-w-sm border p-6 rounded-2xl flex flex-col items-center justify-center text-center shadow-[0_0_50px_rgba(0,0,0,0.8)] font-mono ${
                resolution.status === 'WON'
                  ? 'bg-[#0d0e11] border-[#FFD700]/30 shadow-[#FFD700]/10'
                  : 'bg-[#0d0e11] border-[#FF3D71]/30 shadow-[#FF3D71]/10'
              }`}
            >
              {/* Top Accent Line */}
              <div className={`absolute top-0 left-0 right-0 h-1.5 rounded-t-2xl ${
                resolution.status === 'WON' ? 'bg-gradient-to-r from-[#FFD700] to-[#08FF8B]' : 'bg-[#FF3D71]'
              }`} />

              {/* Title & Emojis */}
              {resolution.status === 'WON' ? (
                <>
                  <span className="text-5xl mb-4 animate-bounce">🚀</span>
                  <h2 className="text-2xl font-black text-[#FFD700] tracking-wider mb-2 font-mono">TRADE WON!</h2>
                  <span className="text-3xl font-black text-[#08FF8B] mb-4">
                    +${resolution.amount.toFixed(2)}
                  </span>
                  
                  {/* Streak Info */}
                  <div className="flex flex-col gap-1 border-t border-[#1e2229] pt-4 w-full items-center">
                    <span className="text-[10px] text-[#848e9c] font-bold">WIN STREAK</span>
                    <span className="text-white text-lg font-black">{resolution.streak} Trades</span>
                    {resolution.streak >= 3 && (
                      <span className="text-[10px] font-extrabold text-orange-500 bg-orange-500/10 border border-orange-500/20 px-2.5 py-0.5 rounded-full mt-1.5 flex items-center gap-1 animate-pulse">
                        <Flame size={12} />
                        ON FIRE! 🔥
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <span className="text-5xl mb-4 animate-pulse">📉</span>
                  <h2 className="text-2xl font-black text-[#FF3D71] tracking-wider mb-2 font-mono">TRADE LOST</h2>
                  <span className="text-3xl font-black text-[#FF3D71] mb-4">
                    -${resolution.amount.toFixed(2)}
                  </span>
                  
                  <div className="flex flex-col gap-1 border-t border-[#1e2229] pt-4 w-full items-center">
                    <span className="text-[10px] text-[#848e9c] font-bold">STREAK RESET</span>
                    <span className="text-white text-xs font-bold text-center">Try again to build a streak!</span>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <LinkedInFollowModal />
      <ReplayModal />
    </div>
  );
}
