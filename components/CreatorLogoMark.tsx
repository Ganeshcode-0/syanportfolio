'use client';

import React from 'react';
import {
  Aperture,
  AudioWaveform,
  Flame,
  Triangle,
  Zap,
  Orbit,
  Crown,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

export const CREATOR_ICON_OPTIONS = [
  { key: 'aperture', label: 'Aperture Studio' },
  { key: 'waves', label: 'Audio Wave' },
  { key: 'flame', label: 'Flame Media' },
  { key: 'prism', label: 'Prism Visuals' },
  { key: 'bolt', label: 'Volt Motion' },
  { key: 'orbit', label: 'Orbit Creative' },
  { key: 'crown', label: 'Crown Originals' },
  { key: 'spark', label: 'Spark Labs' },
  { key: 'shield', label: 'Shield Productions' },
  { key: 'text', label: 'Initials Only' },
];

interface CreatorLogoMarkProps {
  name: string;
  initials: string;
  logoUrl?: string;
  iconKey?: string;
  size?: 'sm' | 'md';
}

/**
 * Renders a creator's uploaded brand logo image, or a crisp monochrome vector
 * mark paired with subtle initials fallback.
 */
export function CreatorLogoMark({
  name,
  initials,
  logoUrl,
  iconKey = 'aperture',
  size = 'md',
}: CreatorLogoMarkProps) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={name || initials}
        className={
          size === 'sm'
            ? 'w-full h-full object-cover rounded-full'
            : 'w-6 h-6 object-contain rounded-md'
        }
      />
    );
  }

  const iconClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  const renderSvg = () => {
    switch (iconKey) {
      case 'aperture':
        return <Aperture className={iconClass} />;
      case 'waves':
        return <AudioWaveform className={iconClass} />;
      case 'flame':
        return <Flame className={iconClass} />;
      case 'prism':
        return <Triangle className={iconClass} />;
      case 'bolt':
        return <Zap className={iconClass} />;
      case 'orbit':
        return <Orbit className={iconClass} />;
      case 'crown':
        return <Crown className={iconClass} />;
      case 'spark':
        return <Sparkles className={iconClass} />;
      case 'shield':
        return <ShieldCheck className={iconClass} />;
      default:
        return null;
    }
  };

  const svg = renderSvg();
  if (!svg) {
    return (
      <span className="text-[11px] font-extrabold tracking-tight">
        {initials}
      </span>
    );
  }

  return (
    <span className="inline-flex flex-col items-center justify-center leading-none gap-0.5">
      {svg}
      {size === 'md' && (
        <span className="text-[8px] font-black tracking-widest opacity-80">
          {initials}
        </span>
      )}
    </span>
  );
}
