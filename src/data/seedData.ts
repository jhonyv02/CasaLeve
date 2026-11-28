import {createFamilyOwner} from '../core/family';
import {ACHIEVEMENTS} from '../core/achievementCatalog';
import type {
  AppState,
  Badge,
  CoinTransaction,
  MarketSlug,
  NotificationItem,
  ResidenceConfig,
  SupplyProduct,
  UserChallengeParticipation,
  XpTransaction,
} from '../core/types';
import {buildLegacyChallengesView} from '../core/challenges';
import {DEFAULT_MARKET_PRICING} from '../core/i18n';
import {
  createUserLevelState,
  DEFAULT_GAMIFICATION_SETTINGS,
  DEFAULT_STREAK_HISTORY,
  DEFAULT_WALLET_STATE,
  DEFAULT_XP_CONFIG,
  getIsoWeekKey,
} from '../core/gamification';
import {generatePersonalizedRoutine, getDateOffset} from '../core/routineEngine';
import {INITIAL_CHALLENGE_TEMPLATES} from './challengesCatalog';

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const INITIAL_BADGES: Badge[] = ACHIEVEMENTS.map(({id,titleKey,descriptionKey,icon,accent})=>({id,titleKey,descriptionKey,icon,accent}));

export function buildDemoChallengeParticipations(today: string): UserChallengeParticipation[] {
  const tpl30 = INITIAL_CHALLENGE_TEMPLATES.find((t) => t.id === 'ch-30-days');
  const tpl7 = INITIAL_CHALLENGE_TEMPLATES.find((t) => t.id === 'ch-7-days');
  const list: UserChallengeParticipation[] = [];

  if (tpl30) {
    const completedDayDates: Record<number, string> = {};
    const completedMissionIdsByDay: Record<number, string[]> = {};
    for (let d = 1; d <= 7; d++) {
      completedDayDates[d] = getDateOffset(today, -(8 - d));
      const dayPlan = tpl30.days.find((dp) => dp.dayNumber === d);
      completedMissionIdsByDay[d] = dayPlan ? dayPlan.missions.map((m) => m.id) : [];
    }
    list.push({
      id: 'demo-part-ch-30-days',
      templateId: tpl30.id,
      templateVersion: tpl30.version,
      status: 'active',
      startedDate: getDateOffset(today, -7),
      lastCompletedDate: getDateOffset(today, -1),
      currentDay: 8,
      completedDays: [1, 2, 3, 4, 5, 6, 7],
      completedDayDates,
      completedMissionIdsByDay,
      swappedMissionsByDay: {},
      finalRewardClaimed: false,
      snapshot: {
        title: tpl30.title,
        description: tpl30.description,
        durationDays: tpl30.durationDays,
        difficulty: tpl30.difficulty,
        estimatedDailyMinutes: tpl30.estimatedDailyMinutes,
        xpReward: tpl30.xpReward,
        badgeId: tpl30.badgeId,
        illustrationId: tpl30.illustrationId,
        accent: tpl30.accent,
        isCollective: tpl30.isCollective,
        isDemoOnly: tpl30.isDemoOnly,
        days: tpl30.days,
      },
    });
  }

  if (tpl7) {
    const completedDayDates: Record<number, string> = {};
    const completedMissionIdsByDay: Record<number, string[]> = {};
    for (let d = 1; d <= 3; d++) {
      completedDayDates[d] = getDateOffset(today, -(4 - d));
      const dayPlan = tpl7.days.find((dp) => dp.dayNumber === d);
      completedMissionIdsByDay[d] = dayPlan ? dayPlan.missions.map((m) => m.id) : [];
    }
    list.push({
      id: 'demo-part-ch-7-days',
      templateId: tpl7.id,
      templateVersion: tpl7.version,
      status: 'active',
      startedDate: getDateOffset(today, -3),
      lastCompletedDate: getDateOffset(today, -1),
      currentDay: 4,
      completedDays: [1, 2, 3],
      completedDayDates,
      completedMissionIdsByDay,
      swappedMissionsByDay: {},
      finalRewardClaimed: false,
      snapshot: {
        title: tpl7.title,
        description: tpl7.description,
        durationDays: tpl7.durationDays,
        difficulty: tpl7.difficulty,
        estimatedDailyMinutes: tpl7.estimatedDailyMinutes,
        xpReward: tpl7.xpReward,
        badgeId: tpl7.badgeId,
        illustrationId: tpl7.illustrationId,
        accent: tpl7.accent,
        isCollective: tpl7.isCollective,
        isDemoOnly: tpl7.isDemoOnly,
        days: tpl7.days,
      },
    });
  }

  return list;
}


