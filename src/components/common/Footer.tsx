'use client';

import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-[#050505] border-t border-[#121212] py-8 px-6 md:px-12 mt-auto">
      <div className="max-w-5xl mx-auto flex flex-col items-center gap-4 text-center">
        
        {/* Warning Indicator Banner */}
        <div className="flex flex-col sm:flex-row items-center gap-2 bg-[#FF4D4D]/5 border border-[#FF4D4D]/15 px-4 py-2.5 rounded-2xl max-w-2xl text-left">
          <Info size={16} className="text-[#FF4D4D] shrink-0" />
          <div className="text-[10px] text-[#A0A0A0] leading-normal">
            <strong className="text-white">Fictional Demo Trading:</strong> This platform is a simulated trading challenge utilizing the fictional stock symbol <strong className="text-white">VSP</strong>. No real currency, securities, or money transfers are involved. None of the charts, regimes, or indicators constitute investment advice.
          </div>
        </div>

        {/* Brand Copyright & Legal */}
        <div className="flex flex-col items-center gap-1.5 mt-2">
          <p className="text-[11px] font-bold text-white tracking-wide flex items-center gap-1">
            <ShieldCheck size={12} className="text-[#00FF88]" />
            <span>VikashSingh Pvt Ltd — 30-Second Trading Challenge</span>
          </p>
          <p className="text-[10px] text-[#505050] font-mono">
            &copy; {new Date().getFullYear()} VSP Arena. All Rights Reserved. Built for education & social networking.
          </p>
        </div>
      </div>
    </footer>
  );
}
