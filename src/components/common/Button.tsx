'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...props
}: ButtonProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return 'bg-[#00FF88]/10 text-[#00FF88] border-[#00FF88]/30 hover:bg-[#00FF88]/20 hover:border-[#00FF88] shadow-[0_0_15px_rgba(0,255,136,0.15)]';
      case 'danger':
        return 'bg-[#FF4D4D]/10 text-[#FF4D4D] border-[#FF4D4D]/30 hover:bg-[#FF4D4D]/20 hover:border-[#FF4D4D] shadow-[0_0_15px_rgba(255,77,77,0.15)]';
      case 'secondary':
        return 'bg-[#121212] text-[#A0A0A0] border-[#222] hover:bg-[#1a1a1a] hover:text-white';
      default: // primary (Gold)
        return 'bg-[#FFD700] text-black border-[#FFD700] hover:bg-[#FFD700]/90 shadow-[0_0_15px_rgba(255,215,0,0.2)]';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-1.5 text-xs';
      case 'lg':
        return 'px-6 py-3.5 text-base';
      default:
        return 'px-4.5 py-2.5 text-sm';
    }
  };

  return (
    <motion.button
      whileHover={{ scale: props.disabled ? 1 : 1.02 }}
      whileTap={{ scale: props.disabled ? 1 : 0.98 }}
      className={`rounded-xl font-bold tracking-wide uppercase border transition-all duration-300 ${getVariantStyles()} ${getSizeStyles()} ${className}`}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
}
