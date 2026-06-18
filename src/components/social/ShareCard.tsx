import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { Share2, MessageCircle, Copy, Check } from 'lucide-react';

const TwitterIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
    <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
  </svg>
);

const LinkedInIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const FacebookIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

export default function ShareCard() {
  const balance = useGameStore((state) => state.balance);
  const trades = useGameStore((state) => state.trades);
  const dailyChallenge = useGameStore((state) => state.dailyChallenge);
  
  const [copied, setCopied] = useState(false);

  const totalTrades = trades.length;
  const wins = trades.filter((t) => t.status === 'WON').length;
  const winRate = totalTrades > 0 ? Math.round((wins / totalTrades) * 100) : 0;
  
  // Resolve dynamic sharing URL
  const getShareUrl = () => {
    if (typeof window !== 'undefined') {
      return window.location.href;
    }
    return '';
  };

  const shareText = `I just reached $${balance.toFixed(0)} with a ${winRate}% win rate in the VikashSingh Pvt Ltd 30-Second Trading Challenge! Ticker: VSP. Active Badge: ${dailyChallenge.badge}. Can you beat my score? Play here:`;

  const handleCopyLink = () => {
    const url = getShareUrl();
    if (url) {
      navigator.clipboard.writeText(`${shareText} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getSocialShareLink = (platform: 'X' | 'linkedin' | 'facebook' | 'whatsapp') => {
    const url = getShareUrl();
    const text = shareText;
    
    switch (platform) {
      case 'X':
        return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
      case 'linkedin':
        // Standard LinkedIn share URL
        return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
      case 'facebook':
        return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
      case 'whatsapp':
        return `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`;
      default:
        return '#';
    }
  };

  return (
    <div className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-2xl p-5 md:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.4)] flex flex-col gap-5">
      <span className="text-xs font-bold text-[#808080] uppercase tracking-wider flex items-center gap-1.5 border-b border-[#151515] pb-3">
        <Share2 size={14} className="text-[#FFD700]" />
        <span>Share Your Stats</span>
      </span>

      {/* Sharing Card Preview Mockup */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0c0c0c] to-[#141414] border border-[#222] rounded-xl p-5 shadow-inner flex flex-col justify-between aspect-[1.8/1]">
        {/* Shiny gold ring in background */}
        <div className="absolute -top-12 -right-12 w-36 h-36 border border-[#FFD700]/10 rounded-full filter blur-[1px]" />
        <div className="absolute -bottom-8 -left-8 w-24 h-24 border border-[#00FF88]/5 rounded-full filter blur-[2px]" />

        {/* Top Header */}
        <div className="flex justify-between items-start z-10">
          <div>
            <span className="text-[10px] text-[#606060] font-mono tracking-widest block uppercase font-bold">Trading Challenge Card</span>
            <span className="text-sm font-bold text-white tracking-wide">VSP Trading Arena</span>
          </div>
          <span className="text-[10px] bg-[#FFD700] text-black px-2 py-0.5 rounded font-black font-mono shadow-[0_0_8px_rgba(255,215,0,0.3)]">
            VSP
          </span>
        </div>

        {/* Mid Stats */}
        <div className="grid grid-cols-2 gap-4 my-2 z-10">
          <div>
            <span className="text-[8px] text-[#606060] font-mono uppercase tracking-wider block">Balance achieved</span>
            <span className="text-2xl font-mono font-extrabold text-[#00FF88] drop-shadow-[0_0_8px_rgba(0,255,136,0.2)]">
              ${balance.toFixed(2)}
            </span>
          </div>
          <div>
            <span className="text-[8px] text-[#606060] font-mono uppercase tracking-wider block">Win rate percentage</span>
            <span className="text-2xl font-mono font-extrabold text-white">
              {winRate}%
            </span>
          </div>
        </div>

        {/* Card Footer */}
        <div className="flex justify-between items-center z-10 border-t border-[#1a1a1a] pt-2">
          <span className="text-[9px] text-[#808080] font-medium font-mono">
            Badge: {dailyChallenge.badge !== 'None' ? `${dailyChallenge.badge} Trader` : 'Bronze Candidate'}
          </span>
          <span className="text-[9px] text-[#FFD700] font-black uppercase tracking-wider">
            Can You Beat Me?
          </span>
        </div>
      </div>

      {/* Share Actions Grid */}
      <div className="flex flex-wrap gap-2.5 justify-center mt-1">
        {/* X (Twitter) */}
        <a
          href={getSocialShareLink('X')}
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-xl bg-[#151515] border border-[#222] hover:border-[#A0A0A0] text-[#A0A0A0] hover:text-white flex items-center justify-center transition-all"
          title="Share on X"
        >
          <TwitterIcon size={16} />
        </a>

        {/* LinkedIn */}
        <a
          href={getSocialShareLink('linkedin')}
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-xl bg-[#151515] border border-[#222] hover:border-[#0077B5] text-[#A0A0A0] hover:text-[#0077B5] flex items-center justify-center transition-all"
          title="Share on LinkedIn"
        >
          <LinkedInIcon size={16} />
        </a>

        {/* Facebook */}
        <a
          href={getSocialShareLink('facebook')}
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-xl bg-[#151515] border border-[#222] hover:border-[#1877F2] text-[#A0A0A0] hover:text-[#1877F2] flex items-center justify-center transition-all"
          title="Share on Facebook"
        >
          <FacebookIcon size={16} />
        </a>

        {/* WhatsApp */}
        <a
          href={getSocialShareLink('whatsapp')}
          target="_blank"
          rel="noopener noreferrer"
          className="w-10 h-10 rounded-xl bg-[#151515] border border-[#222] hover:border-[#25D366] text-[#A0A0A0] hover:text-[#25D366] flex items-center justify-center transition-all"
          title="Share on WhatsApp"
        >
          <MessageCircle size={16} />
        </a>

        {/* Copy Link Button */}
        <button
          onClick={handleCopyLink}
          className="flex-1 py-2 px-4 rounded-xl bg-[#151515] hover:bg-[#202020] border border-[#222] text-[#A0A0A0] hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
        >
          {copied ? <Check size={14} className="text-[#00FF88]" /> : <Copy size={14} />}
          <span>{copied ? 'Copied!' : 'Copy Summary Link'}</span>
        </button>
      </div>
    </div>
  );
}
