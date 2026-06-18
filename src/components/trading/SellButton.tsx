'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight } from 'lucide-react';

interface SellButtonProps {
  disabled?: boolean;
  onClick: () => void;
  amount: number;
}

export default function SellButton({ disabled = false, onClick, amount }: SellButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={`relative py-5 rounded-xl font-bold text-lg flex flex-col items-center justify-center gap-0.5 overflow-hidden transition-all duration-300 border ${
        disabled
          ? 'bg-[#151515] text-[#404040] border-[#202020] cursor-not-allowed'
          : 'bg-[#FF3D71] text-white border-[#FF3D71] hover:bg-[#FF4D4D] hover:shadow-[0_0_25px_rgba(255,61,113,0.45)]'
      } w-full`}
    >
      <div className="flex items-center gap-1.5">
        <ArrowDownRight size={20} className={!disabled ? 'animate-bounce' : ''} />
        <span className="tracking-wide uppercase font-extrabold">SELL ${amount}</span>
      </div>
      <span className={`text-[10px] font-mono ${disabled ? 'text-[#404040]' : 'text-white/70'}`}>
        Predict price goes DOWN
      </span>
    </motion.button>
  );
}
