import React from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Award, Coins, Sparkles, Star, Trophy, X} from 'lucide-react';
import {formatXp, t} from '../core/i18n';
import type {MarketSlug} from '../core/types';

export interface LevelUpCelebrationData {
  level: number;
  title: string;
  totalXp: number;
  nextLevelXp: number;
  remainingToNext: number;
  coinsAwarded: number;
}

interface LevelUpCelebrationModalProps {
  market: MarketSlug;
  data: LevelUpCelebrationData | null;
  animationsEnabled: boolean;
  onClose: () => void;
}

const CONFETTI_PIECES = [
  { x: '-42%', y: '-35%', color: '#5D803E', delay: 0.04, rot: -28 },
  { x: '38%', y: '-38%', color: '#D98A4E', delay: 0.08, rot: 34 },
  { x: '-30%', y: '-48%', color: '#E0B55E', delay: 0.12, rot: 18 },
  { x: '26%', y: '-50%', color: '#7EA55D', delay: 0.06, rot: -24 },
  { x: '-46%', y: '10%', color: '#E0B55E', delay: 0.1, rot: 45 },
  { x: '45%', y: '14%', color: '#5D803E', delay: 0.14, rot: -40 },
  { x: '-16%', y: '-54%', color: '#D98A4E', delay: 0.09, rot: 12 },
  { x: '18%', y: '-56%', color: '#9BB980', delay: 0.11, rot: -15 },
];

export const LevelUpCelebrationModal: React.FC<LevelUpCelebrationModalProps> = ({
  market,
  data,
  animationsEnabled,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {data && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="levelup-modal-title"
        >
          <motion.div
            initial={animationsEnabled ? { opacity: 0, scale: 0.88, y: 18 } : { opacity: 1 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={animationsEnabled ? { opacity: 0, scale: 0.92, y: 10 } : { opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className="relative w-full max-w-md rounded-3xl bg-[#FFFDF9] border-2 border-[#DCE6D2] p-6 sm:p-7 shadow-2xl text-center overflow-hidden"
          >
            {/* Confetti burst */}
            {animationsEnabled && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
                {CONFETTI_PIECES.map((piece, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                    animate={{
                      opacity: [0, 1, 1, 0],
                      x: piece.x,
                      y: piece.y,
                      scale: [0.6, 1.15, 0.9],
                      rotate: piece.rot,
                    }}
                    transition={{ duration: 1.4, delay: piece.delay, ease: 'easeOut' }}
                    className="absolute w-3 h-3 rounded-sm"
                    style={{ backgroundColor: piece.color }}
                  />
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={t(market, 'common.close')}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#FAF5ED] border border-[#E8DFD1] flex items-center justify-center text-[#556352] hover:bg-[#E7EFE0]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative space-y-4">
              <div className="relative w-24 h-24 mx-auto">
                <motion.div
                  initial={animationsEnabled ? { scale: 0.6, rotate: -12 } : undefined}
                  animate={animationsEnabled ? { scale: [1, 1.06, 1], rotate: 0 } : undefined}
                  transition={{ duration: 0.6 }}
                  className="w-24 h-24 rounded-full bg-[#FBEAD6] border-4 border-[#EED3B3] flex items-center justify-center shadow-sm mx-auto"
                >
                  <Trophy className="w-11 h-11 text-[#D98A4E]" />
                </motion.div>
                <span className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-[#4E6E35] text-white flex items-center justify-center shadow-xs">
                  <Star className="w-4 h-4 fill-current" />
                </span>
              </div>

              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7EFE0] text-xs font-extrabold text-[#4E6E35]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t(market, 'levelup.badge')}</span>
                </span>
                <h2
                  id="levelup-modal-title"
                  className="font-display text-2xl font-extrabold text-[#243924]"
                >
                  {t(market, 'levelup.title', { level: data.level })}
                </h2>
                <p className="text-base font-bold text-[#4E6E35]">{data.title}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="rounded-2xl bg-[#E7EFE0] border border-[#DCE6D2] p-3.5">
                  <p className="text-[11px] font-bold text-[#4A5847] flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-[#4E6E35]" />
                    <span>{t(market, 'levelup.totalXp')}</span>
                  </p>
                  <p className="font-display text-lg font-extrabold text-[#243924] mt-1 tabular-nums">
                    {formatXp(data.totalXp, market)} XP
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FBEAD6] border border-[#EED6BA] p-3.5">
                  <p className="text-[11px] font-bold text-[#6B4A2B] flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5 text-[#D98A4E]" />
                    <span>{t(market, 'levelup.coinsBonus')}</span>
                  </p>
                  <p className="font-display text-lg font-extrabold text-[#243924] mt-1 tabular-nums">
                    +{data.coinsAwarded} CasaCoins
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] px-4 py-3 text-xs font-bold text-[#556352]">
                {t(market, 'levelup.nextGoal', {
                  remaining: formatXp(data.remainingToNext, market),
                  nextLevel: data.level + 1,
                })}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white font-display text-sm font-extrabold shadow-sm"
              >
                {t(market, 'levelup.continueBtn')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
