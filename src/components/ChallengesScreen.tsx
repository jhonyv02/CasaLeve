import {challengeBadgeId} from '../core/achievementCatalog';
import React, {useMemo, useState} from 'react';
import {motion} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  Check,
  Clock,
  Coffee,
  Flame,
  Info,
  Lock,
  Pause,
  Play,
  RefreshCw,
  Share2,
  Sparkles,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';
import {
  buildSafeChallengeShareText,
  CHALLENGE_MISSION_XP,
  checkChallengeDayEligibility,
  computeChallengeStreakFromDates,
  getSuggestedNextChallenge,
  resolveDayMissions,
  type ResolvedChallengeMission,
} from '../core/challenges';
import {formatXp, t} from '../core/i18n';
import type {
  Badge,
  ChallengeCategoryFilter,
  ChallengeCompletionRecord,
  ChallengeTemplate,
  CleaningTask,
  MarketSlug,
  ResidenceConfig,
  Room,
  UserChallengeParticipation,
} from '../core/types';
import {AccentDashes} from './CasaLeveLogo';
import {ChallengeIllustration} from './ChallengeIllustration';
import {HeroBanner} from './HeroBanner';

interface ChallengesScreenProps {
  market: MarketSlug;
  todayLocal: string;
  missionXp?: number;
  templates: ChallengeTemplate[];
  participations: UserChallengeParticipation[];
  completions: ChallengeCompletionRecord[];
  badges: Badge[];
  residence: ResidenceConfig;
  rooms: Room[];
  tasks: CleaningTask[];
  restModeToday: boolean;
  activeCelebration: ChallengeCompletionRecord | null;
  onDismissCelebration: () => void;
  onShowCelebration: (record: ChallengeCompletionRecord) => void;
  onStartChallenge: (templateId: string) => void;
  onPauseChallenge: (participationId: string) => void;
  onResumeChallenge: (participationId: string) => void;
  onToggleMission: (participationId: string, missionOriginalId: string) => void;
  onSwapMission: (
    participationId: string,
    dayNumber: number,
    originalMissionId: string,
    alternativeId: string
  ) => void;
  onCompleteDay: (participationId: string) => void;
}

