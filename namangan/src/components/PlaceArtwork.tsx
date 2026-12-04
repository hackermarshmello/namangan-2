import React, { useState } from 'react';
import { Compass, Landmark, Mountain, Scissors, Utensils, ShoppingBag, Moon, Building2 } from 'lucide-react';
import { PlaceCategory } from '../types';

interface PlaceArtworkProps {
  image?: string;
  alt: string;
  category: PlaceCategory;
  className?: string;
}

const CATEGORY_GRADIENTS: Record<PlaceCategory, string> = {
  tarix: 'from-slate-800 via-teal-900 to-slate-900',
  ziyorat: 'from-emerald-900 via-teal-900 to-slate-900',
  tabiat: 'from-teal-800 via-emerald-900 to-slate-900',
  hunarmand: 'from-stone-800 via-amber-950 to-stone-900',
  taom: 'from-amber-900 via-stone-900 to-neutral-900',
  xarid: 'from-slate-800 via-cyan-950 to-slate-900',
  kechki: 'from-indigo-950 via-slate-900 to-zinc-950',
  mehmonxona: 'from-zinc-800 via-slate-900 to-neutral-900',
};

function CategoryIcon({ category }: { category: PlaceCategory }) {
  const cls = 'w-8 h-8 text-white/80 stroke-[1.5]';
  switch (category) {
    case 'tarix':
      return <Landmark className={cls} />;
    case 'ziyorat':
      return <Compass className={cls} />;
    case 'tabiat':
      return <Mountain className={cls} />;
    case 'hunarmand':
      return <Scissors className={cls} />;
    case 'taom':
      return <Utensils className={cls} />;
    case 'xarid':
      return <ShoppingBag className={cls} />;
    case 'kechki':
      return <Moon className={cls} />;
    case 'mehmonxona':
      return <Building2 className={cls} />;
  }
}

export const PlaceArtwork: React.FC<PlaceArtworkProps> = ({
  image,
  alt,
  category,
  className = 'w-full h-48',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (image && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-neutral-200 ${className}`}>
        <img
          src={image}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${CATEGORY_GRADIENTS[category]} flex flex-col items-center justify-center p-6 text-center ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
        viewBox="0 0 200 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0 95 Q 50 65 100 95 T 200 95 L 200 120 L 0 120 Z"
          fill="currentColor"
          className="text-white"
        />
        <circle cx="165" cy="28" r="18" fill="none" stroke="currentColor" strokeWidth="0.8" className="text-white" />
        <path d="M25 18 L45 18 L35 36 Z" fill="none" stroke="currentColor" strokeWidth="0.8" className="text-white" />
      </svg>
      <div className="relative z-10 flex flex-col items-center gap-2.5">
        <div className="w-12 h-12 rounded-full border border-white/20 bg-white/10 flex items-center justify-center">
          <CategoryIcon category={category} />
        </div>
        <span className="text-xs font-medium text-white/85 max-w-[18ch] line-clamp-2 leading-snug">
          {alt}
        </span>
      </div>
    </div>
  );
};
