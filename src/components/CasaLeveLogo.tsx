import React from 'react';
import type {CleaningTask, MarketSlug} from '../core/types';

export const CasaLeveMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 10L11 27.5V50C11 52.2091 12.7909 54 15 54H49C51.2091 54 53 52.2091 53 50V27.5L32 10Z"
      stroke="#2F4B37"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="#EDF3E6"
    />
    <path
      d="M32 42.5C32 42.5 22 36.2 22 29.5C22 26.1 24.7 23.5 28 23.5C29.9 23.5 31.3 24.5 32 25.9C32.7 24.5 34.1 23.5 36 23.5C39.3 23.5 42 26.1 42 29.5C42 36.2 32 42.5 32 42.5Z"
      stroke="#D98A4E"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="#FBEAD6"
    />
    <path d="M51 12L55 8" stroke="#D98A4E" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M55 18L60 16.5" stroke="#D98A4E" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

export const AccentDashes: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path d="M4 13L10 5" stroke="#D98A4E" strokeWidth="2.3" strokeLinecap="round" />
    <path d="M9 16L17 11" stroke="#D98A4E" strokeWidth="2.3" strokeLinecap="round" />
  </svg>
);

export const CountryFlag: React.FC<{ market: MarketSlug; className?: string }> = ({
  market,
  className = 'w-5 h-3.5 rounded-[3px] shrink-0 overflow-hidden',
}) => {
  if (market === 'br') {
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <rect width="28" height="20" fill="#1F8A4C" />
        <polygon points="14,3 25,10 14,17 3,10" fill="#F4C531" />
        <circle cx="14" cy="10" r="4" fill="#1E4C9A" />
      </svg>
    );
  }
  if (market === 'de') {
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <rect width="28" height="6.7" y="0" fill="#1F2421" />
        <rect width="28" height="6.7" y="6.7" fill="#C93B32" />
        <rect width="28" height="6.7" y="13.3" fill="#F0B831" />
      </svg>
    );
  }
  if (market === 'es') {
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <rect width="28" height="5" y="0" fill="#C6322B" />
        <rect width="28" height="10" y="5" fill="#F3C133" />
        <rect width="28" height="5" y="15" fill="#C6322B" />
      </svg>
    );
  }
  if (market === 'mx') {
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <rect width="9.3" height="20" x="0" fill="#1C7A49" />
        <rect width="9.4" height="20" x="9.3" fill="#FAF7F0" />
        <rect width="9.3" height="20" x="18.7" fill="#C4342D" />
        <circle cx="14" cy="10" r="2.2" fill="#8C6239" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
      <rect width="28" height="20" fill="#FAF7F0" />
      <rect width="28" height="2.8" y="0" fill="#C63A34" />
      <rect width="28" height="2.8" y="5.6" fill="#C63A34" />
      <rect width="28" height="2.8" y="11.2" fill="#C63A34" />
      <rect width="28" height="3.2" y="16.8" fill="#C63A34" />
      <rect width="12" height="11.2" fill="#2A4A80" />
    </svg>
  );
};

export const TaskLineArtIcon: React.FC<{
  type: CleaningTask['iconType'];
  className?: string;
}> = ({ type, className = 'w-6 h-6 text-[#4E6E35]' }) => {
  switch (type) {
    case 'bed':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <path d="M3 17V7a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v10" strokeLinecap="round" />
          <path d="M3 13h18" strokeLinecap="round" />
          <path d="M6 10h4v3H6zM14 10h4v3h-4z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M3 17v2M21 17v2" strokeLinecap="round" />
        </svg>
      );
    case 'sink':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <path d="M4 13h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-2z" strokeLinejoin="round" />
          <path d="M12 13V7a2 2 0 0 1 4 0" strokeLinecap="round" />
          <path d="M7 9l1-1M17 9l-1-1" strokeLinecap="round" />
        </svg>
      );
    case 'jars':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <rect x="4" y="8" width="6" height="11" rx="1.5" />
          <path d="M5 8V6h4v2" />
          <rect x="13" y="10" width="7" height="9" rx="1.5" />
          <path d="M14.5 10V8h4v2" />
        </svg>
      );
    case 'broom':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <path d="M14 4l-6 9" strokeLinecap="round" />
          <path d="M6 12l5 3-3 6-6-4 4-5z" strokeLinejoin="round" />
          <path d="M4 18l2-2" strokeLinecap="round" />
        </svg>
      );
    case 'fridge':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <rect x="6" y="3" width="12" height="18" rx="2" />
          <path d="M6 10h12M9 6.5v1.5M9 13v2.5" strokeLinecap="round" />
        </svg>
      );
    case 'microwave':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <rect x="6" y="9" width="9" height="6" rx="1" />
          <circle cx="18" cy="10" r="0.8" fill="currentColor" />
          <circle cx="18" cy="13" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'trash':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <path d="M4 7h16M9 7V5h6v2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 7l1 13h10l1-13" strokeLinejoin="round" />
          <path d="M10 11v5M14 11v5" strokeLinecap="round" />
        </svg>
      );
    case 'bath':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3z" strokeLinejoin="round" />
          <path d="M6 12V7a2 2 0 0 1 4 0" strokeLinecap="round" />
          <circle cx="15" cy="7" r="1.2" />
          <circle cx="18" cy="9" r="0.9" />
        </svg>
      );
    case 'sofa':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3" />
          <path d="M2 12a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4H2v-4z" strokeLinejoin="round" />
          <path d="M5 16v2M19 16v2" strokeLinecap="round" />
        </svg>
      );
    case 'washer':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M4 8h16" />
          <circle cx="12" cy="14" r="4" />
          <circle cx="8" cy="5.5" r="0.7" fill="currentColor" />
        </svg>
      );
    case 'desk':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <path d="M3 10h18v2H3zM5 12v7M19 12v7M15 12v4h4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'plant':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
          <path d="M7 14h10l-1.2 6H8.2L7 14z" strokeLinejoin="round" />
          <path d="M12 14V7m0 3c-2.5 0-4.5-1.5-4.5-4 2.5 0 4.5 1.5 4.5 4zm0 1c2.5 0 4.5-1.5 4.5-4-2.5 0-4.5 1.5-4.5 4z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};
