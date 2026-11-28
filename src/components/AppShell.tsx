import React, {useState} from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  Globe,
  Home,
  LayoutGrid,
  Shield,
  ShoppingBag,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import {DEFAULT_MARKET_PRICING, countryLabel, formatXp, t} from '../core/i18n';
import {calculateLevel} from '../core/gamification';
import type {MarketSlug, NotificationItem, ScreenId, UserProfile} from '../core/types';
import {CasaLeveMark, CountryFlag} from './CasaLeveLogo';

interface AppShellProps {
  activeScreen: ScreenId;
  demoAdminAvailable?: boolean;
  onNavigate: (screen: ScreenId) => void;
  user: UserProfile;
  market: MarketSlug;
  onChangeMarket: (market: MarketSlug) => void;
  notifications: NotificationItem[];
  onMarkAllNotificationsRead: () => void;
  gamificationSettings?: import('../core/types').GamificationSettings;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeScreen,
  demoAdminAvailable=false,
  onNavigate,
  user,
  market,
  onChangeMarket,
  notifications,
  onMarkAllNotificationsRead,
  gamificationSettings,
  children,
}) => {
  const [marketMenuOpen, setMarketMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const level = calculateLevel(user.xp, gamificationSettings);

  const sidebarItems: Array<{ id: ScreenId; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: t(market, 'nav.home'), icon: <Home className="w-4 h-4" /> },
    { id: 'routine', label: t(market, 'nav.routine'), icon: <Calendar className="w-4 h-4" /> },
    { id: 'rooms', label: t(market, 'nav.rooms'), icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'challenges', label: t(market, 'nav.challenges'), icon: <Trophy className="w-4 h-4" /> },
    { id: 'ranking', label: t(market, 'nav.ranking'), icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'family', label: t(market, 'nav.family'), icon: <Users className="w-4 h-4" /> },
    { id: 'shopping', label: t(market, 'nav.shopping'), icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'library', label: t(market, 'nav.library'), icon: <BookOpen className="w-4 h-4" /> },
    { id: 'profile', label: t(market, 'nav.profile'), icon: <User className="w-4 h-4" /> },
    { id: 'plans', label: t(market, 'nav.plans'), icon: <Globe className="w-4 h-4" /> },
    { id: 'admin', label: t(market, 'nav.admin'), icon: <Shield className="w-4 h-4" /> },
  ];

  // Required 5 mobile bottom tabs: Início | Rotina | Desafios | Ranking | Perfil
  const mobileBottomTabs: Array<{ id: ScreenId; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: t(market, 'nav.home'), icon: <Home className="w-5 h-5" /> },
    { id: 'routine', label: t(market, 'nav.routine'), icon: <Calendar className="w-5 h-5" /> },
    { id: 'challenges', label: t(market, 'nav.challenges'), icon: <Trophy className="w-5 h-5" /> },
    { id: 'ranking', label: t(market, 'nav.ranking'), icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'profile', label: t(market, 'nav.profile'), icon: <User className="w-5 h-5" /> },
  ];

  const isRoutineOrRooms = activeScreen === 'routine' || activeScreen === 'rooms';

  return (
    <div className="min-h-screen bg-[#FAF5ED] text-[#243924] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:fixed lg:inset-y-0 bg-[#FFFDF9] border-r border-[#E8DFD1] px-5 py-6 justify-between z-30 no-print">
        <div className="space-y-6 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E6E35] rounded-xl p-1"
          >
            <CasaLeveMark className="w-9 h-9 shrink-0" />
            <span className="font-display text-2xl font-extrabold tracking-tight text-[#243924]">
              CasaLeve
            </span>
          </button>

          <nav aria-label="Navegação principal" className="space-y-1">
            {sidebarItems.filter(item=>item.id!=='admin'||demoAdminAvailable).map((item) => {
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#E3ECD9] text-[#243924]'
                      : 'text-[#556352] hover:bg-[#FAF5ED] hover:text-[#243924]'
                  }`}
                >
                  <span className={active ? 'text-[#4E6E35]' : 'text-[#73806E]'}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-[#E8DFD1]">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#FAF5ED] hover:bg-[#F3ECE0] transition-colors text-left"
          >
            <img
              src={user.avatarUrl}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-[#E8DFD1] shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#243924] truncate">{user.name}</p>
              <p className="text-xs text-[#6B7666] tabular-nums">
                {t(market, 'common.levelLabel', { level })} · {formatXp(user.xp, market)} XP
              </p>
            </div>
            <Award className="w-4 h-4 text-[#D98A4E] shrink-0" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-68 flex flex-col min-h-screen">
        {/* Top Bar (Clean, matching reference header with CasaLeve mark + Country Selector + Notification Bell) */}
        <header className="sticky top-0 z-30 bg-[#FAF5ED]/92 backdrop-blur-md border-b border-[#E8DFD1]/70 px-4 lg:px-8 h-14 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2"
              aria-label="CasaLeve Início"
            >
              <CasaLeveMark className="w-8 h-8" />
              <span className="font-display text-xl font-extrabold text-[#243924] tracking-tight">
                CasaLeve
              </span>
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-4 text-xs font-medium text-[#6B7666]">
            <button
              type="button"
              onClick={() => onNavigate('family')}
              className="hover:text-[#243924] transition-colors whitespace-nowrap"
            >
              {t(market, 'nav.family')}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('shopping')}
              className="hover:text-[#243924] transition-colors whitespace-nowrap"
            >
              {t(market, 'nav.shopping')}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="hover:text-[#243924] transition-colors whitespace-nowrap"
            >
              {t(market, 'nav.library')}
            </button>
          </div>

          <div className="flex items-center gap-2.5 ml-auto relative">
            {/* Country / Language Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMarketMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label="Selecionar país e idioma"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] text-xs font-bold text-[#243924] shadow-xs hover:bg-[#F4EDE1] transition-colors whitespace-nowrap min-h-[36px]"
              >
                <CountryFlag market={market} />
                <span>{DEFAULT_MARKET_PRICING[market].shortFlagLabel}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#6B7666]" />
              </button>

              {marketMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#FFFDF9] border border-[#E8DFD1] shadow-lg p-2 z-50">
                  {(Object.keys(DEFAULT_MARKET_PRICING) as MarketSlug[]).map((slug) => {
                    const info = DEFAULT_MARKET_PRICING[slug];
                    const selected = slug === market;
                    return (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => {
                          onChangeMarket(slug);
                          setMarketMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                          selected
                            ? 'bg-[#E3ECD9] text-[#243924]'
                            : 'text-[#4E5B4B] hover:bg-[#FAF5ED]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <CountryFlag market={slug} />
                          <span>{countryLabel(market, slug)}</span>
                        </span>
                        <span className="text-[#6B7666]">{info.shortFlagLabel}</span>
                      </button>
                    );
                  })}
                  <div className="mt-1 pt-1 border-t border-[#E8DFD1]">
                    <button
                      type="button"
                      onClick={() => {
                        setMarketMenuOpen(false);
                        onNavigate('plans');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-[#4E6E35] hover:bg-[#FAF5ED]"
                    >
                      {t(market, 'nav.plans')} →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {demoAdminAvailable&&<button type="button" title="Admin demo" aria-label="Admin demo" onClick={()=>onNavigate('admin')} className="lg:hidden rounded-full p-2 bg-[#E7EFE0] text-[#4E6E35]"><Shield className="w-5 h-5"/></button>}
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setMarketMenuOpen(false);
                }}
                aria-label="Notificações"
                className="relative w-9 h-9 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] flex items-center justify-center text-[#243924] hover:bg-[#F4EDE1] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D98A4E]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl bg-[#FFFDF9] border border-[#E8DFD1] shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-[#E8DFD1]">
                    <span className="text-xs font-bold text-[#243924]">
                      {t(market, 'notif.title')}
                    </span>
                    <button
                      type="button"
                      onClick={onMarkAllNotificationsRead}
                      className="text-[11px] font-semibold text-[#4E6E35] hover:underline"
                    >
                      Marcar lidas
                    </button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-xl text-xs ${
                          n.read ? 'bg-[#FAF5ED]/60 text-[#5D6959]' : 'bg-[#E7EFE0]/70 text-[#243924]'
                        }`}
                      >
                        <p className="font-bold">{t(market, n.titleKey, n.params)}</p>
                        <p className="text-[11px] opacity-85 mt-0.5">{t(market, n.bodyKey, n.params)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] lg:pb-12">
          <div className="max-w-5xl mx-auto px-4 lg:px-8 pt-2">{children}</div>
        </main>
      </div>

      {/* Mobile Fixed 5-Tab Bottom Bar */}
      <nav
        aria-label="Navegação inferior"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDF9]/95 backdrop-blur-md border-t border-[#E8DFD1] pb-safe no-print"
      >
        <div className="grid grid-cols-5 h-16 items-center max-w-lg mx-auto px-2">
          {mobileBottomTabs.map((tab) => {
            const isActive =
              tab.id === activeScreen || (tab.id === 'routine' && isRoutineOrRooms);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition-colors min-h-[44px] ${
                  isActive
                    ? 'bg-[#E3ECD9] text-[#243924]'
                    : 'text-[#6B7666] hover:text-[#243924]'
                }`}
              >
                <span className={isActive ? 'text-[#4E6E35]' : 'text-[#6B7666]'}>{tab.icon}</span>
                <span className="text-[11px] font-bold mt-0.5 tracking-tight whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

    </div>
  );
};
