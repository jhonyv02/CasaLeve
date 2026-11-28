export type MarketSlug = 'br' | 'de' | 'es' | 'mx' | 'us';
export type LocaleCode = 'pt-BR' | 'de-DE' | 'es-ES' | 'es-MX' | 'en-US';
export type CurrencyCode = 'BRL' | 'EUR' | 'MXN' | 'USD';

export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type ScreenId =
  | 'welcome'
  | 'onboarding'
  | 'home'
  | 'routine'
  | 'rooms'
  | 'challenges'
  | 'ranking'
  | 'family'
  | 'shopping'
  | 'library'
  | 'profile'
  | 'plans'
  | 'admin';

export type ResidenceType = 'apartment' | 'house' | 'studio' | 'shared';
export type DailyMinutesOption = 10 | 15 | 20 | 30 | 45 | 60;
export type MainGoal = 'habit' | 'sparkling' | 'save_time' | 'family_harmony';

export interface ResidenceConfig {
  residenceType: ResidenceType;
  bedrooms: number;
  bathrooms: number;
  extraRooms: RoomType[];
  householdSize: number;
  hasChildren: boolean;
  hasPets: boolean;
  dailyMinutes: DailyMinutesOption;
  restDays: DayOfWeek[];
  hardRooms: RoomType[];
  mainGoal: MainGoal;
}

export type RoomType =
  | 'kitchen'
  | 'bathroom'
  | 'bedroom'
  | 'living_room'
  | 'laundry'
  | 'office'
  | 'garage'
  | 'outdoor'
  | 'custom';

export interface Room {
  id: string;
  type: RoomType;
  nameKey?: string;
  customName?: string;
  icon: string;
  accent: 'sage' | 'peach';
  estimatedMinutes: number;
}

export type TaskFrequency = 'daily' | 'weekly' | 'deep' | 'organization';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskRecurrence = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'once';

export interface CleaningTask {
  id: string;
  roomId: string;
  titleKey?: string;
  customTitle?: string;
  frequency: TaskFrequency;
  recurrence: TaskRecurrence;
  priority: TaskPriority;
  estimatedMinutes: number;
  scheduledDate: string; // YYYY-MM-DD
  scheduledDay: DayOfWeek;
  reminderTime?: string;
  completedDates: string[]; // YYYY-MM-DD[]
  assignedMemberId?: string;
  iconType: 'bed' | 'sink' | 'jars' | 'broom' | 'fridge' | 'bath' | 'sofa' | 'washer' | 'trash' | 'microwave' | 'desk' | 'plant';
}

export interface XpConfig {
  taskComplete: number;
  deepTaskComplete?: number;
  roomComplete: number;
  dailyRoutineComplete: number;
  challengeMissionComplete?: number;
  sevenDayStreak: number;
  thirtyDayChallenge: number;
}

export interface XpTransaction {
  id: string;
  reason:
    | 'task'
    | 'deep_task'
    | 'custom_task'
    | 'room'
    | 'daily_routine'
    | 'streak_7'
    | 'streak_milestone'
    | 'challenge_30'
    | 'challenge'
    | 'family';
  amount: number;
  competitiveAmount?: number;
  referenceId: string;
  dateKey: string;
  createdAt: string;
}

export interface LevelDefinition {
  level: number;
  minXp: number;
  titleKey: string;
  customTitle?: string;
}

export interface LevelMilestoneRecord {
  level: number;
  titleKey: string;
  reachedAt: string;
}

export interface UserLevelState {
  level: number;
  titleKey: string;
  currentXp: number;
  levelFloorXp: number;
  nextLevelXp: number;
  levelsReached: LevelMilestoneRecord[];
}

export interface StreakHistoryState {
  currentStreak: number;
  bestStreak: number;
  completedDates: string[]; // YYYY-MM-DD
  restDatesProtected: string[]; // YYYY-MM-DD
  awardedMilestones: number[]; // e.g. [3, 7, 15, 30, ...]
}

export type CoinTransactionReason =
  | 'daily_routine'
  | 'weekly_challenge'
  | 'monthly_challenge'
  | 'level_up'
  | 'streak_milestone'
  | 'custom';

export interface CoinTransaction {
  id: string;
  reason: CoinTransactionReason;
  amount: number;
  referenceId: string;
  dateKey: string;
  createdAt: string;
}

export interface WalletUnlockCategoryState {
  category: 'furniture' | 'plants' | 'decor' | 'accessories';
  unlockedIds: string[];
}

export interface UserWalletState {
  balance: number;
  totalEarned: number;
  totalSpent: number;
  unlockablesReady: WalletUnlockCategoryState[];
}