export const INITIAL_SUPPLIES: SupplyProduct[] = [
  { id: 'sup-1', name: 'Detergente neutro', category: 'kitchen', stockLevel: 'ok', quantityText: '2 frascos', inShoppingList: false, purchased: false, sharedWithFamily: true },
  { id: 'sup-2', name: 'Desinfetante lavanda', category: 'bathroom', stockLevel: 'low', quantityText: '1/4 restante', inShoppingList: true, purchased: false, sharedWithFamily: true },
  { id: 'sup-3', name: 'Sabão líquido para roupas', category: 'laundry', stockLevel: 'out', quantityText: 'Acabou', inShoppingList: true, purchased: false, sharedWithFamily: true },
  { id: 'sup-4', name: 'Panos de microfibra', category: 'general', stockLevel: 'ok', quantityText: '4 unidades', inShoppingList: false, purchased: false, sharedWithFamily: true },
  { id: 'sup-5', name: 'Álcool 70% multiuso', category: 'general', stockLevel: 'low', quantityText: 'Finalizando', inShoppingList: true, purchased: false, sharedWithFamily: true },
  { id: 'sup-6', name: 'Sacos de lixo 30L', category: 'kitchen', stockLevel: 'ok', quantityText: '1 rolo', inShoppingList: false, purchased: false, sharedWithFamily: true },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    titleKey: 'notif.1.title',
    bodyKey: 'notif.1.body',
    createdAt: new Date().toISOString(),
    read: false,
    type: 'nudge',
  },
  {
    id: 'n-2',
    titleKey: 'notif.2.title',
    bodyKey: 'notif.2.body',
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
    read: false,
    type: 'challenge',
  },
  {
    id: 'n-3',
    titleKey: 'notif.3.title',
    bodyKey: 'notif.3.body',
    createdAt: new Date(Date.now() - 86400_000).toISOString(),
    read: true,
    type: 'league',
  },
];

export interface LibraryGuide {
  id: string;
  category: string;
  title: string;
  readTime: string;
  summary: string;
  steps: string[];
  safetyTip: string;
}

