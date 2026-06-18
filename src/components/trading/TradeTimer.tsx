'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface TradeTimerProps {
  timeLeft: number;
  duration?: number;
  isWinning?: boolean;
}

export default function TradeTimer({ timeLeft, duration = 30, isWinning = true }: TradeTimerProps) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (timeLeft / duration) * circumference;

  return (
    <div className="relative w-14 h-14 flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 56 56">
        <circle
          cx="28"
          cy="28"
          r={radius}
          className="stroke-[#1a1c22] fill-none"
          strokeWidth="3.5"
        />
        <motion.circle
          cx="28"
          cy="28"
          r={radius}
          className="fill-none"
          strokeWidth="3.5"
          strokeDasharray={circumference}
          animate={{ strokeDashoffset }}
          transition={{ ease: 'linear', duration: 1 }}
          style={{
            stroke: isWinning ? '#08FF8B' : '#FF3D71',
            strokeLinecap: 'round',
          }}
        />
      </svg>
      <div className="absolute font-mono font-extrabold text-xs text-white">
        {timeLeft}s
      </div>
    </div>
  );
}