export interface GamificationSettings {
  xp: {
    taskComplete: number;
    deepTaskComplete: number;
    roomComplete: number;
    dailyRoutineComplete: number;
    challengeMissionComplete: number;
    sevenDayStreak: number;
    thirtyDayChallenge: number;
    customTaskXp: number;
  };
  dailyTaskXpCap: number;
  customTaskDailyMaxCount: number;
  dailyCompetitiveXpCap: number;
  streakMilestones: Record<number, number>;
  coins: {
    dailyRoutine: number;
    weeklyChallenge: number;
    monthlyChallenge: number;
    levelUp: number;
  };
  levelDefinitions: LevelDefinition[];
  levelBeyond12Step: number;
  animationsEnabled: boolean;
}

export type LeagueTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'master';

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatarUrl?: string;
  avatarColor: string;
  country: MarketSlug;
  weeklyXp: number;
  monthlyXp: number;
  level: number;
  isVirtual: boolean;
  virtualLabel?: 'bot' | 'demo';
  isCurrentUser?: boolean;
  isFamilyMember?: boolean;
  league: LeagueTier;
}

export type LocalizedText = Record<MarketSlug, string>;

export type ChallengeDifficulty = 'easy' | 'medium' | 'intense';
export type ChallengeCategoryFilter = 'all' | 'mine' | 'available' | 'completed';
export type ChallengeParticipationStatus = 'active' | 'paused' | 'completed';

export interface ChallengeMissionAlternative {
  id: string;
  title: LocalizedText;
  description?: LocalizedText;
  estimatedMinutes: number;
  equivalentTaskKey?: string;
}

export interface ChallengeMissionOption {
  id: string;
  title: LocalizedText;
  description?: LocalizedText;
  estimatedMinutes: number;
  mandatory: boolean;
  requiredRoomType?: RoomType;
  requiresPets?: boolean;
  requiresChildren?: boolean;
  equivalentTaskKey?: string;
  alternatives?: ChallengeMissionAlternative[];
}

export interface ChallengeDayPlan {
  dayNumber: number;
  focusTitle: LocalizedText;
  missions: ChallengeMissionOption[];
}

export interface ChallengeTemplate {
  id: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  durationDays: number;
  difficulty: ChallengeDifficulty;
  estimatedDailyMinutes: number;
  xpReward: number;
  badgeId: string;
  illustrationId:
    | 'house_7'
    | 'clutter_15'
    | 'organize_30'
    | 'kitchen_7'
    | 'wardrobe_7'
    | 'bathroom_7'
    | 'fast_15'
    | 'declutter_10'
    | 'family_week'
    | 'community_week'
    | 'custom';
  accent: 'sage' | 'peach';
  isActive: boolean;
  isCollective: boolean;
  isDemoOnly: boolean;
  version: number;
  days: ChallengeDayPlan[];
}

export interface UserChallengeParticipation {
  id: string;
  templateId: string;
  templateVersion: number;
  status: ChallengeParticipationStatus;
  startedDate: string; // YYYY-MM-DD in user timezone
  lastCompletedDate?: string; // YYYY-MM-DD in user timezone
  currentDay: number; // 1..durationDays
  completedDays: number[];
  completedDayDates: Record<number, string>; // dayNumber -> YYYY-MM-DD
  completedMissionIdsByDay: Record<number, string[]>; // dayNumber -> missionId[]
  swappedMissionsByDay: Record<number, Record<string, string>>; // dayNumber -> { originalMissionId: altId }
  finalRewardClaimed: boolean;
  completedAt?: string;
  /** Snapshot frozen when user starts the challenge so admin template edits never corrupt in-progress runs */
  snapshot: {
    title: LocalizedText;
    description: LocalizedText;
    durationDays: number;
    difficulty: ChallengeDifficulty;
    estimatedDailyMinutes: number;
    xpReward: number;
    badgeId: string;
    illustrationId: ChallengeTemplate['illustrationId'];
    accent: 'sage' | 'peach';
    isCollective: boolean;
    isDemoOnly: boolean;
    days: ChallengeDayPlan[];
  };
}

export interface ChallengeCompletionRecord {
  id: string;
  participationId: string;
  templateId: string;
  title: LocalizedText;
  badgeId: string;
  durationDays: number;
  missionsCompletedCount: number;
  totalXpEarned: number;
  coinsEarned?: number;
  completedDate: string; // YYYY-MM-DD
  completedAt: string;
}