export const ChallengesScreen: React.FC<ChallengesScreenProps> = ({
  market,
  todayLocal,
  missionXp = CHALLENGE_MISSION_XP,
  templates,
  participations,
  completions,
  badges,
  residence,
  rooms,
  tasks,
  restModeToday,
  activeCelebration,
  onDismissCelebration,
  onShowCelebration,
  onStartChallenge,
  onPauseChallenge,
  onResumeChallenge,
  onToggleMission,
  onSwapMission,
  onCompleteDay,
}) => {
  const [filter, setFilter] = useState<ChallengeCategoryFilter>('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [swapTarget, setSwapTarget] = useState<{
    participationId: string;
    dayNumber: number;
    mission: ResolvedChallengeMission;
  } | null>(null);
  const [shareToast, setShareToast] = useState(false);

  const badgeById = useMemo(() => {
    const map: Record<string, Badge> = {};
    for (const b of badges) map[b.id] = b;
    return map;
  }, [badges]);

  const participationByTemplate = useMemo(() => {
    const map: Record<string, UserChallengeParticipation> = {};
    for (const p of participations) map[p.templateId] = p;
    return map;
  }, [participations]);

  const completionByParticipation = useMemo(() => {
    const map: Record<string, ChallengeCompletionRecord> = {};
    for (const c of completions) map[c.participationId] = c;
    return map;
  }, [completions]);

  const activeParticipation = selectedTemplateId
    ? participationByTemplate[selectedTemplateId]
    : undefined;
  const activeTemplate = selectedTemplateId
    ? templates.find((tpl) => tpl.id === selectedTemplateId)
    : undefined;

  // 1. CELEBRATION SCREEN when user finishes a challenge (or clicks "Ver conquista")
  if (activeCelebration) {
    const unlockedBadge = badgeById[challengeBadgeId(activeCelebration.templateId,activeCelebration.badgeId)];
    const nextChallenge = getSuggestedNextChallenge(
      templates,
      participations,
      activeCelebration.templateId
    );
    const completedTitle =
      activeCelebration.title[market] || activeCelebration.title.br;

    const handleShare = async () => {
      const safeText = buildSafeChallengeShareText(activeCelebration, market);
      try {
        if (typeof navigator !== 'undefined' && navigator.share) {
          await navigator.share({
            title: 'CasaLeve',
            text: safeText,
          });
        } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(safeText);
        }
      } catch {
        // Fallback silently if share dialog cancelled
      }
      setShareToast(true);
      setTimeout(() => setShareToast(false), 3200);
    };

    return (
      <div className="space-y-4">
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 sm:p-8 shadow-sm text-center space-y-6">
          <motion.div
            initial={{ scale: 0.72, opacity: 0, rotate: -6 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="w-24 h-24 mx-auto rounded-full bg-[#FBEAD6] border-4 border-[#EED3B3] flex items-center justify-center shadow-xs"
          >
            <Trophy className="w-12 h-12 text-[#D98A4E]" />
          </motion.div>

          <div className="space-y-2 max-w-md mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7EFE0] text-xs font-extrabold text-[#4E6E35]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t(market, 'challenges.celebration.title')}</span>
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#243924]">
              {completedTitle}
            </h1>
            <p className="text-sm text-[#556352]">
              {t(market, 'challenges.celebration.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto">
            <div className="rounded-2xl bg-[#E7EFE0] border border-[#DCE6D2] p-4">
              <p className="text-xs font-bold text-[#4A5847]">
                {t(market, 'challenges.celebration.xpEarned')}
              </p>
              <p className="font-display text-2xl font-extrabold text-[#243924] mt-1 tabular-nums">
                +{formatXp(activeCelebration.totalXpEarned, market)} XP
              </p>
              {(activeCelebration.coinsEarned || 0) > 0 && (
                <p className="text-[11px] font-extrabold text-[#4E6E35] mt-1">
                  +{activeCelebration.coinsEarned} CasaCoins
                </p>
              )}
            </div>
            <div className="rounded-2xl bg-[#FBEAD6] border border-[#EED6BA] p-4">
              <p className="text-xs font-bold text-[#6B4A2B]">
                {t(market, 'challenges.celebration.missionsDone')}
              </p>
              <p className="font-display text-2xl font-extrabold text-[#243924] mt-1 tabular-nums">
                {activeCelebration.missionsCompletedCount}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] p-4">
              <p className="text-xs font-bold text-[#556352]">
                {t(market, 'challenges.celebration.badgeUnlocked')}
              </p>
              <p className="font-display text-base font-extrabold text-[#243924] mt-1.5 flex items-center justify-center gap-1.5">
                <Award className="w-4 h-4 text-[#D98A4E] shrink-0" />
                <span>
                  {unlockedBadge ? (unlockedBadge.localizedTitle?.[market]||t(market, unlockedBadge.titleKey)) : activeCelebration.badgeId}
                </span>
              </p>
            </div>
          </div>

          {shareToast && (
            <div className="max-w-md mx-auto rounded-2xl bg-[#E7EFE0] border border-[#4E6E35]/30 px-4 py-2.5 text-xs font-bold text-[#243924]">
              {t(market, 'challenges.celebration.copied')}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FBEAD6] border border-[#EED3B3] text-sm font-extrabold text-[#6F4119] hover:bg-[#F5DFC3]"
            >
              <Share2 className="w-4 h-4" />
              <span>{t(market, 'challenges.celebration.share')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onDismissCelebration();
                setSelectedTemplateId(null);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] text-sm font-extrabold text-[#243924] hover:bg-[#FAF5ED]"
            >
              <span>{t(market, 'challenges.celebration.backHub')}</span>
            </button>
          </div>

          {nextChallenge && (
            <div className="max-w-lg mx-auto rounded-3xl bg-[#E7EFE0] border border-[#DCE6D2] p-4 flex items-center justify-between gap-4 text-left">
              <div className="flex items-center gap-3 min-w-0">
                <ChallengeIllustration
                  id={nextChallenge.illustrationId}
                  accent={nextChallenge.accent}
                  className="w-12 h-12"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#4E6E35]">
                    {t(market, 'challenges.celebration.nextSuggestion')}
                  </p>
                  <p className="font-display text-sm font-extrabold text-[#243924] truncate">
                    {nextChallenge.title[market] || nextChallenge.title.br}
                  </p>
                  <p className="text-xs text-[#556352] tabular-nums">
                    {t(market, 'challenges.daysCount', { days: nextChallenge.durationDays })} · +
                    {formatXp(nextChallenge.xpReward, market)} XP
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onDismissCelebration();
                  onStartChallenge(nextChallenge.id);
                  setSelectedTemplateId(nextChallenge.id);
                }}
                className="px-4 py-2.5 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white text-xs font-extrabold whitespace-nowrap shrink-0"
              >
                {t(market, 'challenges.celebration.startNext')}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. CHALLENGE DETAIL VIEW (Active / Paused / Completed participation or Preview)
  if (selectedTemplateId && activeTemplate) {
    const part = activeParticipation;
    const snap = part?.snapshot;
    const durationDays = snap ? snap.durationDays : activeTemplate.durationDays;
    const title = snap
      ? snap.title[market] || snap.title.br
      : activeTemplate.title[market] || activeTemplate.title.br;
    const description = snap
      ? snap.description[market] || snap.description.br
      : activeTemplate.description[market] || activeTemplate.description.br;
    const daysSource = snap ? snap.days : activeTemplate.days;
    const currentDay = part ? part.currentDay : 1;
    const completedSet = new Set(part ? part.completedDays : []);
    const streakFromDates = part
      ? computeChallengeStreakFromDates(part.completedDayDates, residence.restDays)
      : 0;
    const daysGrid = Array.from({ length: durationDays }, (_, i) => i + 1);

    const eligibility = part
      ? checkChallengeDayEligibility(part, currentDay, todayLocal, residence, restModeToday)
      : null;

    const currentDayPlan = daysSource.find((d) => d.dayNumber === currentDay) || daysSource[0];
    const resolvedMissions = resolveDayMissions(
      currentDayPlan,
      residence,
      rooms,
      part?.swappedMissionsByDay[currentDay] || {}
    );
    const checkedMissionIds = new Set(part?.completedMissionIdsByDay[currentDay] || []);
    for (const m of resolvedMissions) if (m.equivalentTaskKey && tasks.some(tk => tk.titleKey === m.equivalentTaskKey && tk.scheduledDate === todayLocal && tk.completedDates.includes(todayLocal))) checkedMissionIds.add(m.originalId);
    const mandatoryDone =
      resolvedMissions.length > 0 &&
      resolvedMissions.filter((m) => m.mandatory).every((m) => checkedMissionIds.has(m.originalId));

    const todayRoutineTasks = tasks.filter((tk) => tk.scheduledDate === todayLocal);

    const milestoneTargets =
      durationDays >= 30
        ? [7, 15, 30]
        : durationDays >= 10
        ? [Math.max(3, Math.floor(durationDays / 2)), durationDays]
        : [Math.max(2, Math.ceil(durationDays / 2)), durationDays];

    const milestones = milestoneTargets.map((targetDays, idx) => ({
      days: targetDays,
      unlocked: completedSet.size >= targetDays,
      sub:
        completedSet.size >= targetDays
          ? t(market, 'challenges.achieved')
          : idx === milestoneTargets.length - 1
          ? t(market, 'challenges.completeMilestone')
          : t(market, 'challenges.nextMilestone'),
    }));

    return (
      <div className="space-y-4">
        <HeroBanner
          title={title}
          subtitle={description}
          backButton={
            <button
              type="button"
              onClick={() => setSelectedTemplateId(null)}
              aria-label={t(market, 'challenges.backAll', { count: templates.filter((x) => x.isActive).length })}
              className="w-9 h-9 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] flex items-center justify-center shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          }
          rightSlot={
            <div className="flex items-center gap-2">
              {part && part.status === 'active' && (
                <button
                  type="button"
                  onClick={() => onPauseChallenge(part.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] text-xs font-bold text-[#556352] hover:bg-[#FAF5ED]"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>{t(market, 'challenges.pauseBtn')}</span>
                </button>
              )}
              {part && part.status === 'paused' && (
                <button
                  type="button"
                  onClick={() => onResumeChallenge(part.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#4E6E35] text-white text-xs font-bold"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{t(market, 'challenges.resumeBtn')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedTemplateId(null)}
                className="px-3.5 py-2 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] text-xs font-bold text-[#243924]"
              >
                {t(market, 'challenges.backAll', {
                  count: templates.filter((tpl) => tpl.isActive).length,
                })}
              </button>
            </div>
          }
        />

        {/* Collective Demo Honest Notice */}
        {(snap ? snap.isDemoOnly : activeTemplate.isDemoOnly) && (
          <div className="rounded-2xl bg-[#FFFDF9] border border-[#EED3B3] px-4 py-3 flex items-center gap-2.5 text-xs font-bold text-[#6F4119]">
            <Info className="w-4 h-4 text-[#D98A4E] shrink-0" />
            <span>{t(market, 'challenges.collectiveNotice')}</span>
          </div>
        )}

        {/* Top Praise Card matching Image 8 */}
        <div className="rounded-3xl bg-[#E7EFE0] border border-[#DCE6D2] p-5 flex items-center gap-4">
          <ChallengeIllustration
            id={snap ? snap.illustrationId : activeTemplate.illustrationId}
            accent={snap ? snap.accent : activeTemplate.accent}
            className="w-14 h-14"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="font-display text-xl font-extrabold text-[#243924]">
                {t(market, 'challenges.30days.praise')}
              </h2>
              <AccentDashes className="w-4 h-4 shrink-0" />
            </div>
            <p className="text-sm text-[#4A5847] mt-0.5">
              {t(market, 'challenges.30days.praiseSub')}
            </p>
          </div>
        </div>

        {/* Streak Bar matching Image 8 */}
        <div className="rounded-3xl bg-[#FBEAD6] border border-[#EED6BA] px-5 py-3.5 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <Flame className="w-7 h-7 text-[#D98A4E] shrink-0" />
            <div>
              <p className="font-display text-lg font-extrabold text-[#243924] tabular-nums">
                {t(market, 'challenges.streakLabel', { days: streakFromDates })}
              </p>
              <p className="text-xs text-[#6B5A48]">{t(market, 'challenges.currentStreak')}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E7EFE0] text-xs font-extrabold text-[#243924] tabular-nums">
            <TrendingUp className="w-3.5 h-3.5 text-[#4E6E35]" />
            {t(market, 'challenges.goalLabel', { days: durationDays })}
          </span>
        </div>

        {/* Rest Day / Paused / Daily Limit Protection Banners */}
        {part && eligibility?.reason === 'rest_day' && (
          <div className="rounded-2xl bg-[#FBEAD6] border border-[#EED3B3] p-4 flex items-center gap-3 text-xs font-bold text-[#6F4119]">
            <Coffee className="w-5 h-5 text-[#D98A4E] shrink-0" />
            <span>{t(market, 'challenges.restDayNotice')}</span>
          </div>
        )}
        {part && eligibility?.reason === 'paused' && (
          <div className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] p-4 flex items-center justify-between gap-3 text-xs font-bold text-[#556352]">
            <span>{t(market, 'challenges.pausedNotice')}</span>
            <button
              type="button"
              onClick={() => onResumeChallenge(part.id)}
              className="px-3.5 py-1.5 rounded-full bg-[#4E6E35] text-white text-xs font-extrabold shrink-0"
            >
              {t(market, 'challenges.resumeBtn')}
            </button>
          </div>
        )}
        {part && eligibility?.reason === 'daily_limit_reached' && (
          <div className="rounded-2xl bg-[#E7EFE0] border border-[#C8D9B8] p-4 flex items-center gap-3 text-xs font-bold text-[#243924]">
            <Check className="w-5 h-5 text-[#4E6E35] shrink-0" />
            <div>
              <p>{t(market, 'challenges.alreadyToday')}</p>
              <p className="text-[11px] font-semibold text-[#556352] mt-0.5">
                {t(market, 'challenges.futureLocked')}
              </p>
            </div>
          </div>
        )}

        {/* Daily Missions Checklist for currentDay */}
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h3 className="font-display text-base font-extrabold text-[#243924]">
                {t(market, 'challenges.todayMissionsTitle', { day: currentDay })}
              </h3>
              {currentDayPlan && (
                <p className="text-xs font-semibold text-[#556352]">
                  {currentDayPlan.focusTitle[market] || currentDayPlan.focusTitle.br}
                </p>
              )}
            </div>
            <span className="px-3 py-1 rounded-full bg-[#FBEAD6] text-[#7D4418] text-xs font-extrabold tabular-nums">
              {t(market, 'challenges.xpPerMission', { xp: missionXp })}
            </span>
          </div>

          <div className="divide-y divide-[#EFE7DA]">
            {resolvedMissions.map((mission) => {
              const isChecked = checkedMissionIds.has(mission.originalId);
              const syncedRoutine =
                !!mission.equivalentTaskKey &&
                todayRoutineTasks.some((tk) => tk.titleKey === mission.equivalentTaskKey);
              const canInteract = !!part && eligibility?.allowed;

              return (
                <div
                  key={mission.activeId}
                  className="py-3 flex items-start justify-between gap-3"
                >
                  <button
                    type="button"
                    disabled={!canInteract}
                    onClick={() => part && onToggleMission(part.id, mission.originalId)}
                    className={`flex items-start gap-3 text-left flex-1 min-w-0 ${
                      !canInteract ? 'opacity-65 cursor-default' : ''
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                        isChecked
                          ? 'bg-[#5D803E] border-[#5D803E] text-white'
                          : 'bg-[#FAF5ED] border-[#C9D2C0] text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <div className="min-w-0 space-y-1">
                      <p
                        className={`text-sm font-bold leading-snug ${
                          isChecked ? 'text-[#556352] line-through' : 'text-[#243924]'
                        }`}
                      >
                        {mission.title[market] || mission.title.br}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#6B7666] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#4E6E35]" />
                          {mission.estimatedMinutes} min
                        </span>
                        <span className="text-[#4E6E35]">
                          · {t(market, mission.mandatory ? 'challenges.missionMandatory' : 'challenges.missionOptional')}
                        </span>
                        {mission.autoAdapted && (
                          <span className="text-[#B55F27]">
                            · {t(market, 'challenges.missionAutoAdapted')}
                          </span>
                        )}
                        {mission.isSwapped && (
                          <span className="text-[#4E6E35]">
                            · {t(market, 'challenges.missionSwapped')}
                          </span>
                        )}
                        {syncedRoutine && (
                          <span className="text-[#4E6E35]">
                            · {t(market, 'challenges.missionSyncedRoutine')}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  {canInteract && !isChecked && mission.alternatives.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        part &&
                        setSwapTarget({
                          participationId: part.id,
                          dayNumber: currentDay,
                          mission,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FAF5ED] border border-[#E8DFD1] text-[11px] font-bold text-[#4A5847] hover:bg-[#E7EFE0] shrink-0"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{t(market, 'challenges.swapMission')}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {!part ? (
            <button
              type="button"
              onClick={() => onStartChallenge(activeTemplate.id)}
              className="w-full py-3.5 px-6 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white font-display text-base font-extrabold flex items-center justify-center gap-2 shadow-sm min-h-[48px]"
            >
              <span>{t(market, 'challenges.startBtn')}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : part.status === 'completed' ? (
            <button
              type="button"
              onClick={() => {
                const rec = completionByParticipation[part.id];
                if (rec) onShowCelebration(rec);
              }}
              className="w-full py-3.5 px-6 rounded-full bg-[#E7EFE0] hover:bg-[#DCE8CE] text-[#243924] font-display text-base font-extrabold flex items-center justify-center gap-2 min-h-[48px]"
            >
              <Trophy className="w-5 h-5 text-[#D98A4E]" />
              <span>{t(market, 'challenges.viewCelebration')}</span>
            </button>
          ) : (
            <div className="space-y-2 pt-1">
              {eligibility?.allowed && !mandatoryDone && (
                <p className="text-xs font-semibold text-[#6B5A48] text-center">
                  {t(market, 'challenges.mandatoryHint', { day: currentDay })}
                </p>
              )}
              <button
                type="button"
                disabled={!eligibility?.allowed || !mandatoryDone}
                onClick={() => onCompleteDay(part.id)}
                className={`w-full py-3.5 px-6 rounded-full font-display text-base font-extrabold flex items-center justify-center gap-2 shadow-sm transition-colors min-h-[48px] ${
                  !eligibility?.allowed || !mandatoryDone
                    ? 'bg-[#DCE8CE] text-[#556352] cursor-not-allowed opacity-80'
                    : 'bg-[#4E6E35] hover:bg-[#3F5B29] text-white'
                }`}
              >
                <span>
                  {eligibility?.reason === 'daily_limit_reached'
                    ? t(market, 'challenges.alreadyToday')
                    : t(market, 'challenges.completeDayBtn', { day: currentDay })}
                </span>
                {eligibility?.allowed && mandatoryDone && <ArrowRight className="w-5 h-5" />}
              </button>
            </div>
          )}
        </div>

        {/* Day Grid Card matching Image 8 */}
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#4E6E35]" />
              <h3 className="font-display text-base font-extrabold text-[#243924]">
                {t(market, 'challenges.progressTitle')}
              </h3>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#E7EFE0] text-xs font-extrabold text-[#243924] tabular-nums">
              {t(market, 'home.dayOf', {
                day: completedSet.size,
                total: durationDays,
              })}
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {daysGrid.map((d) => {
              const isDone = completedSet.has(d);
              const isCurrent = !!part && part.status === 'active' && d === currentDay && !isDone;
              const isFutureLocked = d > currentDay || (!isDone && eligibility?.reason === 'daily_limit_reached' && d === currentDay);
              const doneDate = part?.completedDayDates[d];

              return (
                <div
                  key={d}
                  title={doneDate ? `${d}: ${doneDate}` : undefined}
                  className={`rounded-2xl py-2 px-1 flex flex-col items-center justify-center border transition-colors ${
                    isCurrent && !isFutureLocked
                      ? 'bg-[#4E6E35] border-[#4E6E35] text-white shadow-xs'
                      : isDone
                      ? 'bg-[#E7EFE0] border-[#C8D9B8] text-[#243924]'
                      : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#6B7666]'
                  }`}
                >
                  <span className="text-xs font-extrabold tabular-nums">{d}</span>
                  <span className="mt-1">
                    {isDone ? (
                      <span className="w-4 h-4 rounded-full bg-[#5D803E] text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    ) : isCurrent && !isFutureLocked ? (
                      <span className="w-4 h-4 rounded-full border-2 border-white inline-block" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#9B9488]" />
                    )}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] font-semibold text-[#6B7666] text-center">
            {t(market, 'challenges.futureLocked')}
          </p>
        </div>

        {/* Milestones Card matching Image 8 */}
        <div className="rounded-3xl bg-[#FBEAD6] border border-[#EED6BA] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#D98A4E]" />
            <h3 className="font-display text-base font-extrabold text-[#243924]">
              {t(market, 'challenges.milestonesTitle')}
            </h3>
          </div>

          <div
            className={`grid gap-3 items-center text-center ${
              milestones.length === 3 ? 'grid-cols-3' : 'grid-cols-2 max-w-sm mx-auto'
            }`}
          >
            {milestones.map((m) => (
              <div key={m.days} className="flex flex-col items-center">
                <div
                  className={`relative w-20 h-20 rounded-full flex flex-col items-center justify-center border-4 shadow-xs ${
                    m.unlocked
                      ? 'bg-[#DCE8CE] border-[#9BB980] text-[#243924]'
                      : 'bg-[#F5E0C7] border-[#E0BE96] text-[#6B5A48]'
                  }`}
                >
                  <span className="absolute -top-2 w-6 h-6 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] flex items-center justify-center">
                    {m.unlocked ? (
                      <Check className="w-3.5 h-3.5 text-[#4E6E35] stroke-[3]" />
                    ) : (
                      <Lock className="w-3 h-3 text-[#9B7A56]" />
                    )}
                  </span>
                  <span className="font-display text-xl font-extrabold leading-none tabular-nums">
                    {m.days}
                  </span>
                  <span className="text-[11px] font-bold">{t(market, 'challenges.daysWord')}</span>
                </div>
                <span
                  className={`mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    m.unlocked ? 'bg-[#DCE8CE] text-[#243924]' : 'text-[#5E4D3C]'
                  }`}
                >
                  {m.sub}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Mission Swap Modal */}
        {swapTarget && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-extrabold text-[#243924]">
                  {t(market, 'challenges.swapTitle')}
                </h3>
                <button
                  type="button"
                  onClick={() => setSwapTarget(null)}
                  aria-label={t(market, 'challenges.swapCancel')}
                  className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2.5">
                {swapTarget.mission.alternatives.map((alt) => (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => {
                      onSwapMission(
                        swapTarget.participationId,
                        swapTarget.dayNumber,
                        swapTarget.mission.originalId,
                        alt.id
                      );
                      setSwapTarget(null);
                    }}
                    className="w-full rounded-2xl bg-[#FAF5ED] hover:bg-[#E7EFE0] border border-[#E8DFD1] p-3.5 text-left transition-colors"
                  >
                    <p className="text-sm font-bold text-[#243924]">
                      {alt.title[market] || alt.title.br}
                    </p>
                    <p className="text-xs text-[#556352] mt-1 tabular-nums">
                      ~{alt.estimatedMinutes} min
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3. CHALLENGE HUB (Central de Desafios)
  const visibleTemplates = templates.filter((tpl) => {
    const part = participationByTemplate[tpl.id];
    if (filter === 'mine') {
      return !!part && part.status !== 'completed';
    }
    if (filter === 'available') {
      return tpl.isActive && !part;
    }
    if (filter === 'completed') {
      return !!part && part.status === 'completed';
    }
    // 'all': show active templates + any user participation (even if template was deactivated later)
    return tpl.isActive || !!part;
  });

  const tabs: Array<{ id: ChallengeCategoryFilter; label: string; count: number }> = [
    {
      id: 'all',
      label: t(market, 'challenges.tab.all'),
      count: templates.filter((tpl) => tpl.isActive || !!participationByTemplate[tpl.id]).length,
    },
    {
      id: 'mine',
      label: t(market, 'challenges.tab.mine'),
      count: participations.filter((p) => p.status !== 'completed').length,
    },
    {
      id: 'available',
      label: t(market, 'challenges.tab.available'),
      count: templates.filter((tpl) => tpl.isActive && !participationByTemplate[tpl.id]).length,
    },
    {
      id: 'completed',
      label: t(market, 'challenges.tab.completed'),
      count: participations.filter((p) => p.status === 'completed').length,
    },
  ];

  return (
    <div className="space-y-4">
      <HeroBanner
        title={t(market, 'challenges.hubTitle')}
        subtitle={t(market, 'challenges.subtitle')}
      />

      {/* 4-Category Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-[#FFFDF9] border border-[#E8DFD1] rounded-full p-1">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setFilter(tb.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
              filter === tb.id
                ? 'bg-[#4E6E35] text-white'
                : 'text-[#556352] hover:text-[#243924]'
            }`}
          >
            {tb.label} ({tb.count})
          </button>
        ))}
      </div>

      {visibleTemplates.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-8 text-center space-y-3">
          <Trophy className="w-10 h-10 text-[#D98A4E] mx-auto" />
          <p className="text-sm font-bold text-[#243924]">
            {filter === 'mine'
              ? t(market, 'challenges.emptyMine')
              : filter === 'available'
              ? t(market, 'challenges.emptyAvailable')
              : t(market, 'challenges.emptyCompleted')}
          </p>
          {filter !== 'available' && (
            <button
              type="button"
              onClick={() => setFilter('available')}
              className="px-4 py-2 rounded-full bg-[#4E6E35] text-white text-xs font-extrabold"
            >
              {t(market, 'challenges.tab.available')}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {visibleTemplates.map((tpl) => {
            const part = participationByTemplate[tpl.id];
            const snap = part?.snapshot;
            const title = snap ? snap.title[market] || snap.title.br : tpl.title[market] || tpl.title.br;
            const desc = snap
              ? snap.description[market] || snap.description.br
              : tpl.description[market] || tpl.description.br;
            const duration = snap ? snap.durationDays : tpl.durationDays;
            const completedCount = part ? part.completedDays.length : 0;
            const pct = Math.min(100, Math.round((completedCount / duration) * 100));
            const bg = (snap ? snap.accent : tpl.accent) === 'sage' ? 'bg-[#E7EFE0]' : 'bg-[#FBEAD6]';
            const badge = badgeById[challengeBadgeId(tpl.id,snap ? snap.badgeId : tpl.badgeId)];
            const badgeName = badge ? (badge.localizedTitle?.[market]||t(market, badge.titleKey)) : tpl.badgeId;

            return (
              <div
                key={tpl.id}
                className={`rounded-3xl ${bg} border border-[#E8DFD1] p-5 flex flex-col justify-between gap-4 shadow-xs`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <ChallengeIllustration
                        id={snap ? snap.illustrationId : tpl.illustrationId}
                        accent={snap ? snap.accent : tpl.accent}
                        className="w-13 h-13"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h2 className="font-display text-base font-extrabold text-[#243924] leading-snug">
                            {title}
                          </h2>
                          {tpl.isDemoOnly && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FFFDF9] border border-[#EED3B3] text-[10px] font-extrabold text-[#8A501E]">
                              {t(market, 'challenges.collectiveTag')}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-bold text-[#556352] mt-1 tabular-nums">
                          {t(market, 'challenges.daysCount', { days: duration })} ·{' '}
                          {t(market, `challenges.difficulty.${snap ? snap.difficulty : tpl.difficulty}`)} ·{' '}
                          {t(market, 'challenges.minPerDay', {
                            min: snap ? snap.estimatedDailyMinutes : tpl.estimatedDailyMinutes,
                          })}
                        </p>
                      </div>
                    </div>
                    <span className="font-display text-sm font-extrabold text-[#243924] tabular-nums shrink-0">
                      {pct}%
                    </span>
                  </div>

                  <p className="text-xs text-[#4A5847] leading-relaxed">{desc}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#4A5847]">
                    <span className="inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-[#D98A4E]" />
                      <span>{t(market, 'challenges.badgeLabel', { badge: badgeName })}</span>
                    </span>
                    <span className="text-[#4E6E35] font-extrabold tabular-nums">
                      +{formatXp(snap ? snap.xpReward : tpl.xpReward, market)} XP
                    </span>
                  </div>

                  <div className="h-2.5 rounded-full bg-black/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#5D803E] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#556352] tabular-nums">
                      {t(market, 'challenges.progressDays', {
                        done: completedCount,
                        total: duration,
                      })}
                    </span>
                    {part && (
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          part.status === 'completed'
                            ? 'bg-[#DCE8CE] text-[#243924]'
                            : part.status === 'paused'
                            ? 'bg-[#FFFDF9] text-[#6B5A48]'
                            : 'bg-[#FFFDF9]/80 text-[#4E6E35]'
                        }`}
                      >
                        {t(
                          market,
                          part.status === 'completed'
                            ? 'challenges.completedBadge'
                            : part.status === 'paused'
                            ? 'challenges.pausedBadge'
                            : 'challenges.activeBadge'
                        )}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {!part && (
                      <>
                        <button
                          type="button"
                          onClick={() => setSelectedTemplateId(tpl.id)}
                          className="px-3 py-1.5 rounded-full bg-[#FFFDF9] text-xs font-bold text-[#243924] border border-[#E8DFD1]"
                        >
                          {t(market, 'challenges.viewDetailsBtn')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onStartChallenge(tpl.id);
                            setSelectedTemplateId(tpl.id);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white text-xs font-extrabold"
                        >
                          {t(market, 'challenges.startBtn')}
                        </button>
                      </>
                    )}

                    {part && part.status === 'active' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onPauseChallenge(part.id)}
                          className="px-3 py-1.5 rounded-full bg-[#FFFDF9] text-xs font-bold text-[#556352] border border-[#E8DFD1]"
                        >
                          {t(market, 'challenges.pauseBtn')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedTemplateId(tpl.id)}
                          className="px-3.5 py-1.5 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white text-xs font-extrabold"
                        >
                          {t(market, 'challenges.continueBtn')}
                        </button>
                      </>
                    )}

                    {part && part.status === 'paused' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setSelectedTemplateId(tpl.id)}
                          className="px-3 py-1.5 rounded-full bg-[#FFFDF9] text-xs font-bold text-[#243924] border border-[#E8DFD1]"
                        >
                          {t(market, 'challenges.viewDetailsBtn')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onResumeChallenge(part.id);
                            setSelectedTemplateId(tpl.id);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white text-xs font-extrabold"
                        >
                          {t(market, 'challenges.resumeBtn')}
                        </button>
                      </>
                    )}

                    {part && part.status === 'completed' && (
                      <button
                        type="button"
                        onClick={() => {
                          const rec = completionByParticipation[part.id];
                          if (rec) {
                            onShowCelebration(rec);
                          } else {
                            setSelectedTemplateId(tpl.id);
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white text-xs font-extrabold"
                      >
                        {t(market, 'challenges.viewCelebration')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
