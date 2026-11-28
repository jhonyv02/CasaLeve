import {AchievementBadge} from './AchievementBadge';
import type {AchievementProgress} from '../core/achievements';
import React, {useMemo, useState} from 'react';
import {
  Award,
  BarChart3,
  Calendar,
  ChevronRight,
  Coins,
  Crown,
  Flame,
  History,
  Home,
  Info,
  RotateCcw,
  Settings,
  Sparkles,
  Target,
  TrendingUp,
  Volume2,
  X,
} from 'lucide-react';
import {playCasaLeveSound, type CasaLeveSoundType} from '../core/soundEffects';
import {getEvolutionSummary, xpForNextLevel} from '../core/gamification';
import {availableTimezones, formatDateForLocale, formatXp, DEFAULT_MARKET_PRICING, t} from '../core/i18n';
import {getDayOfWeekFromDate, isTaskCompletedOnDate} from '../core/routineEngine';
import type {
  Badge,
  CleaningTask,
  CoinTransaction,
  DayOfWeek,
  GamificationSettings,
  MarketSlug,
  StreakHistoryState,
  UserChallengeParticipation,
  UserLevelState,
  UserProfile,
  UserWalletState,
  XpTransaction,
} from '../core/types';
import {AccentDashes, CasaLeveMark} from './CasaLeveLogo';
import {HeroBanner} from './HeroBanner';

interface ProfileScreenProps {
  market: MarketSlug;
  todayStr: string;
  user: UserProfile;
  badges: Badge[];
  achievementProgress: Record<string,AchievementProgress>;
  tasks: CleaningTask[];
  restDays: DayOfWeek[];
  participations: UserChallengeParticipation[];
  xpHistory: XpTransaction[];
  userLevel: UserLevelState;
  streakHistory: StreakHistoryState;
  wallet: UserWalletState;
  coinTransactions: CoinTransaction[];
  gamificationSettings: GamificationSettings;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onRedoOnboarding: () => void;
  onResetFreshUser?: () => void;
  onLoadDemoMode?: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  market,
  todayStr,
  user,
  badges,
  achievementProgress,
  tasks,
  restDays,
  participations,
  xpHistory,
  userLevel,
  streakHistory,
  wallet,
  coinTransactions,
  gamificationSettings,
  onUpdateProfile,
  onRedoOnboarding,
  onResetFreshUser,
  onLoadDemoMode,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'evolution' | 'wallet'>('overview');
  const [allBadgesOpen, setAllBadgesOpen] = useState(false);
  const [badgeFilter,setBadgeFilter]=useState("all");
  const [badgeCategory,setBadgeCategory]=useState("all");
  const sortedBadges=[...badges].sort((a,b)=>Number(user.unlockedBadgeIds.includes(b.id))-Number(user.unlockedBadgeIds.includes(a.id)));
  const visibleBadges=sortedBadges.filter(b=>(badgeFilter==="all" || (badgeFilter==="unlocked")===user.unlockedBadgeIds.includes(b.id)) && (badgeCategory==="all" || achievementProgress[b.id]?.category===badgeCategory));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [nameInput, setNameInput] = useState(user.name);

  const locale = DEFAULT_MARKET_PRICING[market]?.locale || 'pt-BR';
  const xpProgress = xpForNextLevel(user.xp, gamificationSettings);
  const levelTitle = xpProgress.customTitle || t(market, xpProgress.titleKey);
  const monthDaysDone = user.monthlyActiveDays.length;
  const monthPct = Math.min(100, Math.round((monthDaysDone / 30) * 100));

