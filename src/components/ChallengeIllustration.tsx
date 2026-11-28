import React from 'react';
import type {ChallengeTemplate} from '../core/types';

interface ChallengeIllustrationProps {
  id: ChallengeTemplate['illustrationId'];
  accent: 'sage' | 'peach';
  className?: string;
}

export const ChallengeIllustration: React.FC<ChallengeIllustrationProps> = ({
  id,
  accent,
  className = 'w-14 h-14',
}) => {
  const bg = accent === 'sage' ? '#DCE8CE' : '#F8DFC2';
  const strokeMain = '#314925';
  const accentWarm = '#D98A4E';
  const accentLeaf = '#5D803E';

  return (
    <div
      className={`rounded-2xl flex items-center justify-center shrink-0 border border-black/5 overflow-hidden ${className}`}
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" fill="none" className="w-11 h-11">
        {id === 'house_7' && (
          <>
            <path d="M12 31L32 15L52 31V50C52 51.6 50.6 53 49 53H15C13.4 53 12 51.6 12 50V31Z" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M32 39C32 39 24 34.4 24 29.2C24 26.8 25.9 25 28.2 25C29.8 25 31.2 25.9 32 27.2C32.8 25.9 34.2 25 35.8 25C38.1 25 40 26.8 40 29.2C40 34.4 32 39 32 39Z" fill="#FBEAD6" stroke={accentWarm} strokeWidth="2.2" />
            <path d="M47 12L50 9M51 17L55 16" stroke={accentWarm} strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}

        {id === 'clutter_15' && (
          <>
            <rect x="14" y="26" width="36" height="24" rx="5" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.4" />
            <path d="M18 26L22 17H42L46 26" fill="#E7EFE0" stroke={strokeMain} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M25 36L30 41L39 31" stroke={accentLeaf} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="48" cy="15" r="3" fill={accentWarm} />
          </>
        )}

        {id === 'organize_30' && (
          <>
            <rect x="13" y="16" width="38" height="36" rx="7" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.4" />
            <path d="M13 26H51" stroke={strokeMain} strokeWidth="2.2" />
            <path d="M22 12V19M42 12V19" stroke={strokeMain} strokeWidth="2.6" strokeLinecap="round" />
            <text x="32" y="42" textAnchor="middle" fill={accentWarm} fontSize="15" fontWeight="800" fontFamily="sans-serif">
              30
            </text>
            <path d="M46 9L49 6" stroke={accentWarm} strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}

        {id === 'kitchen_7' && (
          <>
            <rect x="16" y="28" width="32" height="20" rx="5" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.4" />
            <path d="M12 31H16M48 31H52" stroke={strokeMain} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M19 24H45" stroke={accentWarm} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M25 18C25 15 27 14 27 11M32 18C32 15 34 14 34 11M39 18C39 15 41 14 41 11" stroke={accentLeaf} strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {id === 'wardrobe_7' && (
          <>
            <path d="M32 15C34.2 15 36 16.6 36 18.6C36 20.5 34.4 21.8 32 23L14 35H50L32 23" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="18" y="35" width="28" height="15" rx="3" fill="#E7EFE0" stroke={strokeMain} strokeWidth="2.2" />
            <path d="M26 42H38" stroke={accentWarm} strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}

        {id === 'bathroom_7' && (
          <>
            <path d="M14 35H50V40C50 46.5 44.5 51 38 51H26C19.5 51 14 46.5 14 40V35Z" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M20 35V20C20 16.5 23 14 26.5 14C29.5 14 31.5 16 32 18.5" stroke={strokeMain} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="38" cy="24" r="3" fill="#FFFDF9" stroke={accentWarm} strokeWidth="2" />
            <circle cx="45" cy="18" r="2.2" fill={accentLeaf} />
          </>
        )}

        {id === 'fast_15' && (
          <>
            <circle cx="32" cy="34" r="17" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.4" />
            <path d="M27 13H37M32 13V17" stroke={strokeMain} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M32 24V34L39 38" stroke={accentWarm} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="48" cy="18" r="2.5" fill={accentLeaf} />
          </>
        )}

        {id === 'declutter_10' && (
          <>
            <path d="M16 24H48L45 50H19L16 24Z" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M25 24V19C25 16.2 28.1 14 32 14C35.9 14 39 16.2 39 19V24" stroke={strokeMain} strokeWidth="2.4" />
            <path d="M26 36C29 33 35 33 38 36" stroke={accentLeaf} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="32" cy="42" r="2.5" fill={accentWarm} />
          </>
        )}

        {id === 'family_week' && (
          <>
            <circle cx="24" cy="25" r="5" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.2" />
            <circle cx="40" cy="25" r="5" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.2" />
            <path d="M15 44C15 38.5 19 35 24 35C29 35 33 38.5 33 44" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M31 44C31 38.5 35 35 40 35C45 35 49 38.5 49 44" fill="#E7EFE0" stroke={strokeMain} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M32 17L34 13M32 17L30 13" stroke={accentWarm} strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {(id === 'community_week' || id === 'custom') && (
          <>
            <circle cx="32" cy="32" r="16" fill="#FFFDF9" stroke={strokeMain} strokeWidth="2.4" />
            <ellipse cx="32" cy="32" rx="7" ry="16" stroke={accentLeaf} strokeWidth="2" />
            <path d="M16 32H48" stroke={accentLeaf} strokeWidth="2" />
            <circle cx="48" cy="16" r="3" fill={accentWarm} />
          </>
        )}
      </svg>
    </div>
  );
};
