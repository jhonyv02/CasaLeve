import {applyDemoAdminChange,canUseDemoAdmin,validMarketPrice,validGamification,toggleDemoGuide} from './core/admin';
import {LIBRARY_GUIDES} from './data/seedData';
import {PwaPanel} from './components/PwaPanel';
import {recordOfflineTask} from './core/offline';
import {addFamilyMember, assignFamilyTask, normalizeFamily, recordFamilyCompletion, removeFamilyMember, renameFamilyMember, updateFamilyGoal, type FamilyMemberInput} from './core/family';
import {getAchievementProgress,reconcileAchievements} from './core/achievements';
import {AchievementBadge} from './components/AchievementBadge';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Sparkles} from 'lucide-react';
import {
  buildLegacyChallengesView,
  completeCurrentChallengeDay,
  getUserLocalDate,
  pauseChallengeParticipation,
  rebalanceRoutineWithChallenges,
  resumeChallengeParticipation,
  startChallengeParticipation,
  swapChallengeMission,
  syncEquivalentRoutineTaskToChallenges,
  toggleChallengeMissionCompletion,
} from './core/challenges';
import {
  applyGamificationLedgerUpdate,
  applyWeeklyRolloverIfNeeded,
  buildLeagueStandings,
  calculateLevel,
  createUserLevelState,
  evaluateTaskCompletionRewards,
  getIsoWeekKey,
  refreshDailyGamification,
  isProtectedRestDay,
  xpForNextLevel,
} from './core/gamification';
import {
  detectMarketFromEnvironment,
  marketFromPath,
  DEFAULT_MARKET_PRICING,
  formatCurrencyForMarket,
  getMarketRoute,
  t,
} from './core/i18n';
import {
  getDateOffset,
  generatePersonalizedRoutine,
  isTaskCompletedOnDate,
  redistributeOverdueTasks,
} from './core/routineEngine';
import {playCasaLeveSound} from './core/soundEffects';
import type {
  AppState,
  Badge,
  ChallengeCompletionRecord,
  ChallengeTemplate,
  CleaningTask,
  GamificationSettings,
  LeaderboardEntry,
  LeagueTier,
  LevelDefinition,
  MarketSlug,
  ResidenceConfig,
  Room,
  ScreenId,
  StockLevel,
  SupplyProduct,
  UserProfile,
  XpConfig,
} from './core/types';
import {appRepository} from './data/repository';
import {AdminScreen} from './components/AdminScreen';
import {AppShell} from './components/AppShell';
import {ChallengesScreen} from './components/ChallengesScreen';
import {FamilyScreen} from './components/FamilyScreen';
import {HomeScreen} from './components/HomeScreen';
import {
  LevelUpCelebrationModal,
  type LevelUpCelebrationData,
} from './components/LevelUpCelebrationModal';
import {LibraryScreen} from './components/LibraryScreen';
import {OnboardingWizard} from './components/OnboardingWizard';
import {PlansScreen} from './components/PlansScreen';
import {ProfileScreen} from './components/ProfileScreen';
import {RankingScreen} from './components/RankingScreen';
import {RoomsScreen} from './components/RoomsScreen';
import {RoutineCalendarScreen} from './components/RoutineCalendarScreen';
import {ShoppingScreen} from './components/ShoppingScreen';
import {WelcomeScreen} from './components/WelcomeScreen';