  // Real progress percentages calculated from actual tasks & challenges
  const realProgressRows = useMemo(() => {
    const dailyTasks = tasks.filter((tk) => tk.frequency === 'daily');
    const dailyDone = dailyTasks.filter((tk) => isTaskCompletedOnDate(tk, todayStr)).length;
    const routinePct =
      dailyTasks.length > 0 ? Math.round((dailyDone / dailyTasks.length) * 100) : 0;

    const cleanTasks = tasks.filter(
      (tk) => tk.frequency === 'weekly' || tk.frequency === 'deep'
    );
    const cleanDone = cleanTasks.filter((tk) => tk.completedDates.length > 0).length;
    const cleaningPct =
      cleanTasks.length > 0 ? Math.round((cleanDone / cleanTasks.length) * 100) : 0;

    const orgTasks = tasks.filter((tk) => tk.frequency === 'organization');
    const orgDone = orgTasks.filter((tk) => tk.completedDates.length > 0).length;
    const chTotal = participations.reduce((s, p) => s + p.snapshot.durationDays, 0);
    const chDone = participations.reduce((s, p) => s + p.completedDays.length, 0);
    const orgDenom = orgTasks.length + chTotal;
    const orgPct = orgDenom > 0 ? Math.round(((orgDone + chDone) / orgDenom) * 100) : 0;

    return [
      { label: t(market, 'profile.progRoutine'), pct: routinePct },
      { label: t(market, 'profile.progCleaning'), pct: cleaningPct },
      { label: t(market, 'profile.progOrg'), pct: orgPct },
    ];
  }, [market, participations, tasks, todayStr]);

  const evolution = useMemo(
    () => getEvolutionSummary(xpHistory, user.xp, todayStr, restDays),
    [restDays, todayStr, user.xp, xpHistory]
  );