export const LIBRARY_GUIDES: LibraryGuide[] = [
  {
    id: 'lib-1',
    category: 'Dicas profissionais',
    title: 'Regra de cima para baixo e de dentro para fora',
    readTime: '3 min',
    summary: 'Evite retrabalho começando sempre por superfícies altas antes de limpar pisos e tapetes.',
    steps: [
      'Recolha objetos fora do lugar com uma cesta portátil.',
      'Limpe bancadas, mesas e prateleiras de cima para baixo.',
      'Finalize com aspirador ou vassoura e pano úmido.',
    ],
    safetyTip: 'Nunca misture água sanitária com amônia, vinagre ou álcool — use sempre um produto por vez com boa ventilação.',
  },
  {
    id: 'lib-2',
    category: 'Por ambientes',
    title: 'Reset noturno da cozinha em 10 minutos',
    readTime: '4 min',
    summary: 'Acordar com a pia vazia transforma a energia da manhã inteira.',
    steps: [
      'Enxágue ou acomode a louça na lava-louças.',
      'Passe pano com detergente neutro na pia e fogão.',
      'Retire o lixo orgânico se estiver cheio.',
    ],
    safetyTip: 'Use detergente neutro em pedras naturais (granito/mármore) para não manchar.',
  },
  {
    id: 'lib-3',
    category: 'Limpeza rápida',
    title: 'Método 15 minutos antes de visitas',
    readTime: '3 min',
    summary: 'Foque nos três pontos de maior impacto visual: entrada, sala e lavabo.',
    steps: [
      'Alinhe almofadas e dobre mantas do sofá (3 min).',
      'Guarde sapatos e correspondências em uma bandeja (4 min).',
      'Higienize pia, espelho e troque a toalha de rosto do lavabo (8 min).',
    ],
    safetyTip: 'Mantenha panos separados por cores para banheiro e cozinha.',
  },
  {
    id: 'lib-4',
    category: 'Guarda-roupa',
    title: 'Dobra vertical que economiza espaço',
    readTime: '5 min',
    summary: 'Veja todas as peças de uma só vez sem bagunçar a pilha ao pegar uma camiseta.',
    steps: [
      'Agrupe por categoria: camisetas, calças, roupas de casa.',
      'Dobre em retângulos compactos que fiquem em pé.',
      'Use colmeias ou caixas organizadoras para peças íntimas e meias.',
    ],
    safetyTip: 'Evite sacos plásticos fechados por meses para prevenir umidade.',
  },
  {
    id: 'lib-5',
    category: 'Cuidados mensais',
    title: 'Checklist mensal de manutenção silenciosa',
    readTime: '4 min',
    summary: 'Pequenos cuidados que evitam problemas caros e acúmulo escondido.',
    steps: [
      'Limpar filtro da máquina de lavar e borracha da porta.',
      'Conferir validade de itens da despensa e geladeira.',
      'Passar pano seco em rodapés e telas de janelas.',
    ],
    safetyTip: 'Sempre desligue eletrodomésticos da tomada antes de limpar partes internas.',
  },
  {
    id: 'lib-6',
    category: 'Limpeza sazonal',
    title: 'Troca de estação sem estresse',
    readTime: '5 min',
    summary: 'Areje cobertores, revise casacos e doe o que não serviu nesta temporada.',
    steps: [
      'Lave e seque bem roupas de cama pesadas antes de guardar.',
      'Faça triagem de 15 minutos nas prateleiras altas.',
      'Limpe filtros de ar-condicionado ou pás de ventilador.',
    ],
    safetyTip: 'Deixe os ambientes ventilados durante toda a limpeza sazonal.',
  },
  {
    id: 'lib-7',
    category: 'Lavanderia',
    title: 'Ciclo leve de roupas sem pilhas acumuladas',
    readTime: '3 min',
    summary: 'Divida por dias da semana (toalhas, cama, roupas do dia) em vez de juntar tudo no sábado.',
    steps: [
      'Separe cestos por cores ou tipo de tecido.',
      'Respeite a dosagem recomendada de sabão para não endurecer fibras.',
      'Recolha e dobre assim que secar.',
    ],
    safetyTip: 'Armazene sabão e alvejantes em prateleiras altas, longe de crianças e pets.',
  },
  {
    id: 'lib-8',
    category: 'Métodos japoneses',
    title: 'Princípios de Kaizen e Dan-Sha-Ri no lar',
    readTime: '5 min',
    summary: 'Melhora contínua de 1% ao dia e desapego consciente do que não traz leveza.',
    steps: [
      'Cada objeto deve ter uma casa fixa e fácil de alcançar.',
      'Antes de comprar algo novo, libere espaço de um item antigo.',
      'Pratique 5 minutos diários no mesmo horário para criar automatismo.',
    ],
    safetyTip: 'Prefira produtos suaves e biodegradáveis sempre que possível.',
  },
  {
    id: 'lib-9',
    category: 'Checklist imprimível',
    title: 'Folha semanal da geladeira (Família)',
    readTime: 'Imprimir / PDF',
    summary: 'Checklist pronto para imprimir, colocar na porta da geladeira e envolver toda a casa.',
    steps: [
      'Segunda: Cozinha & Despensa leve',
      'Terça: Quartos & Roupas',
      'Quarta: Banheiros express',
      'Quinta: Sala & Área comum',
      'Sexta: Lavanderia & Lixo reciclável',
    ],
    safetyTip: 'Use o botão Imprimir / Exportar PDF abaixo para gerar uma folha limpa.',
  },
  {
    id: 'lib-10',
    category: 'Planejamento anual',
    title: 'Calendário doméstico dos 12 meses',
    readTime: '6 min',
    summary: 'Distribua tarefas grandes uma vez por mês para nunca enfrentar faxinas exaustivas.',
    steps: [
      'Jan–Mar: Despensa, documentos e área externa.',
      'Abr–Jun: Guarda-roupas de inverno, cortinas e colchões.',
      'Jul–Set: Armários da cozinha, livros e escritório.',
      'Out–Dez: Vidros, estofados e preparação para festas.',
    ],
    safetyTip: 'Respeite seus dias de descanso — constância vale mais que intensidade.',
  },
];