export default function App({initialCloudState,onCloudState}:{initialCloudState?:AppState;onCloudState?:(state:AppState)=>void} = {}) {
  const cloudMode=!!initialCloudState;
  const initialMarket = useMemo(() => {
    if (typeof window === 'undefined') return 'br';
    return detectMarketFromEnvironment(window.location.pathname, window.navigator.language);
  }, []);

  const autostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const demoMode = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('demo') === '1';
  }, []);

  const [state, setState] = useState<AppState>(() =>
    initialCloudState || normalizeFamily(appRepository.load(initialMarket, autostart || demoMode, demoMode, typeof window !== 'undefined' ? marketFromPath(window.location.pathname) : undefined))
  );
  const stateRef = useRef<AppState>(state);
  useEffect(() => {
    document.documentElement.lang = DEFAULT_MARKET_PRICING[state.user.market].locale;
    const path = getMarketRoute(state.user.market);
    if (window.location.pathname !== path) window.history.replaceState(null, '', path + window.location.search + window.location.hash);
  }, [state.user.market]);

  const [screen, setScreen] = useState<ScreenId>(() => {
    if (cloudMode) return state.user.onboardingCompleted ? 'home' : 'onboarding';
    if (autostart || demoMode) return 'home';
    return state.user.onboardingCompleted ? 'home' : 'welcome';
  });

  const [newAchievements,setNewAchievements]=useState<Badge[]>([]);
  const showAchievements=useCallback((before:AppState,after:AppState)=>{const ids=new Set(before.user.unlockedBadgeIds);const earned=after.badges.filter(b=>after.user.unlockedBadgeIds.includes(b.id)&&!ids.has(b.id));if(earned.length)setNewAchievements(earned);return earned;},[]);
  const [rewardToast, setRewardToast] = useState<string | null>(null);
  const [activeCelebration, setActiveCelebration] = useState<ChallengeCompletionRecord | null>(
    null
  );
  const [levelUpModal, setLevelUpModal] = useState<LevelUpCelebrationData | null>(null);

  const [todayStr, setTodayStr] = useState(() => getUserLocalDate(state.user.timezone));
  useEffect(() => {
    const update = () => setTodayStr(getUserLocalDate(state.user.timezone));
    update();
    const timer = window.setInterval(update, 1000);
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update); document.removeEventListener('visibilitychange', update); };
  }, [state.user.timezone]);
  useEffect(() => {
    setState(prev => refreshDailyGamification(prev, todayStr));
  }, [todayStr, state.demoMode]);

  const [storageOk,setStorageOk]=useState(true);
  const persistCurrent=useCallback(()=>{if(onCloudState){onCloudState(stateRef.current);return false;}const ok=appRepository.save(stateRef.current);setStorageOk(ok);return ok;},[onCloudState]);
  useEffect(() => {
    stateRef.current = state;
    persistCurrent();
  }, [state,persistCurrent]);
  useEffect(()=>{const save=()=>{persistCurrent();};window.addEventListener('pagehide',save);return()=>window.removeEventListener('pagehide',save);},[persistCurrent]);

  // Weekly ranking rollover: resets weeklyXp on new ISO week while keeping lifetime XP, level, badges & CasaCoins
  useEffect(() => {
    const prev = refreshDailyGamification(stateRef.current, todayStr);
    const targetWeekKey = getIsoWeekKey(todayStr);
    if (prev.user.currentWeekKey === targetWeekKey) return;

    const previousSunday = getDateOffset(todayStr, -(new Date(`${todayStr}T12:00:00Z`).getUTCDay() || 7));
    const adjacentWeek = getIsoWeekKey(previousSunday) === prev.user.currentWeekKey;
    const standings = buildLeagueStandings({
      league: prev.user.league,
      market: prev.user.market,
      currentUser: {
        id: prev.user.id,
        name: prev.user.name,
        avatarUrl: prev.user.avatarUrl,
        weeklyXp: prev.user.weeklyXp,
        monthlyXp: prev.user.monthlyXp,
        level: calculateLevel(prev.user.xp, prev.gamificationSettings),
        league: prev.user.league,
      },
      realUsersCount: prev.realUsersCount,
      demoMode: prev.demoMode, publicRanking: prev.user.privacyPublicRanking,
      dateKey: previousSunday, dailyCompetitiveCap: prev.gamificationSettings.dailyCompetitiveXpCap,
      virtualParticipantsEnabled: prev.virtualParticipantsEnabled,
      scope: 'weekly',
    });
    const idx = standings.findIndex((r) => r.isCurrentUser);
    const rankPos = adjacentWeek && idx >= 0 ? idx + 1 : undefined;

    const rollover = applyWeeklyRolloverIfNeeded(prev, todayStr, rankPos, standings.length);
    if (!rollover.rolledOver) return;

    let nextState = rollover.state;
    if (rollover.leagueOutcome?.action === 'promote') {
      nextState = {
        ...nextState,
        notifications: [
          {
            id: `notif-league-${targetWeekKey}`,
            titleKey: 'notif.leagueTitle',
            bodyKey: 'notif.leagueBody',
            params: { league: t(nextState.user.market, `league.${rollover.leagueOutcome.nextLeague}`) },
            createdAt: new Date().toISOString(),
            read: false,
            type: 'league',
          },
          ...nextState.notifications,
        ],
      };
      playCasaLeveSound({
        type: 'achievement',
        eventKey: `league-promote:${targetWeekKey}`,
        soundEnabled: nextState.user.soundEnabled,
        volume: nextState.user.soundVolume,
        vibrationEnabled: nextState.user.vibrationEnabled,
      });
    }
    stateRef.current = nextState;
    setState(nextState);
  }, [todayStr]);

  // Offline journal is retained until a real remote acknowledgement exists.
  const triggerReward = useCallback((message: string) => {
    setRewardToast(message);
    setTimeout(() => {
      setRewardToast((cur) => (cur === message ? null : cur));
    }, 3400);
  }, []);

  const presentLevelUp = useCallback(
    (leveledUpTo: LevelDefinition, nextState: AppState, coinsAwardedForLevel: number, silent = false) => {
      const info = xpForNextLevel(nextState.user.xp, nextState.gamificationSettings);
      const title = leveledUpTo.customTitle || t(nextState.user.market, leveledUpTo.titleKey);
      setLevelUpModal({
        level: leveledUpTo.level,
        title,
        totalXp: info.totalXp,
        nextLevelXp: info.nextLevelXp,
        remainingToNext: info.remaining,
        coinsAwarded:
          coinsAwardedForLevel > 0
            ? coinsAwardedForLevel
            : nextState.gamificationSettings.coins.levelUp,
      });
      if (!silent) playCasaLeveSound({
        type: 'achievement',
        eventKey: `level-up:${leveledUpTo.level}`,
        soundEnabled: nextState.user.soundEnabled,
        volume: nextState.user.soundVolume,
        vibrationEnabled: nextState.user.vibrationEnabled,
      });
    },
    []
  );

  const handleChangeMarket = useCallback((market: MarketSlug) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, market },
    }));
    if (typeof window !== 'undefined') {
      const targetPath = getMarketRoute(market);
      const search = window.location.search || '';
      window.history.replaceState(null, '', `${targetPath}${search}${window.location.hash}`);
    }
  }, []);

  const handleCompleteOnboarding = useCallback(
    (residence: ResidenceConfig) => {
      const { rooms, tasks } = generatePersonalizedRoutine(residence, todayStr);
      setState((prev) => ({
        ...prev,
        residence,
        rooms,
        tasks,
        user: {
          ...prev.user,
          onboardingCompleted: true,
        },
      }));
      setScreen('home');
      triggerReward(t(stateRef.current.user.market, 'toast.routine'));
    },
    [todayStr, triggerReward]
  );

  const handleSignInDemo = useCallback(
    (name: string, email: string) => {
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          name,
          email,
          hasSignedInDemo: true,
          onboardingCompleted: true,
        },
      }));
      setScreen('home');
      triggerReward(t(stateRef.current.user.market, 'toast.welcome', {name}));
    },
    [triggerReward]
  );

  const handleToggleTask = useCallback(
    (taskId: string, dateKey: string = todayStr) => {
      const prev = stateRef.current;
      const target = prev.tasks.find((tk) => tk.id === taskId);
      if (!target || dateKey !== todayStr || target.scheduledDate !== dateKey) return;

      const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
      const alreadyDone = isTaskCompletedOnDate(target, dateKey);

      const updatedTasks = prev.tasks.map((tk) => {
        if (tk.id !== taskId) return tk;
        return {
          ...tk,
          completedDates: alreadyDone
            ? tk.completedDates.filter((d) => d !== dateKey)
            : [...tk.completedDates, dateKey],
        };
      });

      if (alreadyDone) {
        const nextState: AppState = {
          ...prev,
          tasks: updatedTasks,
          family: recordFamilyCompletion(prev.family,target,dateKey,false),
          offlineQueue: recordOfflineTask(prev.offlineQueue,taskId,dateKey,false,isOffline),
        };
        stateRef.current = nextState;
        setState(nextState);
        return;
      }

      const evaluation = evaluateTaskCompletionRewards({
        task: target,
        allTasks: updatedTasks,
        dateStr: dateKey,
        xpConfig: prev.xpConfig,
        existingTransactions: prev.xpHistory,
        currentStreakDays: prev.user.streakDays,
        bestStreakDays: prev.user.bestStreakDays,
        streakHistory: prev.streakHistory,
        restDays: prev.residence.restDays,
        gamificationSettings: prev.gamificationSettings,
        existingCoinTransactions: prev.coinTransactions,
      });

      const baseWithTasks: AppState = {
        ...prev,
        tasks: updatedTasks,
        family: recordFamilyCompletion(prev.family,target,dateKey,true),
        offlineQueue: recordOfflineTask(prev.offlineQueue,taskId,dateKey,true,isOffline),
      };

      const ledger = applyGamificationLedgerUpdate(baseWithTasks, {
        xpTransactions: evaluation.newTransactions,
        coinTransactions: evaluation.newCoinTransactions,
        dateStr: dateKey,
        nextStreak: evaluation.nextStreak,
        nextBestStreak: evaluation.nextBestStreak,
        markDateCompleted: evaluation.dailyRoutineCompletedNow,
        awardedMilestoneDay: evaluation.streakMilestoneHit,
      });

      const synced = syncEquivalentRoutineTaskToChallenges(ledger.state, target, dateKey);
      const finalState = synced.state;
      stateRef.current = finalState;
      setState(finalState);

      const combinedXp = evaluation.totalAwarded + synced.syncedChallengeXp;
      const totalCoins = ledger.coinsAdded + synced.syncedCoins;
      const leveledUpTo = synced.leveledUpTo || ledger.leveledUpTo;

      const newBadge = showAchievements(prev,finalState)[0]?.id;
      if (newBadge) playCasaLeveSound({type: 'badge', eventKey: `badge:${newBadge}`, soundEnabled: finalState.user.soundEnabled, volume: finalState.user.soundVolume, vibrationEnabled: finalState.user.vibrationEnabled});
      if (leveledUpTo) {
        presentLevelUp(
          leveledUpTo,
          finalState,
          finalState.gamificationSettings.coins.levelUp, !!newBadge
        );
      } else if (newBadge) {
        // Badge sound already played.
      } else if (evaluation.dailyRoutineCompletedNow || evaluation.streakMilestoneHit) {
        playCasaLeveSound({
          type: 'achievement',
          eventKey: `routine:${dateKey}`,
          soundEnabled: finalState.user.soundEnabled,
          volume: finalState.user.soundVolume,
          vibrationEnabled: finalState.user.vibrationEnabled,
        });
      } else if (combinedXp > 0) {
        playCasaLeveSound({
          type: 'task',
          eventKey: `task:${dateKey}:${taskId}`,
          soundEnabled: finalState.user.soundEnabled,
          volume: finalState.user.soundVolume,
          vibrationEnabled: finalState.user.vibrationEnabled,
        });
      }

      if (combinedXp > 0) {
        if (
          !evaluation.roomCompletedNow &&
          !evaluation.dailyRoutineCompletedNow &&
          synced.syncedChallengeXp === 0 &&
          !evaluation.streakMilestoneHit
        ) {
          triggerReward(
            t(
              prev.user.market,
              target.frequency === 'deep' ? 'xp.toast.deepTask' : 'xp.toast.task',
              { xp: combinedXp }
            )
          );
        } else {
          const parts = [`+${combinedXp} XP`];
          if (evaluation.roomCompletedNow) parts.push(t(prev.user.market, 'xp.toast.roomDone'));
          if (evaluation.dailyRoutineCompletedNow) {
            parts.push(t(prev.user.market, 'xp.toast.routineDone'));
          }
          if (evaluation.streakMilestoneHit) {
            parts.push(
              t(prev.user.market, 'xp.toast.streakMilestone', {
                days: evaluation.streakMilestoneHit,
              })
            );
          }
          if (totalCoins > 0) parts.push(`+${totalCoins} CasaCoins`);
          if (synced.syncedChallengeXp > 0) {
            parts.push(t(prev.user.market, 'challenges.missionSyncedRoutine'));
          }
          triggerReward(parts.join(' · '));
        }
      } else if (evaluation.blockedByCustomLimit) {
        triggerReward(t(prev.user.market, 'xp.toast.customCap'));
      } else if (evaluation.blockedByDailyTaskCap) {
        triggerReward(t(prev.user.market, 'xp.toast.dailyCap'));
      } else {
        triggerReward(t(prev.user.market, 'xp.toast.alreadyEarned'));
      }
    },
    [presentLevelUp, todayStr, triggerReward,showAchievements]
  );

  const handleAddTask = useCallback(
    (taskInput: Omit<CleaningTask, 'id' | 'completedDates'>) => {
      setState((prev) => ({
        ...prev,
        tasks: [
          ...prev.tasks,
          {
            ...taskInput,
            id: `task-${Date.now()}`,
            completedDates: [],
          },
        ],
      }));
      triggerReward(t(stateRef.current.user.market, 'toast.taskAdded'));
    },
    [triggerReward]
  );

  const handleUpdateTask = useCallback(
    (updated: CleaningTask) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((tk) => (tk.id === updated.id ? updated : tk)),
      }));
      triggerReward(t(stateRef.current.user.market, 'toast.taskUpdated'));
    },
    [triggerReward]
  );

  const handleDeleteTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((tk) => tk.id !== taskId),
    }));
  }, []);

  const handleToggleRestMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        restModeToday: !prev.user.restModeToday,
        restModeDate: todayStr,
      },
    }));
  }, [todayStr]);

  const handleReorganizeOverdue = useCallback(() => {
    setState((prev) => rebalanceRoutineWithChallenges({
      ...prev,
      tasks: redistributeOverdueTasks(
        prev.tasks,
        todayStr,
        prev.residence.dailyMinutes,
        prev.residence.restDays
      ),
    }, todayStr));
  }, [todayStr]);

  const handleAddRoom = useCallback(
    (roomInput: Omit<Room, 'id'>) => {
      setState((prev) => ({
        ...prev,
        rooms: [...prev.rooms, { ...roomInput, id: `room-${Date.now()}` }],
      }));
      triggerReward(t(stateRef.current.user.market, 'toast.roomAdded'));
    },
    [triggerReward]
  );

  const handleStartChallenge = useCallback(
    (templateId: string) => {
      setState((prev) => {
        const res = startChallengeParticipation(prev, templateId, todayStr);
        if (res.participation) triggerReward(t(prev.user.market, 'challenges.startedToast'));
        return res.state;
      });
    },
    [todayStr, triggerReward]
  );

  const handlePauseChallenge = useCallback((participationId: string) => {
    setState((prev) => pauseChallengeParticipation(prev, participationId));
  }, []);

  const handleResumeChallenge = useCallback((participationId: string) => {
    setState((prev) => resumeChallengeParticipation(prev, participationId));
  }, []);

  const handleSwapChallengeMission = useCallback(
    (
      participationId: string,
      dayNumber: number,
      originalMissionId: string,
      alternativeId: string
    ) => {
      setState((prev) => {
        triggerReward(t(prev.user.market, 'challenges.swappedToast'));
        return swapChallengeMission(
          prev,
          participationId,
          dayNumber,
          originalMissionId,
          alternativeId
        );
      });
    },
    [triggerReward]
  );

  const handleToggleChallengeMission = useCallback(
    (participationId: string, missionOriginalId: string) => {
      const prev = stateRef.current;
      const res = toggleChallengeMissionCompletion(
        prev,
        participationId,
        missionOriginalId,
        todayStr
      );
      stateRef.current = res.state;
      setState(res.state);

      if (res.state !== prev && !res.blockedReason) {
        // Mission checkmarks do not award XP until the day is finalized.
        if (res.leveledUpTo) {
          presentLevelUp(
            res.leveledUpTo,
            res.state,
            res.coinsAwarded || res.state.gamificationSettings.coins.levelUp
          );
        } else {
          playCasaLeveSound({
            type: 'task',
            eventKey: `ch-mission:${participationId}:${todayStr}:${missionOriginalId}`,
            soundEnabled: res.state.user.soundEnabled,
            volume: res.state.user.soundVolume,
            vibrationEnabled: res.state.user.vibrationEnabled,
          });
        }
      }
    },
    [presentLevelUp, todayStr, triggerReward,showAchievements]
  );

  const handleCompleteChallengeDay = useCallback(
    (participationId: string) => {
      const prev = stateRef.current;
      const res = completeCurrentChallengeDay(prev, participationId, todayStr);
      stateRef.current = res.state;
      setState(res.state);

      const newBadge=showAchievements(prev,res.state)[0]?.id;
      if (res.challengeCompleted && res.completionRecord) {
        setActiveCelebration(res.completionRecord);
        playCasaLeveSound({
          type: 'victory',
          eventKey: `ch-complete:${participationId}`,
          soundEnabled: res.state.user.soundEnabled,
          volume: res.state.user.soundVolume,
          vibrationEnabled: res.state.user.vibrationEnabled,
        });
        if (res.leveledUpTo) {
          presentLevelUp(
            res.leveledUpTo,
            res.state,
            res.state.gamificationSettings.coins.levelUp, true
          );
        }
        if (res.finalXpAwarded > 0) {
          const coinsSuffix = res.coinsAwarded > 0 ? ` · +${res.coinsAwarded} CasaCoins` : '';
          triggerReward(
            `${t(prev.user.market, 'challenges.celebration.title')} +${res.finalXpAwarded} XP${coinsSuffix}`
          );
        }
      } else if (res.completedDay) {
        if (res.leveledUpTo) presentLevelUp(res.leveledUpTo, res.state, res.coinsAwarded,!!newBadge);
        if (!res.leveledUpTo || newBadge) playCasaLeveSound({
          type: newBadge?'badge':'achievement',
          eventKey: `ch-day:${participationId}:${todayStr}`,
          soundEnabled: res.state.user.soundEnabled,
          volume: res.state.user.soundVolume,
          vibrationEnabled: res.state.user.vibrationEnabled,
        });
        triggerReward(`${t(prev.user.market, 'challenges.dayCompletedToast')} +${res.state.user.xp - prev.user.xp} XP`);
      }
    },
    [presentLevelUp, todayStr, triggerReward,showAchievements]
  );

  const handleAddFamilyMember = useCallback((input: FamilyMemberInput) => {
    const id = `mem-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
    setState(prev=>addFamilyMember(prev,input,id));
  }, []);
  const handleAssignTaskMember = useCallback((taskId: string, memberId: string) => setState(prev=>assignFamilyTask(prev,taskId,memberId)), []);
  const handleRemoveFamilyMember = useCallback((id:string)=>setState(prev=>removeFamilyMember(prev,id)),[]);
  const handleRenameFamilyMember = useCallback((id:string,name:string)=>setState(prev=>renameFamilyMember(prev,id,name)),[]);
  const handleFamilyGoal = useCallback((goal:number,reward:string)=>setState(prev=>updateFamilyGoal(prev,goal,reward)),[]);

  const handleAddSupply = useCallback((product: Omit<SupplyProduct, 'id'>) => {
    setState((prev) => ({
      ...prev,
      supplies: [...prev.supplies, { ...product, id: `sup-${Date.now()}` }],
    }));
  }, []);

  const handleUpdateStock = useCallback((id: string, stockLevel: StockLevel) => {
    setState((prev) => ({
      ...prev,
      supplies: prev.supplies.map((s) =>
        s.id === id
          ? {
              ...s,
              stockLevel,
              inShoppingList: stockLevel !== 'ok' ? true : s.inShoppingList,
            }
          : s
      ),
    }));
  }, []);

  const handleToggleShoppingList = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      supplies: prev.supplies.map((s) =>
        s.id === id ? { ...s, inShoppingList: !s.inShoppingList } : s
      ),
    }));
  }, []);

  const handleTogglePurchased = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      supplies: prev.supplies.map((s) =>
        s.id === id
          ? {
              ...s,
              purchased: !s.purchased,
              stockLevel: !s.purchased ? 'ok' : s.stockLevel,
            }
          : s
      ),
    }));
  }, []);

  const handleCreatePendingPayment = useCallback(
    (marketSlug: MarketSlug) => {
      setState((prev) => {
        const pricing = prev.marketPrices[marketSlug];
        return {
          ...prev,
          payments: [
            ...prev.payments,
            {
              id: `pay-${Date.now()}`,
              market: marketSlug,
              amount: pricing.priceAmount,
              currency: pricing.currency,
              gateway: pricing.gateway,
              status: 'pending_integration',
              createdAt: new Date().toISOString(),
              note: 'Aguardando credenciais de produção e webhook.',
            },
          ],
        };
      });
      triggerReward(t(stateRef.current.user.market, 'toast.payment'));
    },
    [triggerReward]
  );

  const familyLeaderboardEntries = useMemo<LeaderboardEntry[]>(() => [], []);

  const getStandings = useCallback(
    (
      league: LeagueTier,
      scope: 'weekly' | 'monthly' | 'national' | 'global' | 'family'
    ) => {
      return buildLeagueStandings({
        league,
        market: state.user.market,
        currentUser: {
          id: state.user.id,
          name: state.user.name,
          avatarUrl: state.user.avatarUrl,
          weeklyXp: state.user.weeklyXp,
          monthlyXp: state.user.monthlyXp,
          level: calculateLevel(state.user.xp, state.gamificationSettings),
          league: state.user.league,
        },
        realUsersCount: state.realUsersCount,
        demoMode: state.demoMode, publicRanking: state.user.privacyPublicRanking,
        dateKey: todayStr, dailyCompetitiveCap: state.gamificationSettings.dailyCompetitiveXpCap,
        virtualParticipantsEnabled: state.virtualParticipantsEnabled,
        familyMembers: familyLeaderboardEntries,
        scope,
      });
    },
    [familyLeaderboardEntries, state.realUsersCount, state.user, state.virtualParticipantsEnabled, state.demoMode, state.gamificationSettings, todayStr]
  );

  const userRankingPos = useMemo(() => {
    const rows = getStandings(state.user.league, 'weekly');
    const idx = rows.findIndex((r) => r.isCurrentUser);
    return idx >= 0 ? idx + 1 : 0;
  }, [getStandings, state.user.league]);

  const isTodayRestDay = isProtectedRestDay(
    todayStr,
    state.residence.restDays,
    state.user.restModeToday
  );

  if (screen === 'welcome') {
    return (
      <>
      {!cloudMode&&<PwaPanel market={state.user.market} storageOk={storageOk} beforeUpdate={persistCurrent}/>}
      <WelcomeScreen
        market={state.user.market}
        onChangeMarket={handleChangeMarket}
        onStartOnboarding={() => setScreen('onboarding')}
        onSignInDemo={handleSignInDemo}
      />
      </>
    );
  }

  if (screen === 'onboarding') {
    return (
      <>
      {!cloudMode&&<PwaPanel market={state.user.market} storageOk={storageOk} beforeUpdate={persistCurrent}/>}
      <OnboardingWizard
        market={state.user.market}
        initialConfig={state.residence}
        onComplete={handleCompleteOnboarding}
        onBackToWelcome={() => setScreen(cloudMode?'home':'welcome')}
      />
      </>
    );
  }

  return (
    <>
      <AppShell
        activeScreen={screen}
        onNavigate={(target)=>setScreen(target==='admin'&&!canUseDemoAdmin(state)?'home':target)}
        demoAdminAvailable={canUseDemoAdmin(state)}
        user={state.user}
        market={state.user.market}
        gamificationSettings={state.gamificationSettings}
        onChangeMarket={handleChangeMarket}
        notifications={state.notifications}
        onMarkAllNotificationsRead={() =>
          setState((prev) => ({
            ...prev,
            notifications: prev.notifications.map((n) => ({ ...n, read: true })),
          }))
        }
      >
        {!cloudMode&&<PwaPanel market={state.user.market} storageOk={storageOk} beforeUpdate={persistCurrent}/>}
        {screen === 'home' && (
          <HomeScreen
            market={state.user.market}
            todayStr={todayStr}
            user={state.user}
            tasks={state.tasks}
            challenges={state.challenges}
            participations={state.userChallengeParticipations}
            appStateForChallengeSync={state}
            rankingPosition={userRankingPos}
            restDays={state.residence.restDays}
            isTodayRestDay={isTodayRestDay}
            onToggleTask={(id) => handleToggleTask(id, todayStr)}
            onToggleChallengeMission={handleToggleChallengeMission}
            onNavigate={setScreen}
            onChangeMarket={handleChangeMarket}
          />
        )}

        {screen === 'routine' && (
          <RoutineCalendarScreen
            market={state.user.market}
            todayStr={todayStr}
            rooms={state.rooms}
            tasks={state.tasks}
            appStateForChallengeSync={state}
            dailyMinutesBudget={state.residence.dailyMinutes}
            restDays={state.residence.restDays}
            restModeToday={state.user.restModeToday}
            onToggleTask={handleToggleTask}
            onToggleChallengeMission={handleToggleChallengeMission}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onToggleRestMode={handleToggleRestMode}
            onReorganizeOverdue={handleReorganizeOverdue}
            onNavigate={setScreen}
          />
        )}

        {screen === 'rooms' && (
          <RoomsScreen
            market={state.user.market}
            todayStr={todayStr}
            rooms={state.rooms}
            tasks={state.tasks}
            onToggleTask={handleToggleTask}
            onAddRoom={handleAddRoom}
          />
        )}

        {screen === 'challenges' && (
          <ChallengesScreen
            market={state.user.market}
            todayLocal={todayStr}
            missionXp={state.gamificationSettings.xp.challengeMissionComplete}
            templates={state.challengeTemplates.filter(tpl => state.demoMode || (!tpl.isCollective && !tpl.isDemoOnly))}
            participations={state.userChallengeParticipations.filter(p => state.demoMode || (!p.snapshot.isCollective && !p.snapshot.isDemoOnly))}
            completions={state.challengeCompletions}
            badges={state.badges}
            residence={state.residence}
            rooms={state.rooms}
            tasks={state.tasks}
            restModeToday={state.user.restModeToday}
            activeCelebration={activeCelebration}
            onDismissCelebration={() => setActiveCelebration(null)}
            onShowCelebration={(rec) => setActiveCelebration(rec)}
            onStartChallenge={handleStartChallenge}
            onPauseChallenge={handlePauseChallenge}
            onResumeChallenge={handleResumeChallenge}
            onToggleMission={handleToggleChallengeMission}
            onSwapMission={handleSwapChallengeMission}
            onCompleteDay={handleCompleteChallengeDay}
          />
        )}

        {screen === 'ranking' && (
          <RankingScreen
            market={state.user.market}
            currentLeague={state.user.league}
            standingsByLeagueAndScope={getStandings}
            virtualParticipantsEnabled={state.virtualParticipantsEnabled}
            publicRanking={state.user.privacyPublicRanking}
            demoMode={!!state.demoMode}
          />
        )}

        {screen === 'family' && (
          <FamilyScreen
            market={state.user.market}
            family={normalizeFamily(state).family}
            tasks={state.tasks}
            today={todayStr}
            onToggleTask={handleToggleTask}
            onRemoveMember={handleRemoveFamilyMember}
            onRenameMember={handleRenameFamilyMember}
            onUpdateGoal={handleFamilyGoal}
            onAddMember={handleAddFamilyMember}
            onAssignTaskMember={handleAssignTaskMember}
          />
        )}

        {screen === 'shopping' && (
          <ShoppingScreen
            market={state.user.market}
            supplies={state.supplies}
            onAddSupply={handleAddSupply}
            onUpdateStock={handleUpdateStock}
            onToggleShoppingList={handleToggleShoppingList}
            onTogglePurchased={handleTogglePurchased}
          />
        )}

        {screen === 'library' && <LibraryScreen market={state.user.market} hiddenGuideIds={state.demoMode?state.hiddenLibraryGuideIds:undefined} />}

        {screen === 'profile' && (
          <ProfileScreen
            market={state.user.market}
            todayStr={todayStr}
            user={state.user}
            badges={state.badges}
            achievementProgress={getAchievementProgress(state)}
            tasks={state.tasks}
            restDays={state.residence.restDays}
            participations={state.userChallengeParticipations}
            xpHistory={state.xpHistory}
            userLevel={state.userLevel}
            streakHistory={state.streakHistory}
            wallet={state.wallet}
            coinTransactions={state.coinTransactions}
            gamificationSettings={state.gamificationSettings}
            onUpdateProfile={(patch: Partial<UserProfile>) =>
              setState((prev) => ({
                ...prev,
                user: { ...prev.user, ...patch, ...(cloudMode?{id:prev.user.id,email:prev.user.email,isAdminMode:false,hasSignedInDemo:false,privacyPublicRanking:false}:{}) },
              }))
            }
            onRedoOnboarding={() => setScreen('onboarding')}
            onResetFreshUser={cloudMode?undefined:() => {
              const reset = state.demoMode ? appRepository.load(state.user.market, false, false) : appRepository.reset(state.user.market, false);
              stateRef.current = reset;
              setState(reset);
              setActiveCelebration(null);
              setLevelUpModal(null);
              setNewAchievements([]);
              triggerReward(t(stateRef.current.user.market, 'toast.reset'));
            }}
            onLoadDemoMode={cloudMode?undefined:() => {
              const demo = appRepository.reset(state.user.market, true);
              stateRef.current = demo;
              setState(demo);
              setActiveCelebration(null);
              setLevelUpModal(null);
              setNewAchievements([]);
              triggerReward(t(stateRef.current.user.market, 'toast.demo'));
            }}
          />
        )}

        {screen === 'plans' && (
          <PlansScreen
            market={state.user.market}
            marketPrices={state.marketPrices}
            payments={state.payments}
            onChangeMarket={handleChangeMarket}
            onCreatePendingPayment={handleCreatePendingPayment}
          />
        )}

        {screen === 'admin' && (
          <AdminScreen
            state={state}
            onToggleVirtualParticipants={(enabled) =>
              setState(prev=>applyDemoAdminChange(prev,'bots',s=>({...s,virtualParticipantsEnabled:enabled})))
            }
            onSetSimulatedRealUsersCount={(count) =>
              setState(prev=>applyDemoAdminChange(prev,'simulation',s=>Number.isInteger(count)&&count>=1&&count<=30?({...s,realUsersCount:count}):s))
            }
            onUpdateMarketPrice={(mSlug, newAmount) =>
              setState((prev) => applyDemoAdminChange(prev,'price',prev=>validMarketPrice(newAmount)?({
                ...prev,
                marketPrices: {
                  ...prev.marketPrices,
                  [mSlug]: {
                    ...prev.marketPrices[mSlug],
                    priceAmount: newAmount,
                    formattedPrice: formatCurrencyForMarket(newAmount, mSlug),
                  },
                },
              }):prev))
            }
            onToggleGuide={id=>setState(prev=>toggleDemoGuide(prev,id,LIBRARY_GUIDES.map(g=>g.id)))}
            onUpdateGamificationSettings={(gamificationSettings: GamificationSettings) =>
              setState((prev) => applyDemoAdminChange(prev,'gamification',prev=>{
                if(!validGamification(gamificationSettings))return prev;
                const recalculated = createUserLevelState(
                  prev.user.xp,
                  gamificationSettings,
                  prev.userLevel
                );
                return {
                  ...prev,
                  gamificationSettings,
                  userLevel: recalculated.userLevel,
                  xpConfig: {
                    taskComplete: gamificationSettings.xp.taskComplete,
                    deepTaskComplete: gamificationSettings.xp.deepTaskComplete,
                    roomComplete: gamificationSettings.xp.roomComplete,
                    dailyRoutineComplete: gamificationSettings.xp.dailyRoutineComplete,
                    challengeMissionComplete: gamificationSettings.xp.challengeMissionComplete,
                    sevenDayStreak: gamificationSettings.xp.sevenDayStreak,
                    thirtyDayChallenge: gamificationSettings.xp.thirtyDayChallenge,
                  },
                };
              }))
            }
            onSaveChallengeTemplate={(template: ChallengeTemplate) => {
              setState((prev) => applyDemoAdminChange(prev,'challenge-save',prev=>{
                const exists = prev.challengeTemplates.some((t) => t.id === template.id);
                const nextTemplates = exists
                  ? prev.challengeTemplates.map((t) => (t.id === template.id ? template : t))
                  : [...prev.challengeTemplates, template];
                return reconcileAchievements({
                  ...prev,
                  challengeTemplates: nextTemplates,
                  challenges: buildLegacyChallengesView(
                    nextTemplates,
                    prev.userChallengeParticipations,
                    prev.user.market
                  ),
                },todayStr,false);
              }));
              if(canUseDemoAdmin(stateRef.current))triggerReward(t(stateRef.current.user.market, 'toast.challengeSaved'));
            }}
            onToggleChallengeTemplateActive={(templateId: string) => {
              setState((prev) => applyDemoAdminChange(prev,'challenge-status',prev=>{
                const nextTemplates = prev.challengeTemplates.map((t) =>
                  t.id === templateId ? { ...t, isActive: !t.isActive } : t
                );
                return {
                  ...prev,
                  challengeTemplates: nextTemplates,
                  challenges: buildLegacyChallengesView(
                    nextTemplates,
                    prev.userChallengeParticipations,
                    prev.user.market
                  ),
                };
              }));
            }}
          />
        )}
      </AppShell>

      <LevelUpCelebrationModal
        market={state.user.market}
        data={levelUpModal}
        animationsEnabled={state.user.animationsEnabled && state.gamificationSettings.animationsEnabled}
        onClose={() => setLevelUpModal(null)}
      />

      <AnimatePresence>
        {newAchievements.length>0&&!levelUpModal&&!(screen==='challenges'&&activeCelebration)&&(
          <motion.div role="status" initial={state.user.animationsEnabled&&state.gamificationSettings.animationsEnabled?{opacity:0,y:-16,scale:0.95}:{opacity:1}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0}} className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm bg-[#FFFDF9] border-2 border-[#C8D9B8] shadow-xl rounded-3xl p-4 flex gap-3 items-center">
            <AchievementBadge badge={newAchievements[0]} unlocked large/>
            <div className="flex-1"><p className="text-xs font-bold text-[#4E6E35]">{t(state.user.market,'ach.new')}</p><p className="font-extrabold text-[#243924]">{newAchievements[0].localizedTitle?.[state.user.market]||t(state.user.market,newAchievements[0].titleKey)}</p>{newAchievements.length>1&&<p className="text-xs text-[#556352]">{t(state.user.market,'ach.more',{count:newAchievements.length-1})}</p>}<button type="button" onClick={()=>{setNewAchievements([]);setScreen('profile');}} className="text-xs font-bold text-[#4E6E35] underline mt-1">{t(state.user.market,'profile.myMedals')}</button></div>
            <button type="button" aria-label={t(state.user.market,'common.close')} className="text-[#556352] self-start p-2" onClick={()=>setNewAchievements([])}>×</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reward Celebration Toast */}
      <AnimatePresence>
        {rewardToast && (
          <motion.div
            initial={
              state.user.animationsEnabled && state.gamificationSettings.animationsEnabled
                ? { opacity: 0, y: 20, scale: 0.96 }
                : { opacity: 1 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#4E6E35] text-white text-xs font-extrabold shadow-lg no-print"
          >
            <Sparkles className="w-4 h-4 text-[#FBEAD6]" />
            <span>{rewardToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