  // Calendar days for current month
  const calendarDays = useMemo(() => {
    const [yStr, mStr] = todayStr.split('-');
    const y = Number(yStr);
    const m = Number(mStr);
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const activeSet = new Set<string>(streakHistory.completedDates);

    return Array.from({ length: daysInMonth }, (_, idx) => {
      const dayNum = idx + 1;
      const dateStr = `${yStr}-${mStr}-${String(dayNum).padStart(2, '0')}`;
      const dow = getDayOfWeekFromDate(dateStr);
      const completed = activeSet.has(dateStr) || user.monthlyActiveDays.includes(dayNum);
      return {
        dayNum,
        dateStr,
        completed,
        isRestDay: restDays.includes(dow),
        isToday: dateStr === todayStr,
      };
    });
  }, [restDays, streakHistory.completedDates, todayStr, user.monthlyActiveDays]);

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({ name: nameInput.trim() || user.name });
    setSettingsOpen(false);
  };

  return (
    <div className="space-y-4">
      <HeroBanner
        title={t(market, 'profile.title')}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              setNameInput(user.name);
              setSettingsOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] text-xs font-bold text-[#243924]"
          >
            <Settings className="w-4 h-4 text-[#4E6E35]" />
            <span>{t(market, 'profile.preferences')}</span>
          </button>
        }
      />

      {/* Profile Sub-Tabs: Resumo | Minha evolução | CasaCoins */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-[#FFFDF9] border border-[#E8DFD1] rounded-full p-1">
        {(
          [
            { id: 'overview', label: t(market, 'profile.tabs.overview') },
            { id: 'evolution', label: t(market, 'profile.tabs.evolution') },
            { id: 'wallet', label: `${t(market, 'profile.tabs.wallet')} (${wallet.balance})` },
          ] as const
        ).map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setActiveTab(tb.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
              activeTab === tb.id
                ? 'bg-[#4E6E35] text-white'
                : 'text-[#556352] hover:text-[#243924]'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {/* Top Profile Card (always visible so level, XP bar, and streak stay front-and-center) */}
      <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <img
              src={user.avatarUrl}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-full object-cover border-2 border-[#E8DFD1] shrink-0"
            />
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-extrabold text-[#243924]">{user.name}</h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7EFE0] text-xs font-extrabold text-[#243924]">
                <Crown className="w-3.5 h-3.5 text-[#D98A4E]" />
                {t(market, 'xp.bar.header', { level: xpProgress.level, title: levelTitle })}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('wallet')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FBEAD6] border border-[#EED3B3] text-xs font-extrabold text-[#6F4119]"
          >
            <Coins className="w-4 h-4 text-[#D98A4E]" />
            <span className="tabular-nums">{wallet.balance} CasaCoins</span>
          </button>
        </div>

        {/* XP Evolution Progress Bar */}
        <div
          data-testid="profile-xp-bar"
          className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] p-3.5 space-y-2"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#243924]">
            <span>{t(market, 'xp.bar.header', { level: xpProgress.level, title: levelTitle })}</span>
            <span className="text-[#4E6E35] tabular-nums">
              {formatXp(xpProgress.totalXp, market)} / {formatXp(xpProgress.nextLevelXp, market)} XP
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[#E6DDD0] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#5D803E] transition-all duration-300"
              style={{ width: `${xpProgress.pct}%` }}
            />
          </div>
          <p className="text-[11px] font-semibold text-[#556352]">
            {t(market, 'xp.bar.remaining', { xp: formatXp(xpProgress.remaining, market) })}
          </p>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#EFE7DA] pt-1">
          <div className="pr-3">
            <p className="text-[11px] font-semibold text-[#6B7666] flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-[#D98A4E]" />
              <span>{t(market, 'profile.totalXp')}</span>
            </p>
            <p className="font-display text-base sm:text-lg font-extrabold text-[#243924] mt-1 tabular-nums whitespace-nowrap">
              {formatXp(user.xp, market)} XP
            </p>
          </div>
          <div className="px-3">
            <p className="text-[11px] font-semibold text-[#6B7666] flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#D98A4E]" />
              <span>{t(market, 'profile.weeklyStreak')}</span>
            </p>
            <p className="font-display text-base sm:text-lg font-extrabold text-[#243924] mt-1 tabular-nums">
              {t(market, 'profile.daysUnit', { days: user.streakDays })}
            </p>
            <p className="text-[10px] font-semibold text-[#6B7666]">
              {t(market, 'profile.bestStreak')}: {user.bestStreakDays}
            </p>
          </div>
          <div className="pl-3">
            <p className="text-[11px] font-semibold text-[#6B7666] flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-[#4E6E35]" />
              <span>{t(market, 'profile.medalsEarned')}</span>
            </p>
            <p className="font-display text-base sm:text-lg font-extrabold text-[#243924] mt-1 tabular-nums">
              {t(market, 'profile.ofTotal', {
                done: user.unlockedBadgeIds.length,
                total: badges.length,
              })}
            </p>
          </div>
        </div>
      </div>

      {activeTab === 'overview' && (
        <>
          {/* Motivational Evolution Banner matching Image 2 */}
          <div className="rounded-3xl bg-[#E7EFE0] border border-[#DCE6D2] p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CasaLeveMark className="w-10 h-10 shrink-0" />
              <div className="flex items-center gap-1.5">
                <p className="font-display text-base font-extrabold text-[#243924]">
                  {t(market, 'profile.monthBanner')}
                </p>
                <AccentDashes className="w-4 h-4 shrink-0" />
              </div>
            </div>
            <img
              src="/src/assets/images/towels_basket_1795822593093.jpg"
              alt="CasaLeve"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-[#DCE6D2]"
            />
          </div>

          {/* My Medals Grid */}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold text-[#243924] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#D98A4E]" />
                <span>{t(market, 'profile.myMedals')}</span>
              </h3>
              <button
                type="button"
                onClick={() => setAllBadgesOpen(true)}
                className="text-xs font-bold text-[#4E6E35] inline-flex items-center gap-0.5 hover:underline"
              >
                <span>{t(market, 'profile.seeAll')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {sortedBadges.slice(0, 5).map((badge) => {
                const unlocked = user.unlockedBadgeIds.includes(badge.id);
                const bg = badge.accent === 'sage' ? 'bg-[#E7EFE0]' : 'bg-[#FBEAD6]';
                return (
                  <div
                    key={badge.id}
                    className={`rounded-2xl p-3 text-center flex flex-col items-center justify-center gap-1.5 border border-[#E8DFD1] ${
                      unlocked ? bg : 'bg-[#FAF5ED] opacity-55'
                    }`}
                  >
                    <AchievementBadge badge={badge} unlocked={unlocked}/>
                    <span className="text-[11px] font-bold text-[#243924] leading-tight">
                      {badge.localizedTitle?.[market]||t(market, badge.titleKey)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* My Progress Bars (Real calculated percentages) */}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold text-[#243924] flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#4E6E35]" />
                <span>{t(market, 'profile.myProgress')}</span>
              </h3>
              <Info className="w-4 h-4 text-[#8A9284]" />
            </div>

            <div className="space-y-3">
              {realProgressRows.map((row) => (
                <div key={row.label} className="grid grid-cols-12 items-center gap-3">
                  <span className="col-span-5 sm:col-span-4 text-xs font-bold text-[#243924]">
                    {row.label}
                  </span>
                  <div className="col-span-5 sm:col-span-6 h-2.5 rounded-full bg-[#ECE6DA] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#5D803E] transition-all"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="col-span-2 text-right text-xs font-extrabold text-[#243924] tabular-nums">
                    {row.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom 2-Column Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-3xl bg-[#E7EFE0] border border-[#DCE6D2] p-5 space-y-2">
              <p className="text-xs font-bold text-[#4A5847] flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#4E6E35]" />
                <span>{t(market, 'profile.monthCompleted')}</span>
              </p>
              <p className="font-display text-xl font-extrabold text-[#243924] tabular-nums">
                {t(market, 'profile.daysOf30', { done: monthDaysDone })}
              </p>
              <div className="flex items-center gap-3 pt-1">
                <div className="flex-1 h-2.5 rounded-full bg-[#D0DEC2] overflow-hidden">
                  <div className="h-full rounded-full bg-[#5D803E]" style={{ width: `${monthPct}%` }} />
                </div>
                <span className="text-xs font-extrabold text-[#243924] tabular-nums">{monthPct}%</span>
              </div>
            </div>

            <div className="rounded-3xl bg-[#FBEAD6] border border-[#EED6BA] p-5 space-y-2">
              <p className="text-xs font-bold text-[#6B4A2B] flex items-center gap-1.5">
                <Target className="w-4 h-4 text-[#D98A4E]" />
                <span>{t(market, 'profile.nextGoal')}</span>
              </p>
              <p className="text-sm font-bold text-[#243924] leading-snug">
                {t(market, 'xp.bar.remaining', { xp: formatXp(xpProgress.remaining, market) })}
              </p>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: MINHA EVOLUÇÃO */}
      {activeTab === 'evolution' && (
        <div className="space-y-4">
          {/* 4-column XP breakdown: Today / Week / Month / Lifetime */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: t(market, 'evolution.todayXp'), value: evolution.todayXp, bg: 'bg-[#E7EFE0]' },
              { label: t(market, 'evolution.weekXp'), value: user.weeklyXp, bg: 'bg-[#FFFDF9]' },
              { label: t(market, 'evolution.monthXp'), value: user.monthlyXp, bg: 'bg-[#FBEAD6]' },
              { label: t(market, 'evolution.lifetimeXp'), value: evolution.lifetimeXp, bg: 'bg-[#FFFDF9]' },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className={`rounded-3xl ${kpi.bg} border border-[#E8DFD1] p-4 shadow-xs`}
              >
                <p className="text-[11px] font-bold text-[#556352]">{kpi.label}</p>
                <p className="font-display text-xl font-extrabold text-[#243924] mt-1 tabular-nums">
                  {formatXp(kpi.value, market)} XP
                </p>
              </div>
            ))}
          </div>

          {/* Weekly & Monthly Bar Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-4">
              <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#4E6E35]" />
                <span>{t(market, 'evolution.weeklyChart')}</span>
              </h3>
              <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
                {(() => {
                  const maxXp = Math.max(50, ...evolution.weeklySeries.map((d) => d.xp));
                  return evolution.weeklySeries.map((day) => {
                    const heightPct = day.xp > 0 ? Math.max(12, Math.round((day.xp / maxXp) * 100)) : 6;
                    return (
                      <div key={day.dateKey} className="flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[10px] font-bold text-[#556352] tabular-nums">
                          {day.xp > 0 ? day.xp : ''}
                        </span>
                        <div className="w-full flex-1 flex items-end justify-center">
                          <div
                            className={`w-full max-w-[28px] rounded-t-xl transition-all ${
                              day.xp > 0
                                ? 'bg-[#5D803E]'
                                : day.isRestDay
                                ? 'bg-[#FBEAD6]'
                                : 'bg-[#EFE7DA]'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-extrabold text-[#4A5847]">
                          {t(market, `day.${day.label}`)}
                        </span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-4">
              <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#D98A4E]" />
                <span>{t(market, 'evolution.monthlyChart')}</span>
              </h3>
              <div className="grid grid-cols-4 gap-3 items-end h-36 pt-4">
                {(() => {
                  const maxW = Math.max(100, ...evolution.monthlyWeekSeries.map((w) => w.xp));
                  return evolution.monthlyWeekSeries.map((wk) => {
                    const heightPct = wk.xp > 0 ? Math.max(14, Math.round((wk.xp / maxW) * 100)) : 8;
                    return (
                      <div key={wk.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[11px] font-bold text-[#556352] tabular-nums">
                          {wk.xp > 0 ? `${wk.xp}` : '0'}
                        </span>
                        <div className="w-full flex-1 flex items-end justify-center">
                          <div
                            className={`w-full max-w-[44px] rounded-t-xl transition-all ${
                              wk.xp > 0 ? 'bg-[#D98A4E]' : 'bg-[#EFE7DA]'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-xs font-extrabold text-[#4A5847]">{wk.label}</span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>

          {/* Levels Reached & Streak Calendar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
              <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#D98A4E]" />
                <span>{t(market, 'evolution.levelsReached')}</span>
              </h3>
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {[...userLevel.levelsReached].reverse().map((rec) => (
                  <div
                    key={rec.level}
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs"
                  >
                    <span className="font-extrabold text-[#243924]">
                      {t(market, 'xp.bar.header', {
                        level: rec.level,
                        title: t(market, rec.titleKey),
                      })}
                    </span>
                    <span className="text-[11px] font-semibold text-[#6B7666] tabular-nums">
                      {formatDateForLocale(rec.reachedAt.slice(0, 10), locale, user.timezone)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
              <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#4E6E35]" />
                <span>{t(market, 'evolution.streakCalendar')}</span>
              </h3>
              <div className="grid grid-cols-7 gap-1.5">
                {calendarDays.map((d) => (
                  <div
                    key={d.dateStr}
                    title={d.dateStr}
                    className={`h-8 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums border ${
                      d.completed
                        ? 'bg-[#5D803E] border-[#5D803E] text-white'
                        : d.isRestDay
                        ? 'bg-[#FBEAD6] border-[#EED3B3] text-[#7D4418]'
                        : d.isToday
                        ? 'bg-[#E7EFE0] border-[#4E6E35] text-[#243924]'
                        : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#6B7666]'
                    }`}
                  >
                    {d.dayNum}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* XP Activity Ledger */}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
            <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
              <History className="w-4 h-4 text-[#4E6E35]" />
              <span>{t(market, 'evolution.activityHistory')}</span>
            </h3>
            {evolution.recentTransactions.length === 0 ? (
              <p className="text-xs font-semibold text-[#6B7666] py-3">
                {t(market, 'evolution.noActivity')}
              </p>
            ) : (
              <div className="divide-y divide-[#EFE7DA] max-h-64 overflow-y-auto">
                {evolution.recentTransactions.map((tx) => (
                  <div key={tx.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-bold text-[#243924] truncate">
                        {t(market, `evolution.reason.${tx.reason}`)}
                      </p>
                      <p className="text-[11px] text-[#6B7666] tabular-nums">
                        {formatDateForLocale(tx.dateKey, locale, user.timezone)}
                      </p>
                    </div>
                    <span className="font-extrabold text-[#4E6E35] tabular-nums shrink-0">
                      +{formatXp(tx.amount, market)} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CARTEIRA CASACOINS */}
      {activeTab === 'wallet' && (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#FBEAD6] border border-[#EED6BA] p-5 shadow-xs flex items-center justify-between gap-4 flex-wrap">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#6B4A2B] flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-[#D98A4E]" />
                <span>{t(market, 'wallet.balanceLabel')}</span>
              </p>
              <p className="font-display text-3xl font-extrabold text-[#243924] tabular-nums">
                {wallet.balance} CasaCoins
              </p>
              <p className="text-xs font-semibold text-[#6B5A48]">
                {t(market, 'wallet.totalEarned', { total: wallet.totalEarned })}
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF9] border border-[#EED3B3] p-3.5 text-xs space-y-1 max-w-xs">
              <p className="font-extrabold text-[#243924] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#D98A4E]" />
                <span>{t(market, 'wallet.howToEarn')}</span>
              </p>
              <p className="text-[#556352]">
                · {t(market, 'wallet.earnDaily', { coins: gamificationSettings.coins.dailyRoutine })}
              </p>
              <p className="text-[#556352]">
                · {t(market, 'wallet.earnWeeklyCh', { coins: gamificationSettings.coins.weeklyChallenge })}
              </p>
              <p className="text-[#556352]">
                · {t(market, 'wallet.earnMonthlyCh', { coins: gamificationSettings.coins.monthlyChallenge })}
              </p>
              <p className="text-[#556352]">
                · {t(market, 'wallet.earnLevelUp', { coins: gamificationSettings.coins.levelUp })}
              </p>
            </div>
          </div>

          {/* Prepared Virtual Home Unlock Categories */}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
            <div>
              <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
                <Home className="w-4 h-4 text-[#4E6E35]" />
                <span>{t(market, 'wallet.futureHomeTitle')}</span>
              </h3>
              <p className="text-xs text-[#556352] mt-0.5">{t(market, 'wallet.futureHomeDesc')}</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {wallet.unlockablesReady.map((cat) => (
                <div
                  key={cat.category}
                  className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] p-3 text-center space-y-1"
                >
                  <p className="text-xs font-extrabold text-[#243924]">
                    {t(market, `wallet.cat.${cat.category}`)}
                  </p>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-[#E7EFE0] text-[10px] font-bold text-[#4E6E35]">
                    {t(market, 'wallet.comingSoon')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* CasaCoins Ledger */}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
            <h3 className="font-display text-sm font-extrabold text-[#243924] flex items-center gap-2">
              <History className="w-4 h-4 text-[#D98A4E]" />
              <span>{t(market, 'wallet.historyTitle')}</span>
            </h3>
            {coinTransactions.length === 0 ? (
              <p className="text-xs font-semibold text-[#6B7666] py-2">
                {t(market, 'wallet.noCoins')}
              </p>
            ) : (
              <div className="divide-y divide-[#EFE7DA] max-h-60 overflow-y-auto">
                {[...coinTransactions].reverse().map((ctx) => (
                  <div key={ctx.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-[#243924]">
                        {t(market, `wallet.reason.${ctx.reason}`)}
                      </p>
                      <p className="text-[11px] text-[#6B7666] tabular-nums">
                        {formatDateForLocale(ctx.dateKey, locale, user.timezone)}
                      </p>
                    </div>
                    <span className="font-extrabold text-[#9B5422] tabular-nums">
                      +{ctx.amount} CasaCoins
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2.5 pt-1">
        <button
          type="button"
          onClick={onRedoOnboarding}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] text-xs font-bold text-[#243924] hover:bg-[#E7EFE0]"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#4E6E35]" />
          <span>{t(market, 'settings.resetRoutine')}</span>
        </button>
        {onLoadDemoMode&&<button
          type="button"
          onClick={onLoadDemoMode}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#E7EFE0] border border-[#C8D9B8] text-xs font-bold text-[#243924] hover:bg-[#DCE8CE]"
        >
          <span>{t(market, 'settings.loadDemo')}</span>
        </button>}
        {onResetFreshUser&&<button
          type="button"
          onClick={onResetFreshUser}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] text-xs font-bold text-[#9B5422] hover:bg-[#FBEAD6]"
        >
          <span>{t(market, 'settings.resetProgress')}</span>
        </button>}
      </div>

      {/* All Badges Modal */}
      {allBadgesOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xl space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#243924]">
                {t(market, 'profile.myMedals')}
              </h3>
              <button
                type="button"
                onClick={() => setAllBadgesOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center"
                aria-label={t(market, 'common.close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#556352]">{t(market,'ach.progress',{done:badges.filter(b=>user.unlockedBadgeIds.includes(b.id)).length,total:badges.length})}</p>
            <div className="flex flex-wrap gap-2">{['all','unlocked','locked'].map(f=><button key={f} type="button" aria-pressed={badgeFilter===f} onClick={()=>setBadgeFilter(f)} className={`rounded-full px-3 py-2 text-xs font-bold ${badgeFilter===f?'bg-[#4E6E35] text-white':'bg-[#FAF5ED] text-[#4A5847]'}`}>{t(market,`ach.${f}`)}</button>)}</div>
            <div className="flex flex-wrap gap-2">{['all','routine','streak','challenges','evolution'].map(c=><button key={c} type="button" aria-pressed={badgeCategory===c} onClick={()=>setBadgeCategory(c)} className={`rounded-full border px-3 py-1.5 text-xs ${badgeCategory===c?'border-[#4E6E35] bg-[#E7EFE0] font-bold':'border-[#E8DFD1] text-[#556352]'}`}>{t(market,`ach.${c}`)}</button>)}</div>
            <div className="grid grid-cols-2 gap-3 max-h-[45vh] overflow-y-auto pr-1">
              {visibleBadges.map(b=>{
                const unlocked=user.unlockedBadgeIds.includes(b.id); const p=achievementProgress[b.id];
                const current=unlocked?(p?.target||1):(p?.current||0); const target=p?.target||1;
                return <div key={b.id} className={`rounded-2xl p-3 border flex flex-col gap-2 ${unlocked?'bg-[#E7EFE0] border-[#C8D9B8]':'bg-[#FAF5ED] border-[#E8DFD1]'}`}>
                  <AchievementBadge badge={b} unlocked={unlocked}/>
                  <p className="text-xs font-extrabold text-[#243924]">{b.localizedTitle?.[market]||t(market,b.titleKey)}</p>
                  <p className="text-[11px] text-[#556352]">{t(market,b.descriptionKey)}</p>
                  {p?.unavailable&&!unlocked?<p className="text-[10px] text-[#655F55]">{t(market,'ach.collective')}</p>:<>
                    <div role="progressbar" aria-label={b.localizedTitle?.[market]||t(market,b.titleKey)} aria-valuemin={0} aria-valuemax={target} aria-valuenow={current} className="h-2 rounded-full bg-[#DDDCD0] overflow-hidden"><div className="h-full bg-[#7EA55D] rounded-full" style={{width:`${100*current/target}%`}}/></div>
                    <p className="text-[10px] font-bold text-[#4E6E35]">{t(market,'ach.progress',{done:current,total:target})} {unlocked?'✓':''}</p>
                  </>}
                  {unlocked&&b.unlockedAt&&<p className="text-[10px] text-[#556352]">{t(market,'ach.date',{date:formatDateForLocale(b.unlockedAt.slice(0,10),DEFAULT_MARKET_PRICING[market].locale,'UTC')})}</p>}
                </div>;
              })}
              {!visibleBadges.length&&<p className="col-span-2 text-center text-xs text-[#556352] py-6">{t(market,'ach.empty')}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Profile Preferences Modal (with sound, volume, vibration, animations) */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={saveSettings}
            className="w-full max-w-md rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#243924]">
                {t(market, 'settings.title')}
              </h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center"
                aria-label={t(market, 'common.close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A5847] mb-1">
                {t(market, 'settings.displayName')}
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-sm font-semibold"
              />
            </div>
            <label className="block text-xs font-bold text-[#4A5847]">
              {t(market, 'settings.timezone')}
              <select value={user.timezone} onChange={e=>onUpdateProfile({timezone:e.target.value})} className="mt-1 w-full px-3 py-2 rounded-xl bg-[#FAF5ED] border border-[#E8DFD1]">
                {availableTimezones(user.timezone).map(zone=><option key={zone} value={zone}>{zone}</option>)}
              </select>
            </label>
            <div className="space-y-2.5">
              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF5ED] text-xs font-bold">
                <span className="inline-flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-[#4E6E35]" />
                  {t(market, 'settings.soundEnabled')}
                </span>
                <input
                  type="checkbox"
                  checked={user.soundEnabled}
                  onChange={(e) => onUpdateProfile({ soundEnabled: e.target.checked })}
                  className="accent-[#4E6E35]"
                />
              </label>
              {user.soundEnabled && (
                <div className="p-3 rounded-2xl bg-[#FAF5ED] space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-[#4A5847]">
                    <span>{t(market, 'settings.soundVolume')}</span>
                    <span className="tabular-nums">{Math.round(user.soundVolume * 100)}%</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['task','badge','achievement','victory'] as CasaLeveSoundType[]).map((type, i) => <button key={type} type="button" className="rounded-full border border-[#D9E1D0] p-2 text-xs font-bold text-[#4E6E35]" onClick={() => playCasaLeveSound({type, soundEnabled: user.soundEnabled, volume: user.soundVolume, vibrationEnabled: user.vibrationEnabled})}>▶ {({br:['Tarefa','Medalha','Conquista','Vitória'],us:['Task','Badge','Achievement','Victory'],de:['Aufgabe','Abzeichen','Erfolg','Sieg'],es:['Tarea','Medalla','Logro','Victoria'],mx:['Tarea','Medalla','Logro','Victoria']})[market][i]}</button>)}
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(user.soundVolume * 100)}
                    onChange={(e) =>
                      onUpdateProfile({ soundVolume: Number(e.target.value) / 100 })
                    }
                    className="w-full accent-[#4E6E35]"
                  />
                </div>
              )}
              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF5ED] text-xs font-bold">
                <span>{t(market, 'settings.vibrationEnabled')}</span>
                <input
                  type="checkbox"
                  checked={user.vibrationEnabled}
                  onChange={(e) => onUpdateProfile({ vibrationEnabled: e.target.checked })}
                  className="accent-[#4E6E35]"
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF5ED] text-xs font-bold">
                <span>{t(market, 'settings.animationsEnabled')}</span>
                <input
                  type="checkbox"
                  checked={user.animationsEnabled}
                  onChange={(e) => onUpdateProfile({ animationsEnabled: e.target.checked })}
                  className="accent-[#4E6E35]"
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF5ED] text-xs font-bold">
                <span>{t(market, 'settings.notifications')}</span>
                <input
                  type="checkbox"
                  checked={user.notificationsEnabled}
                  onChange={(e) => onUpdateProfile({ notificationsEnabled: e.target.checked })}
                  className="accent-[#4E6E35]"
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF5ED] text-xs font-bold">
                <span>{t(market, 'settings.quiet')}</span>
                <input
                  type="checkbox"
                  checked={user.quietHoursEnabled}
                  onChange={(e) => onUpdateProfile({ quietHoursEnabled: e.target.checked })}
                  className="accent-[#4E6E35]"
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF5ED] text-xs font-bold">
                <span>{t(market, 'settings.publicRanking')}</span>
                <input
                  type="checkbox"
                  checked={user.privacyPublicRanking}
                  onChange={(e) => onUpdateProfile({ privacyPublicRanking: e.target.checked })}
                  className="accent-[#4E6E35]"
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#4E6E35] text-white font-bold text-sm"
            >
              {t(market, 'settings.saveChanges')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