export function createInitialAppState(
  market: MarketSlug = 'br',
  skipOnboarding = false,
  demoMode = false
): AppState {
  const today = getTodayIso();
  const residence: ResidenceConfig = {
    residenceType: 'apartment',
    bedrooms: 2,
    bathrooms: 1,
    extraRooms: ['office'],
    householdSize: 3,
    hasChildren: true,
    hasPets: true,
    dailyMinutes: 20,
    restDays: ['sat', 'sun'],
    hardRooms: ['kitchen'],
    mainGoal: 'habit',
  };

  const { rooms, tasks } = generatePersonalizedRoutine(residence, today);
  const enrichedTasks = demoMode
    ? tasks.map((t) => {
        if (t.id === 't-make-beds' || t.id === 't-clean-sink') {
          return { ...t, scheduledDate: today, completedDates: [today] };
        }
        if (t.id === 't-tidy-counter') {
          return { ...t, scheduledDate: today, completedDates: [] };
        }
        return t;
      })
    : tasks;

  const participations = demoMode ? buildDemoChallengeParticipations(today) : [];
  const unlockedBadgeIds = demoMode
    ? ['b-routine30', 'b-streak7', 'b-kitchen', 'b-bedroom', 'b-org-extra']
    : [];
  const badges = INITIAL_BADGES.map((b) =>
    unlockedBadgeIds.includes(b.id) ? { ...b, unlockedAt: getDateOffset(today, -2) } : { ...b }
  );

  const currentWeekKey = getIsoWeekKey(today);
  const demoXp = 1240;
  const demoCompletedDates = demoMode
    ? Array.from({ length: 7 }, (_, i) => getDateOffset(today, -(7 - i)))
    : [];

  const demoXpHistory: XpTransaction[] = demoMode
    ? [
        {
          id: 'xp-seed-d6',
          reason: 'daily_routine',
          amount: 100,
          competitiveAmount: 100,
          referenceId: getDateOffset(today, -6),
          dateKey: getDateOffset(today, -6),
          createdAt: new Date(Date.now() - 6 * 86400_000).toISOString(),
        },
        {
          id: 'xp-seed-d5',
          reason: 'room',
          amount: 50,
          competitiveAmount: 50,
          referenceId: 'room-kitchen',
          dateKey: getDateOffset(today, -5),
          createdAt: new Date(Date.now() - 5 * 86400_000).toISOString(),
        },
        {
          id: 'xp-seed-d4',
          reason: 'streak_milestone',
          amount: 50,
          competitiveAmount: 50,
          referenceId: 'streak-3',
          dateKey: getDateOffset(today, -4),
          createdAt: new Date(Date.now() - 4 * 86400_000).toISOString(),
        },
        {
          id: 'xp-seed-d3',
          reason: 'deep_task',
          amount: 20,
          competitiveAmount: 20,
          referenceId: 't-scrub-shower',
          dateKey: getDateOffset(today, -3),
          createdAt: new Date(Date.now() - 3 * 86400_000).toISOString(),
        },
        {
          id: 'xp-seed-d2',
          reason: 'challenge',
          amount: 25,
          competitiveAmount: 25,
          referenceId: 'ch-30-days:day6:o30-d6-m1',
          dateKey: getDateOffset(today, -2),
          createdAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
        },
        {
          id: 'xp-seed-d1',
          reason: 'daily_routine',
          amount: 100,
          competitiveAmount: 100,
          referenceId: getDateOffset(today, -1),
          dateKey: getDateOffset(today, -1),
          createdAt: new Date(Date.now() - 86400_000).toISOString(),
        },
        {
          id: 'xp-seed-streak7',
          reason: 'streak_7',
          amount: 300,
          competitiveAmount: 300,
          referenceId: 'streak-7',
          dateKey: getDateOffset(today, -1),
          createdAt: new Date(Date.now() - 86400_000).toISOString(),
        },
        {
          id: 'xp-seed-d0-1',
          reason: 'task',
          amount: 10,
          competitiveAmount: 10,
          referenceId: 't-make-beds',
          dateKey: today,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'xp-seed-d0-2',
          reason: 'task',
          amount: 10,
          competitiveAmount: 10,
          referenceId: 't-clean-sink',
          dateKey: today,
          createdAt: new Date().toISOString(),
        },
      ]
    : [];

  const demoCoins: CoinTransaction[] = demoMode
    ? [
        {
          id: 'coin-seed-lvl2',
          reason: 'level_up',
          amount: 25,
          referenceId: 'level-2',
          dateKey: getDateOffset(today, -5),
          createdAt: new Date(Date.now() - 5 * 86400_000).toISOString(),
        },
        {
          id: 'coin-seed-lvl3',
          reason: 'level_up',
          amount: 25,
          referenceId: 'level-3',
          dateKey: getDateOffset(today, -4),
          createdAt: new Date(Date.now() - 4 * 86400_000).toISOString(),
        },
        {
          id: 'coin-seed-lvl4',
          reason: 'level_up',
          amount: 25,
          referenceId: 'level-4',
          dateKey: getDateOffset(today, -2),
          createdAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
        },
        {
          id: 'coin-seed-lvl5',
          reason: 'level_up',
          amount: 25,
          referenceId: 'level-5',
          dateKey: getDateOffset(today, -1),
          createdAt: new Date(Date.now() - 86400_000).toISOString(),
        },
        {
          id: 'coin-seed-ch7',
          reason: 'weekly_challenge',
          amount: 20,
          referenceId: 'ch-kitchen-7',
          dateKey: getDateOffset(today, -2),
          createdAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
        },
        {
          id: 'coin-seed-daily-1',
          reason: 'daily_routine',
          amount: 5,
          referenceId: getDateOffset(today, -1),
          dateKey: getDateOffset(today, -1),
          createdAt: new Date(Date.now() - 86400_000).toISOString(),
        },
      ]
    : [];

  const demoCoinBalance = demoCoins.reduce((sum, c) => sum + c.amount, 0);
  const initialSettings = {
    ...DEFAULT_GAMIFICATION_SETTINGS,
    xp: { ...DEFAULT_GAMIFICATION_SETTINGS.xp },
    streakMilestones: { ...DEFAULT_GAMIFICATION_SETTINGS.streakMilestones },
    coins: { ...DEFAULT_GAMIFICATION_SETTINGS.coins },
    levelDefinitions: DEFAULT_GAMIFICATION_SETTINGS.levelDefinitions.map((d) => ({ ...d })),
  };
  const { userLevel } = createUserLevelState(demoMode ? demoXp : 0, initialSettings);

  return {
    demoMode,
    user: {
      id: 'user-ana',
      name: 'Ana',
      email: 'ana@casaleve.demo',
      avatarUrl: '/src/assets/images/avatar_ana_1795822594063.jpg',
      market,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo',
      xp: demoMode ? demoXp : 0,
      weeklyXp: demoMode ? 1480 : 0,
      monthlyXp: demoMode ? 3820 : 0,
      streakDays: demoMode ? 7 : 0,
      bestStreakDays: demoMode ? 12 : 0,
      coins: demoMode ? demoCoinBalance : 0,
      currentWeekKey,
      currentMonthKey: today.slice(0, 7),
      restModeToday: false,
      league: 'silver',
      onboardingCompleted: skipOnboarding,
      isAdminMode: false,
      notificationsEnabled: true,
      quietHoursEnabled: true,
      privacyPublicRanking: true,
      soundEnabled: true,
      soundVolume: 0.75,
      vibrationEnabled: true,
      animationsEnabled: true,
      hasSignedInDemo: demoMode,
      unlockedBadgeIds,
      monthlyActiveDays: demoMode ? Array.from({ length: 20 }, (_, i) => i + 1) : [],
      playedSoundEventKeys: [],
    },
    residence,
    rooms,
    tasks: enrichedTasks,
    xpConfig: { ...DEFAULT_XP_CONFIG },
    gamificationSettings: initialSettings,
    xpHistory: demoXpHistory,
    userLevel,
    streakHistory: demoMode
      ? {
          currentStreak: 7,
          bestStreak: 12,
          completedDates: demoCompletedDates,
          restDatesProtected: [],
          awardedMilestones: [3, 7],
        }
      : { ...DEFAULT_STREAK_HISTORY, completedDates: [], restDatesProtected: [], awardedMilestones: [] },
    wallet: demoMode
      ? {
          balance: demoCoinBalance,
          totalEarned: demoCoinBalance,
          totalSpent: 0,
          unlockablesReady: DEFAULT_WALLET_STATE.unlockablesReady.map((u) => ({
            ...u,
            unlockedIds: [],
          })),
        }
      : {
          ...DEFAULT_WALLET_STATE,
          unlockablesReady: DEFAULT_WALLET_STATE.unlockablesReady.map((u) => ({
            ...u,
            unlockedIds: [],
          })),
        },
    coinTransactions: demoCoins,
    challengeTemplates: INITIAL_CHALLENGE_TEMPLATES,
    userChallengeParticipations: participations,
    challengeCompletions: [],
    challenges: buildLegacyChallengesView(INITIAL_CHALLENGE_TEMPLATES, participations, market),
    badges,
    family: {
      id: 'fam-1',
      name: 'Nossa Casa',
      inviteCode: '',
      weeklyGoalTasks: 12,
      weeklyCompletedTasks: 0,
      collectiveReward: '',
      completions: [],
      members: demoMode ? [
        {
          id: 'm-ana',
          name: 'Ana',
          role: 'admin',
          avatarUrl: '/src/assets/images/avatar_ana_1795822594063.jpg',
          avatarInitials: 'AN',
          avatarBg: '#DCE8CE',
          isPrivateChild: false,
          assignedTasksCount: 3,
          completedTasksCount: demoMode ? 3 : 0,
          statusTagKey: 'Conquista da semana!',
        },
        {
          id: 'm-joao',
          name: 'João',
          role: 'member',
          avatarInitials: 'JO',
          avatarBg: '#FBEAD6',
          isPrivateChild: false,
          assignedTasksCount: 4,
          completedTasksCount: demoMode ? 3 : 0,
          statusTagKey: 'Rotina em dia!',
        },
        {
          id: 'm-carlos',
          name: 'Carlos',
          role: 'child',
          avatarInitials: 'CA',
          avatarBg: '#E7EFE0',
          isPrivateChild: true,
          assignedTasksCount: 2,
          completedTasksCount: demoMode ? 1 : 0,
          statusTagKey: 'Ótimo esforço!',
        },
      ] : [createFamilyOwner('Ana')],
    },
    supplies: INITIAL_SUPPLIES,
    notifications: demoMode ? INITIAL_NOTIFICATIONS : [],
    marketPrices: DEFAULT_MARKET_PRICING,
    payments: [
      {
        id: 'pay-demo-pending',
        market: 'br',
        amount: 29.9,
        currency: 'BRL',
        gateway: 'Cakto',
        status: 'pending_integration',
        createdAt: new Date().toISOString(),
        note: 'Demonstração: Cakto; checkout e webhook pendentes.',
      },
    ],
    virtualParticipantsEnabled: true,
    realUsersCount: 1,
    offlineQueue: [],
  };
}

