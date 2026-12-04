import React from 'react';
import { Lang } from '../types';

export const BrandLogo: React.FC = () => {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group cursor-pointer">
      <div className="relative w-8 h-8 rounded-xl bg-gradient-to-br from-[#0F766E] to-[#115E59] flex items-center justify-center shadow-md shadow-[#0F766E]/20 text-white overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(217,119,6,0.35),transparent_70%)]" />
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="relative z-10"
        >
          <rect
            x="5"
            y="5"
            width="14"
            height="14"
            rx="2.5"
            transform="rotate(45 12 12)"
            stroke="white"
            strokeWidth="1.6"
            fill="rgba(255,255,255,0.12)"
          />
          <path d="M12 7V17M7 12H17" stroke="#FBBF24" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.2" fill="#FBBF24" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="font-display text-base sm:text-lg font-bold tracking-tight text-neutral-900 leading-none flex items-center gap-1.5">
          <span>Visit</span>
          <span className="text-[#0F766E] relative">
            Namangan
            <span className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-gradient-to-r from-[#0F766E] to-[#D97706] rounded-full" />
          </span>
        </span>
        <span className="text-[10px] font-semibold text-neutral-500 uppercase tracking-widest mt-0.5">
          National Symbol
        </span>
      </div>
    </span>
  );
};

export const FlagIcon: React.FC<{ lang: Lang }> = ({ lang }) => {
  if (lang === 'uz') {
    return (
      <svg width="18" height="13" viewBox="0 0 18 13" className="rounded-[2px] shrink-0 border border-black/10" aria-hidden="true">
        <rect width="18" height="4.2" fill="#0099B5" />
        <rect y="4.2" width="18" height="0.5" fill="#CE1126" />
        <rect y="4.7" width="18" height="3.6" fill="#FFFFFF" />
        <rect y="8.3" width="18" height="0.5" fill="#CE1126" />
        <rect y="8.8" width="18" height="4.2" fill="#1EB53A" />
        <circle cx="3.3" cy="2.1" r="1.1" fill="#FFFFFF" />
        <circle cx="3.8" cy="2.1" r="0.9" fill="#0099B5" />
      </svg>
    );
  }
  if (lang === 'ru') {
    return (
      <svg width="18" height="13" viewBox="0 0 18 13" className="rounded-[2px] shrink-0 border border-black/10" aria-hidden="true">
        <rect width="18" height="4.33" fill="#FFFFFF" />
        <rect y="4.33" width="18" height="4.34" fill="#0039A6" />
        <rect y="8.67" width="18" height="4.33" fill="#D52B1E" />
      </svg>
    );
  }
  return (
    <svg width="18" height="13" viewBox="0 0 18 13" className="rounded-[2px] shrink-0 border border-black/10" aria-hidden="true">
      <rect width="18" height="13" fill="#012169" />
      <path d="M0 0L18 13M18 0L0 13" stroke="#FFFFFF" strokeWidth="2.2" />
      <path d="M0 0L18 13M18 0L0 13" stroke="#C8102E" strokeWidth="1.1" />
      <path d="M9 0V13M0 6.5H18" stroke="#FFFFFF" strokeWidth="3.5" />
      <path d="M9 0V13M0 6.5H18" stroke="#C8102E" strokeWidth="2" />
    </svg>
  );
};
