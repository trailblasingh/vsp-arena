'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

interface BuyButtonProps {
  disabled?: boolean;
  onClick: () => void;
  amount: number;
}

export default function BuyButton({ disabled = false, onClick, amount }: BuyButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={`relative py-5 rounded-xl font-bold text-lg flex flex-col items-center justify-center gap-0.5 overflow-hidden transition-all duration-300 border ${
        disabled
          ? 'bg-[#151515] text-[#404040] border-[#202020] cursor-not-allowed'
          : 'bg-[#08FF8B] text-black border-[#08FF8B] hover:bg-[#00FF88] hover:shadow-[0_0_25px_rgba(8,255,139,0.45)]'
      } w-full`}
    >
      <div className="flex items-center gap-1.5">
        <ArrowUpRight size={20} className={!disabled ? 'animate-bounce' : ''} />
        <span className="tracking-wide uppercase font-extrabold">BUY ${amount}</span>
      </div>
      <span className={`text-[10px] font-mono ${disabled ? 'text-[#404040]' : 'text-black/70'}`}>
        Predict price goes UP
      </span>
    </motion.button>
  );
}