export interface Challenge {
  id: string;
  titleKey?: string;
  customTitle?: string;
  descriptionKey?: string;
  customDescription?: string;
  durationDays: number;
  currentDay: number;
  completedDays: number[];
  xpReward: number;
  badgeId: string;
  icon: string;
  accent: 'sage' | 'peach';
  isActive: boolean;
  isCollective?: boolean;
  tasks: string[];
}

export interface Badge {
  id: string;
  titleKey: string;
  descriptionKey: string;
  icon: string;
  accent: 'sage' | 'peach';
  unlockedAt?: string;
  localizedTitle?: LocalizedText;
}

export interface FamilyMember {
  id: string;
  name: string;
  role: 'admin' | 'member' | 'child';
  avatarUrl?: string;
  avatarInitials: string;
  avatarBg: string;
  isPrivateChild: boolean;
  assignedTasksCount: number;
  completedTasksCount: number;
  statusTagKey: string;
}

export interface FamilyGroup {
  id: string;
  name: string;
  inviteCode: string;
  weeklyGoalTasks: number;
  weeklyCompletedTasks: number;
  collectiveReward: string;
  members: FamilyMember[];
  completions?: {taskId:string; dateKey:string; memberId:string}[];
}

export type StockLevel = 'ok' | 'low' | 'out';

export interface SupplyProduct {
  id: string;
  name: string;
  category: 'kitchen' | 'bathroom' | 'laundry' | 'general';
  stockLevel: StockLevel;
  quantityText: string;
  inShoppingList: boolean;
  purchased: boolean;
  sharedWithFamily: boolean;
}

export interface NotificationItem {
  id: string;
  titleKey: string;
  bodyKey: string;
  params?: Record<string, string | number>;
  createdAt: string;
  read: boolean;
  type: 'nudge' | 'badge' | 'challenge' | 'league' | 'rest' | 'family' | 'level' | 'coins';
}

export interface MarketPricing {
  market: MarketSlug;
  countryName: string;
  languageLabel: string;
  shortFlagLabel: string;
  locale: LocaleCode;
  currency: CurrencyCode;
  priceAmount: number;
  formattedPrice: string;
  gateway: 'Mercado Pago' | 'Cakto';
  gatewayStatus: 'awaiting_credentials';
}

export interface PaymentTransaction {
  id: string;
  market: MarketSlug;
  amount: number;
  currency: CurrencyCode;
  gateway: 'Mercado Pago' | 'Cakto';
  status: 'pending_integration' | 'pending_payment' | 'awaiting_webhook' | 'refunded';
  createdAt: string;
  note: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  market: MarketSlug;
  timezone: string;
  xp: number;
  weeklyXp: number;
  monthlyXp: number;
  streakDays: number;
  bestStreakDays: number;
  coins: number;
  currentWeekKey: string;
  currentMonthKey?: string;
  restModeDate?: string;
  restModeToday: boolean;
  league: LeagueTier;
  onboardingCompleted: boolean;
  isAdminMode: boolean;
  notificationsEnabled: boolean;
  quietHoursEnabled: boolean;
  privacyPublicRanking: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  vibrationEnabled: boolean;
  animationsEnabled: boolean;
  hasSignedInDemo: boolean;
  unlockedBadgeIds: string[];
  monthlyActiveDays: number[];
  playedSoundEventKeys?: string[];
}

export interface OfflineSyncItem {
  dateKey?: string;
  id: string;
  action: string;
  timestamp: string;
  synced: boolean;
}

export interface AppState {
  demoMode?: boolean;
  adminAudit?: import('./admin').AdminAuditEntry[];
  hiddenLibraryGuideIds?: string[];
  user: UserProfile;
  residence: ResidenceConfig;
  rooms: Room[];
  tasks: CleaningTask[];
  xpConfig: XpConfig;
  gamificationSettings: GamificationSettings;
  xpHistory: XpTransaction[];
  userLevel: UserLevelState;
  streakHistory: StreakHistoryState;
  wallet: UserWalletState;
  coinTransactions: CoinTransaction[];
  challengeTemplates: ChallengeTemplate[];
  userChallengeParticipations: UserChallengeParticipation[];
  challengeCompletions: ChallengeCompletionRecord[];
  /** Legacy view field preserved for backwards compatibility */
  challenges: Challenge[];
  badges: Badge[];
  family: FamilyGroup;
  supplies: SupplyProduct[];
  notifications: NotificationItem[];
  marketPrices: Record<MarketSlug, MarketPricing>;
  payments: PaymentTransaction[];
  virtualParticipantsEnabled: boolean;
  realUsersCount: number;
  offlineQueue: OfflineSyncItem[];
}


