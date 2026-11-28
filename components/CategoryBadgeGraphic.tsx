import React from 'react';
import { Category } from '@/types/portfolio';

export function CategoryBadgeGraphic({
  iconKey,
}: {
  iconKey: Category['iconKey'];
}) {
  return (
    <div className="w-16 h-16 shrink-0 rounded-xl bg-white border border-purple-200/80 shadow-sm flex items-center justify-center p-2 overflow-hidden">
      {iconKey === 'head-talking' && (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
          <rect x="10" y="6" width="28" height="52" rx="6" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="2.5" />
          <circle cx="24" cy="22" r="6" fill="#7C3AED" />
          <path d="M15 39C15 34.5 19 32 24 32C29 32 33 34.5 33 39" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="16" y="45" width="16" height="4" rx="2" fill="#A78BFA" />
          <path d="M44 24V40M50 18V46M56 28V36" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}

      {iconKey === 'motion-graphics' && (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
          <rect x="8" y="10" width="48" height="44" rx="8" fill="#F5F3FF" stroke="#DDD6FE" strokeWidth="2" />
          <path d="M14 44C22 20 42 44 50 20" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
          <polygon points="32,16 38,22 32,28 26,22" fill="#7C3AED" />
          <circle cx="14" cy="44" r="4" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="2.5" />
          <circle cx="50" cy="20" r="4" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="2.5" />
          <polygon points="48,38 54,44 48,50 42,44" fill="#A78BFA" />
        </svg>
      )}

      {iconKey === 'real-estate' && (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
          <rect x="8" y="30" width="48" height="24" rx="4" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="2.5" />
          <path d="M6 31L32 13L58 31" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="25" y="38" width="14" height="16" rx="2" fill="#7C3AED" />
          <rect x="14" y="37" width="7" height="7" rx="1.5" fill="#A78BFA" />
          <rect x="43" y="37" width="7" height="7" rx="1.5" fill="#A78BFA" />
          <circle cx="49" cy="14" r="4.5" fill="#A78BFA" />
        </svg>
      )}

      {iconKey === 'saas-animations' && (
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
          <rect x="7" y="12" width="50" height="36" rx="6" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="2.5" />
          <rect x="13" y="20" width="18" height="6" rx="3" fill="#7C3AED" />
          <rect x="13" y="30" width="38" height="12" rx="3" fill="#DDD6FE" />
          <path d="M39 27L52 46L44 46L41 53L39 27Z" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}
