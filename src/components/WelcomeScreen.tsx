import React, {useState} from 'react';
import {ArrowRight, Award, CalendarCheck2, Globe, Home, Trophy, Users, X} from 'lucide-react';
import {DEFAULT_MARKET_PRICING, countryLabel, t} from '../core/i18n';
import type {MarketSlug} from '../core/types';
import {AccentDashes, CasaLeveMark, CountryFlag} from './CasaLeveLogo';

interface WelcomeScreenProps {
  market: MarketSlug;
  onChangeMarket: (market: MarketSlug) => void;
  onStartOnboarding: () => void;
  onSignInDemo: (name: string, email: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  market,
  onChangeMarket,
  onStartOnboarding,
  onSignInDemo,
}) => {
  const [slide, setSlide] = useState(0);
  const [loginOpen, setLoginOpen] = useState(false);
  const [nameInput, setNameInput] = useState('Ana');
  const [emailInput, setEmailInput] = useState('ana@casaleve.demo');

  const benefitSlides = [
    [
      {
        title: t(market, 'welcome.benefit.routine.title'),
        desc: t(market, 'welcome.benefit.routine.desc'),
        icon: <CalendarCheck2 className="w-7 h-7 text-[#4E6E35]" />,
        bg: 'bg-[#E7EFE0]',
        image: '/src/assets/images/towels_basket_1795822593093.jpg',
      },
      {
        title: t(market, 'welcome.benefit.challenges.title'),
        desc: t(market, 'welcome.benefit.challenges.desc'),
        icon: <Trophy className="w-7 h-7 text-[#C4773B]" />,
        bg: 'bg-[#FBEAD6]',
        badge: true,
      },
      {
        title: t(market, 'welcome.benefit.intl.title'),
        desc: t(market, 'welcome.benefit.intl.desc'),
        icon: <Globe className="w-7 h-7 text-[#4E6E35]" />,
        bg: 'bg-[#E7EFE0]',
      },
    ],
    [
      {
        title: t(market, 'welcome.benefit.rooms.title'),
        desc: t(market, 'welcome.benefit.rooms.desc'),
        icon: <Home className="w-7 h-7 text-[#4E6E35]" />,
        bg: 'bg-[#E7EFE0]',
      },
      {
        title: t(market, 'welcome.benefit.family.title'),
        desc: t(market, 'welcome.benefit.family.desc'),
        icon: <Users className="w-7 h-7 text-[#C4773B]" />,
        bg: 'bg-[#FBEAD6]',
        image: '/src/assets/images/family_house_1795822593867.jpg',
      },
      {
        title: t(market, 'welcome.benefit.ranking.title'),
        desc: t(market, 'welcome.benefit.ranking.desc'),
        icon: <Award className="w-7 h-7 text-[#4E6E35]" />,
        bg: 'bg-[#E7EFE0]',
      },
    ],
  ];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    onSignInDemo(nameInput.trim() || 'Ana', emailInput.trim());
    setLoginOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF5ED] text-[#243924] flex flex-col items-center justify-start">
      <div className="w-full max-w-5xl px-4 sm:px-8 py-6 lg:py-10">
        {/* Header Bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <CasaLeveMark className="w-10 h-10" />
            <div>
              <span className="font-display text-2xl font-extrabold text-[#243924] tracking-tight">
                CasaLeve
              </span>
              <p className="text-[11px] text-[#6B7666] font-medium hidden sm:block">
                {t(market, 'brand.tagline')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-[#FFFDF9] border border-[#E8DFD1] rounded-full p-1">
            {(Object.keys(DEFAULT_MARKET_PRICING) as MarketSlug[]).map((slug) => (
              <button
                key={slug}
                type="button"
                onClick={() => onChangeMarket(slug)}
                aria-label={countryLabel(market, slug)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                  market === slug
                    ? 'bg-[#E3ECD9] text-[#243924]'
                    : 'text-[#6B7666] hover:bg-[#FAF5ED]'
                }`}
              >
                <CountryFlag market={slug} />
                <span className="hidden sm:inline">{slug.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Desktop 2-column / Mobile stacked Welcome Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Hero + Welcome Card */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] overflow-hidden shadow-sm">
            <div className="relative h-48 sm:h-56">
              <img
                src="/src/assets/images/hero_living_room_1795822593357.jpg"
                alt="CasaLeve ambiente acolhedor"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(250,245,237,0.05) 0%, rgba(255,253,249,0.92) 95%)',
                }}
              />
            </div>

            <div className="px-6 pb-7 -mt-6 relative z-10 flex-1 flex flex-col justify-between">
              <div className="rounded-3xl bg-[#E7EFE0] p-5 text-center">
                <div className="inline-flex items-center justify-center gap-1.5">
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#243924] text-balance">
                    {t(market, 'welcome.title')}
                  </h1>
                  <AccentDashes className="w-5 h-5" />
                </div>
                <p className="text-sm text-[#4A5847] mt-2 leading-relaxed">
                  {t(market, 'welcome.subtitle')}
                </p>

                <div className="flex items-center justify-center gap-2 mt-4">
                  {[0, 1].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSlide(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        slide === idx ? 'w-6 bg-[#4E6E35]' : 'w-2 bg-[#B9C9AA]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Country Chips & Primary Actions */}
              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-xs font-bold text-[#556352] mb-2 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-[#4E6E35]" />
                    <span>{t(market, 'welcome.chooseLang')}</span>
                  </p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(Object.keys(DEFAULT_MARKET_PRICING) as MarketSlug[]).map((slug) => (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => onChangeMarket(slug)}
                        className={`flex items-center justify-center gap-1 py-2 rounded-xl border text-xs font-bold transition-colors min-h-[40px] ${
                          market === slug
                            ? 'bg-[#E3ECD9] border-[#4E6E35] text-[#243924]'
                            : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352] hover:bg-[#F3ECE0]'
                        }`}
                      >
                        <CountryFlag market={slug} className="w-4 h-3 rounded-[2px]" />
                        <span>{slug.toUpperCase()}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onStartOnboarding}
                    className="w-full py-3.5 px-6 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white font-display text-base font-extrabold flex items-center justify-center gap-2 shadow-sm transition-colors min-h-[48px]"
                  >
                    <span>{t(market, 'welcome.startNow')}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setLoginOpen(true)}
                    className="w-full py-2 text-sm font-bold text-[#4E6E35] underline underline-offset-4 hover:text-[#243924] transition-colors min-h-[44px]"
                  >
                    {t(market, 'welcome.haveAccount')}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Benefit Cards (All 6 highlights across clean slide toggle + full grid on desktop) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-3.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-[#556352]">
                {slide === 0 ? 'Principais recursos' : 'Em casa e em equipe'}
              </span>
              <div className="flex items-center gap-1.5 bg-[#FFFDF9] border border-[#E8DFD1] rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setSlide(0)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                    slide === 0 ? 'bg-[#4E6E35] text-white' : 'text-[#556352]'
                  }`}
                >
                  Rotina e Desafios
                </button>
                <button
                  type="button"
                  onClick={() => setSlide(1)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                    slide === 1 ? 'bg-[#4E6E35] text-white' : 'text-[#556352]'
                  }`}
                >
                  Cômodos e Família
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 flex-1">
              {benefitSlides[slide].map((card, i) => (
                <div
                  key={i}
                  className={`rounded-3xl ${card.bg} border border-[#E8DFD1]/80 p-5 flex items-center justify-between gap-4 shadow-xs`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFFDF9]/85 flex items-center justify-center shrink-0 border border-[#E8DFD1]">
                      {card.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h2 className="font-display text-lg font-extrabold text-[#243924]">
                          {card.title}
                        </h2>
                        <AccentDashes className="w-4 h-4" />
                      </div>
                      <p className="text-sm text-[#4A5847] mt-1 leading-relaxed">{card.desc}</p>
                    </div>
                  </div>
                  {card.image && (
                    <img
                      src={card.image}
                      alt={card.title}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-2xl object-cover shrink-0 hidden sm:block border border-[#E8DFD1]"
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FBEAD6] flex items-center justify-center">
                  <Award className="w-5 h-5 text-[#D98A4E]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#243924]">
                    {t(market, 'plans.oneApp')} · {t(market, 'plans.oneTime')}
                  </p>
                  <p className="text-xs text-[#6B7666]">
                    {countryLabel(market, market)}:{' '}
                    <strong className="text-[#4E6E35]">
                      {DEFAULT_MARKET_PRICING[market].formattedPrice}
                    </strong>{' '}
                    (sem mensalidade)
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#556352]">
                {t(market,'pwa.welcome')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Demo Sign-in Modal */}
      {loginOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleLoginSubmit}
            className="w-full max-w-md rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-[#243924]">
                {t(market, 'welcome.loginTitle')}
              </h2>
              <button
                type="button"
                onClick={() => setLoginOpen(false)}
                className="w-9 h-9 rounded-full bg-[#FAF5ED] flex items-center justify-center"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#556352] bg-[#E7EFE0] rounded-2xl p-3">
              {t(market, 'welcome.loginDesc')}
            </p>
            <div>
              <label className="block text-xs font-bold text-[#4A5847] mb-1">
                {t(market, 'welcome.nameLabel')}
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#4E6E35]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A5847] mb-1">
                {t(market, 'welcome.emailLabel')}
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#4E6E35]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white font-bold text-sm"
            >
              {t(market, 'welcome.enterApp')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
