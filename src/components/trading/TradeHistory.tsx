'use client';

import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Play } from 'lucide-react';

export default function TradeHistory() {
  const trades = useGameStore((state) => state.trades);
  const openReplay = useGameStore((state) => state.openReplay);

  if (trades.length === 0) {
    return (
      <div className="py-8 text-center">
        <span className="text-xs font-bold text-[#505050] uppercase block mb-1">
          No Trade History
        </span>
        <span className="text-xs text-[#848e9c]">
          Completed trades will appear here.
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs font-bold text-[#808080] uppercase tracking-wider font-mono">
        Recent Trades
      </h3>
      
      <div className="flex flex-col gap-2 overflow-y-auto pr-1">
        {trades.slice(0, 10).map((trade) => {
          const isBuy = trade.type === 'BUY';
          const isWon = trade.status === 'WON';

          return (
            <motion.div
              key={trade.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex justify-between items-center bg-[#131313] border border-[#1d1d1d] rounded-xl p-3 hover:border-[#2a2a2a] transition-all"
            >
              {/* Direction & Status */}
              <div className="flex items-center gap-2.5">
                <div
                  className={`p-1.5 rounded-lg ${
                    isBuy ? 'bg-[#00FF88]/10 text-[#00FF88]' : 'bg-[#FF4D4D]/10 text-[#FF4D4D]'
                  }`}
                >
                  {isBuy ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>{trade.type} ${trade.amount}</span>
                    <span
                      className={`text-[9px] px-1 py-0.2 rounded font-bold uppercase ${
                        isWon ? 'bg-[#00FF88]/15 text-[#00FF88]' : 'bg-[#FF4D4D]/15 text-[#FF4D4D]'
                      }`}
                    >
                      {trade.status}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#808080] font-mono mt-0.5">
                    ${trade.entryPrice.toFixed(2)} → ${trade.exitPrice?.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Replay & Profit/Loss */}
              <div className="flex items-center gap-3">
                {/* Replay Button */}
                <button
                  onClick={() => openReplay(trade)}
                  className="flex items-center gap-1 px-2 py-1 rounded bg-[#1e1e1e] hover:bg-[#2b2b2b] text-[10px] font-bold text-[#A0A0A0] hover:text-white transition-colors"
                >
                  <Play size={10} fill="currentColor" />
                  <span>Replay</span>
                </button>

                {/* Profit/Loss display */}
                <div
                  className={`text-xs font-mono font-bold ${
                    isWon ? 'text-[#00FF88]' : 'text-[#FF4D4D]'
                  }`}
                >
                  {isWon ? '+' : '-'}${trade.amount}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
