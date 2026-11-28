import React from 'react';
import {
  Award,
  Check,
  ChevronRight,
  Clock,
  Coins,
  Flame,
  Globe,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  CHALLENGE_MISSION_XP,
  getTodayChallengeMissionsForRoutine,
} from '../core/challenges';
import {DEFAULT_MARKET_PRICING, formatXp, t} from '../core/i18n';
import {getTaskXpAmount, xpForNextLevel} from '../core/gamification';
import {calculateEstimatedRemainingMinutes, isTaskCompletedOnDate} from '../core/routineEngine';
import type {
  AppState,
  Challenge,
  CleaningTask,
  DayOfWeek,
  MarketSlug,
  ScreenId,
  UserChallengeParticipation,
  UserProfile,
} from '../core/types';
import {AccentDashes, CasaLeveMark, CountryFlag, TaskLineArtIcon} from './CasaLeveLogo';
import {HeroBanner} from './HeroBanner';

interface HomeScreenProps {
  market: MarketSlug;
  todayStr: string;
  user: UserProfile;
  tasks: CleaningTask[];
  challenges: Challenge[];
  participations: UserChallengeParticipation[];
  appStateForChallengeSync: AppState;
  rankingPosition: number;
  restDays: DayOfWeek[];
  isTodayRestDay: boolean;
  onToggleTask: (taskId: string) => void;
  onToggleChallengeMission: (participationId: string, missionOriginalId: string) => void;
  onNavigate: (screen: ScreenId) => void;
  onChangeMarket: (market: MarketSlug) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  market,
  todayStr,
  user,
  tasks,
  challenges,
  participations,
  appStateForChallengeSync,
  rankingPosition,
  isTodayRestDay,
  onToggleTask,
  onToggleChallengeMission,
  onNavigate,
  onChangeMarket,
}) => {
  const hour = new Date().getHours();
  const greetingKey =
    hour < 12
      ? 'home.greeting.morning'
      : hour < 18
      ? 'home.greeting.afternoon'
      : 'home.greeting.evening';

  const todaysTasks = tasks.filter((tk) => tk.scheduledDate === todayStr);
  const completedCount = todaysTasks.filter((tk) => isTaskCompletedOnDate(tk, todayStr)).length;
  const totalCount = todaysTasks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100;
  const remainingMinutes = calculateEstimatedRemainingMinutes(tasks, todayStr);

  const settings = appStateForChallengeSync.gamificationSettings;
  const xpProgress = xpForNextLevel(user.xp, settings);
  const levelTitle = xpProgress.customTitle || t(market, xpProgress.titleKey);
  const missionXp = settings?.xp.challengeMissionComplete ?? CHALLENGE_MISSION_XP;

  const activeParticipation =
    participations.find((p) => p.templateId === 'ch-30-days' && p.status !== 'completed') ||
    participations.find((p) => p.status === 'active') ||
    participations[0];

  const featuredChallenge = challenges.find((c) => c.id === 'ch-30-days') || challenges[0];
  const chDuration = activeParticipation
    ? activeParticipation.snapshot.durationDays
    : featuredChallenge?.durationDays || 30;
  const chDone = activeParticipation ? activeParticipation.completedDays.length : 0;
  const chPct = Math.round((chDone / chDuration) * 100);
  const chTitle = activeParticipation
    ? activeParticipation.snapshot.title[market] || activeParticipation.snapshot.title.br
    : t(market, 'home.challenge30');

  const todayChallengeSummary = getTodayChallengeMissionsForRoutine(
    appStateForChallengeSync,
    todayStr
  );

  const motivationIdx = ((completedCount + user.streakDays) % 3) + 1;

  return (
    <div className="space-y-4">
      <HeroBanner
        title={t(market, greetingKey, { name: user.name })}
        subtitle={t(market, `home.motivation.${motivationIdx}`)}
      />

      {isTodayRestDay && (
        <div className="rounded-2xl bg-[#FBEAD6] border border-[#EED3B3] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-bold text-[#6F4119]">
            <Sparkles className="w-4 h-4 text-[#D98A4E] shrink-0" />
            <span>{t(market, 'home.restDayBanner')}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="text-xs font-extrabold text-[#4E6E35] whitespace-nowrap"
          >
            {t(market, 'nav.routine')} →
          </button>
        </div>
      )}

      {/* Desktop 2-col / Mobile stacked main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* Hero Progress Card matching Image 10 */}
          <div className="rounded-3xl bg-[#E7EFE0] border border-[#DCE6D2] p-5 shadow-xs">
            <div className="flex items-start gap-3.5">
              <CasaLeveMark className="w-11 h-11 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-extrabold text-[#243924] leading-snug">
                    {t(market, 'home.heroTitle')}
                  </h2>
                  <AccentDashes className="w-5 h-5 shrink-0" />
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex-1 h-3 rounded-full bg-[#D1DEC4] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#5D803E] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="font-display text-lg font-extrabold text-[#243924] tabular-nums">
                    {progressPct}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* XP Evolution Bar Card */}
          <div
            data-testid="home-xp-bar"
            className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-4 shadow-xs space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="text-left font-display text-sm sm:text-base font-extrabold text-[#243924] hover:text-[#4E6E35] transition-colors"
              >
                {t(market, 'xp.bar.header', {
                  level: xpProgress.level,
                  title: levelTitle,
                })}
              </button>
              <span className="text-xs font-extrabold text-[#4E6E35] tabular-nums whitespace-nowrap">
                {formatXp(xpProgress.totalXp, market)} / {formatXp(xpProgress.nextLevelXp, market)} XP
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#EFE7DA] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#5D803E] transition-all duration-300"
                style={{ width: `${xpProgress.pct}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#556352] flex-wrap">
              <span>
                {t(market, 'xp.bar.remaining', {
                  xp: formatXp(xpProgress.remaining, market),
                })}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="inline-flex items-center gap-1 font-extrabold text-[#9B5422] hover:underline tabular-nums"
              >
                <Coins className="w-3.5 h-3.5 text-[#D98A4E]" />
                <span>{user.coins} CasaCoins</span>
              </button>
            </div>
          </div>

          {/* 2-Column Streak & XP/Level/Medals KPIs */}
          <div className="grid grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="rounded-3xl bg-[#FAF0E2] border border-[#EEDFCC] p-4 text-left hover:bg-[#F7EAD8] transition-colors shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#FBEAD6] flex items-center justify-center shrink-0">
                  <Flame className="w-5 h-5 text-[#D98A4E]" />
                </div>
                <span className="text-xs font-bold text-[#556352]">
                  {t(market, 'home.streakTitle')}
                </span>
              </div>
              <p className="font-display text-2xl font-extrabold text-[#243924] mt-2 tabular-nums">
                {t(market, 'home.streakDays', { days: user.streakDays })}
              </p>
              <p className="text-xs font-semibold text-[#6B7666]">
                {t(market, 'profile.bestStreak')}: {t(market, 'profile.daysUnit', { days: user.bestStreakDays })}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-4 text-left hover:bg-[#FAF5ED] transition-colors shadow-xs flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Award className="w-5 h-5 text-[#D98A4E] shrink-0" />
                  <span className="font-display text-lg sm:text-xl font-extrabold text-[#243924] tabular-nums whitespace-nowrap">
                    {formatXp(user.xp, market)} XP
                  </span>
                </div>
                <p className="text-xs font-bold text-[#4E6E35] mt-1.5 truncate">
                  {t(market, 'common.levelLabel', { level: xpProgress.level })} · {levelTitle}
                </p>
                <p className="text-xs text-[#6B7666] mt-0.5 leading-snug">
                  {t(market, 'home.medalsWon', { count: user.unlockedBadgeIds.length })}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8A9284] shrink-0" />
            </button>
          </div>

          {/* Today's Tasks Card matching Image 10 */}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#243924]">
                  {t(market, 'home.todayTasks')}
                </h2>
                <p className="text-xs text-[#6B7666] flex items-center gap-1.5 mt-0.5 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#4E6E35]" />
                  <span>{t(market, 'home.remainingTime', { min: remainingMinutes })}</span>
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#E7EFE0] text-[#243924] text-xs font-bold tabular-nums whitespace-nowrap shrink-0">
                {t(market, 'home.completedCount', {
                  done: completedCount,
                  total: totalCount,
                })}
              </span>
            </div>

            {todaysTasks.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF5ED] p-4 text-center space-y-2">
                <p className="text-sm font-bold text-[#243924]">
                  {t(market, 'routine.noTasksDay')}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('routine')}
                  className="text-xs font-bold text-[#4E6E35] underline"
                >
                  {t(market, 'routine.newTask')}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#EFE7DA]">
                {todaysTasks.map((task) => {
                  const done = isTaskCompletedOnDate(task, todayStr);
                  const title = task.titleKey
                    ? t(market, task.titleKey)
                    : task.customTitle || 'Tarefa';
                  const taskXp = getTaskXpAmount(
                    task,
                    appStateForChallengeSync.xpConfig,
                    settings
                  );
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="w-full py-3 flex items-center justify-between gap-3 text-left group min-h-[52px]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                            done
                              ? 'bg-[#5D803E] border-[#5D803E] text-white'
                              : 'bg-[#FAF5ED] border-[#C9D2C0] text-transparent group-hover:border-[#4E6E35]'
                          }`}
                        >
                          <Check className="w-4 h-4 stroke-[2.8]" />
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-bold transition-colors truncate ${
                              done ? 'text-[#556352] line-through' : 'text-[#243924]'
                            }`}
                          >
                            {title}
                          </p>
                          <p className="text-[11px] text-[#8A9284] tabular-nums">
                            {task.estimatedMinutes} min · +{taskXp} XP
                            {task.frequency === 'deep' ? ` · ${t(market, 'xp.deepCleanTag')}` : ''}
                          </p>
                        </div>
                      </div>
                      <TaskLineArtIcon type={task.iconType} className="w-6 h-6 text-[#6D815C] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}

            {totalCount > 0 && completedCount === totalCount && (
              <div className="mt-3 rounded-2xl bg-[#E7EFE0] px-4 py-2.5 text-xs font-bold text-[#243924] flex items-center justify-between">
                <span>{t(market, 'home.allDone')}</span>
                <span className="text-[#4E6E35]">
                  +{settings?.xp.dailyRoutineComplete ?? 100} XP · +{settings?.coins.dailyRoutine ?? 5} CasaCoins
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Challenge + Ranking + Quick Access + 5 Countries */}
        <div className="lg:col-span-5 space-y-4">
          <button
            type="button"
            onClick={() => onNavigate('challenges')}
            className="w-full text-left rounded-3xl bg-[#FBEAD6] border border-[#EED6BA] p-5 shadow-xs hover:bg-[#F8E2C8] transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-[#FFFDF9] border border-[#E8C8A5] flex items-center justify-center font-display text-xs font-extrabold text-[#B55F27]">
                    {chDuration}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#243924] leading-tight">
                      {chTitle}
                    </h3>
                    <p className="text-xs text-[#6B5A48]">
                      {activeParticipation
                        ? t(market, 'home.challenge30Sub')
                        : t(market, 'challenges.homeNoActive')}
                    </p>
                  </div>
                </div>
                <p className="text-xs font-extrabold text-[#243924] pt-2 tabular-nums">
                  {t(market, 'home.percentDone', { pct: chPct })}
                </p>
              </div>
              <img
                src="/src/assets/images/towels_basket_1795822593093.jpg"
                alt={chTitle}
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-[#EED6BA]"
              />
            </div>

            <div className="mt-3 h-2.5 rounded-full bg-[#EBD3B7] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#5D803E] transition-all"
                style={{ width: `${chPct}%` }}
              />
            </div>
            <p className="text-xs font-semibold text-[#5E4D3C] mt-2 tabular-nums flex items-center justify-between">
              <span>
                {t(market, 'home.dayOf', {
                  day: chDone,
                  total: chDuration,
                })}
              </span>
              {!activeParticipation && (
                <span className="font-extrabold text-[#4E6E35]">
                  {t(market, 'challenges.homeChooseChallenge')} →
                </span>
              )}
            </p>
          </button>

          {/* Integrated Challenge Missions Today */}
          {todayChallengeSummary.items.length > 0 && (
            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-4 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#D98A4E]" />
                  <span>{t(market, 'challenges.routineSectionTitle')}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('challenges')}
                  className="text-[11px] font-extrabold text-[#4E6E35] hover:underline"
                >
                  {t(market, 'nav.challenges')} →
                </button>
              </div>
              <div className="divide-y divide-[#EFE7DA]">
                {todayChallengeSummary.items.slice(0, 3).map((item) => {
                  const disabled = !!item.blockedReason;
                  return (
                    <button
                      key={`${item.participationId}-${item.mission.activeId}`}
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        onToggleChallengeMission(item.participationId, item.mission.originalId)
                      }
                      className={`w-full py-2.5 flex items-center justify-between gap-2.5 text-left ${
                        disabled ? 'opacity-60 cursor-default' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                            item.completed
                              ? 'bg-[#5D803E] border-[#5D803E] text-white'
                              : 'bg-[#FAF5ED] border-[#C9D2C0] text-transparent'
                          }`}
                        >
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-xs font-bold truncate ${
                              item.completed ? 'line-through text-[#6B7666]' : 'text-[#243924]'
                            }`}
                          >
                            {item.mission.title[market] || item.mission.title.br}
                          </p>
                          <p className="text-[10px] text-[#6B7666] truncate">
                            {item.challengeTitle[market] || item.challengeTitle.br}
                            {item.reusedFromRoutine ? ` · ${t(market, 'challenges.routineReused')}` : ''}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ranking Position Card */}
          <button
            type="button"
            onClick={() => onNavigate('ranking')}
            className="w-full rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-4 flex items-center justify-between gap-3 hover:bg-[#FAF5ED] transition-colors shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#E7EFE0] flex items-center justify-center">
                <Trophy className="w-5 h-5 text-[#4E6E35]" />
              </div>
              <div className="text-left">
                <p className="text-sm font-extrabold text-[#243924]">
                  {rankingPosition === 0 ? t(market,'ranking.privateNotice') : t(market, 'home.rankingPosition', {
                    pos: rankingPosition,
                    league: t(market, `league.${user.league}`),
                  })}
                </p>
                <p className="text-xs text-[#6B7666] tabular-nums">
                  {t(market, 'ranking.practiceTitle')} · {t(market, 'ranking.weeklyXpLabel', { xp: formatXp(user.weeklyXp, market) })}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#8A9284]" />
          </button>

          {/* Mobile Quick Shortcuts */}
          <div className="grid grid-cols-2 gap-2.5 lg:hidden">
            <button
              type="button"
              onClick={() => onNavigate('rooms')}
              className="rounded-2xl bg-[#FFFDF9] border border-[#E8DFD1] p-3 text-left text-xs font-bold text-[#243924]"
            >
              {t(market, 'nav.rooms')} →
            </button>
            <button
              type="button"
              onClick={() => onNavigate('family')}
              className="rounded-2xl bg-[#FFFDF9] border border-[#E8DFD1] p-3 text-left text-xs font-bold text-[#243924]"
            >
              {t(market, 'nav.family')} →
            </button>
            <button
              type="button"
              onClick={() => onNavigate('shopping')}
              className="rounded-2xl bg-[#FFFDF9] border border-[#E8DFD1] p-3 text-left text-xs font-bold text-[#243924]"
            >
              {t(market, 'nav.shopping')} →
            </button>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="rounded-2xl bg-[#FFFDF9] border border-[#E8DFD1] p-3 text-left text-xs font-bold text-[#243924]"
            >
              {t(market, 'nav.library')} →
            </button>
          </div>

          {/* Available in 5 Countries Card */}
          <div className="rounded-3xl bg-[#E7EFE0] border border-[#DCE6D2] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Globe className="w-5 h-5 text-[#4E6E35]" />
                <div>
                  <p className="text-sm font-extrabold text-[#243924]">
                    {t(market, 'home.availableCountries')}
                  </p>
                  <p className="text-xs text-[#556352]">{t(market, 'home.chooseLang')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('plans')}
                aria-label={t(market, 'nav.plans')}
                className="w-8 h-8 rounded-full bg-[#FFFDF9] flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4 text-[#4E6E35]" />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {(Object.keys(DEFAULT_MARKET_PRICING) as MarketSlug[]).map((slug) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => onChangeMarket(slug)}
                  className={`flex items-center justify-center gap-1 py-2 rounded-xl border text-xs font-bold min-h-[38px] ${
                    market === slug
                      ? 'bg-[#FFFDF9] border-[#4E6E35] text-[#243924] shadow-xs'
                      : 'bg-[#F5F8F1] border-[#DCE6D2] text-[#556352]'
                  }`}
                >
                  <CountryFlag market={slug} className="w-4 h-3 rounded-[2px]" />
                  <span>{slug.toUpperCase()}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
