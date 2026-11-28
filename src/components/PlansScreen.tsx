import React, {useState} from 'react';
import {ChevronRight, CreditCard, Crown, Globe, MessageCircle, ShieldCheck, X} from 'lucide-react';
import {countryLabel, t} from '../core/i18n';
import type {MarketPricing, MarketSlug, PaymentTransaction} from '../core/types';
import {AccentDashes, CountryFlag} from './CasaLeveLogo';
import {HeroBanner} from './HeroBanner';

interface PlansScreenProps {
  market: MarketSlug;
  marketPrices: Record<MarketSlug, MarketPricing>;
  payments: PaymentTransaction[];
  onChangeMarket: (market: MarketSlug) => void;
  onCreatePendingPayment: (market: MarketSlug) => void;
}

export const PlansScreen: React.FC<PlansScreenProps> = ({
  market,
  marketPrices,
  payments,
  onChangeMarket,
  onCreatePendingPayment,
}) => {
  const [checkoutMarket, setCheckoutMarket] = useState<MarketSlug | null>(null);

  const selectedPricing = checkoutMarket ? marketPrices[checkoutMarket] : null;

  return (
    <div className="space-y-4">
      <HeroBanner
        title={
          <span className="inline-flex items-center gap-2">
            {t(market, 'plans.title')}
            <AccentDashes className="w-5 h-5" />
          </span>
        }
      />

      {/* Top 1 app, 5 countries card matching Image 6 */}
      <div className="rounded-3xl bg-[#E7EFE0] border border-[#DCE6D2] p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-[#FFFDF9]/85 flex items-center justify-center shrink-0">
          <Globe className="w-7 h-7 text-[#4E6E35]" />
        </div>
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#243924]">
            {t(market, 'plans.oneApp')}
          </h2>
          <span className="inline-flex items-center gap-1 mt-1 px-3 py-0.5 rounded-full bg-[#DCE8CE] text-xs font-extrabold text-[#243924]">
            {t(market, 'plans.oneTime')}
          </span>
        </div>
      </div>

      <p className="text-sm font-bold text-[#243924] px-1">
        {t(market, 'plans.chooseCountry')}
      </p>

      {/* 5 Country Localized Pricing Rows matching Image 6 */}
      <div className="space-y-2.5">
        {(Object.keys(marketPrices) as MarketSlug[]).map((slug) => {
          const item = marketPrices[slug];
          const isCurrent = slug === market;
          return (
            <button
              key={slug}
              type="button"
              onClick={() => {
                onChangeMarket(slug);
                setCheckoutMarket(slug);
              }}
              className={`w-full rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 border transition-colors ${
                isCurrent
                  ? 'bg-[#E7EFE0] border-[#4E6E35]/40'
                  : 'bg-[#FFFDF9] border-[#E8DFD1] hover:bg-[#FAF5ED]'
              }`}
            >
              <span className="flex items-center gap-3">
                <CountryFlag market={slug} className="w-7 h-5 rounded-[4px] border border-black/10" />
                <span className="font-display text-base font-extrabold text-[#243924]">
                  {countryLabel(market, slug)}
                </span>
                <span className="text-xs text-[#6B7666] hidden sm:inline">
                  /{slug} · {item.gateway}
                </span>
              </span>
              <span className="flex items-center gap-2.5">
                <span
                  className={`px-3.5 py-1 rounded-full text-sm font-extrabold tabular-nums ${
                    isCurrent
                      ? 'bg-[#C9DBB7] text-[#243924]'
                      : 'bg-[#FBEAD6] text-[#5E3A19]'
                  }`}
                >
                  {item.formattedPrice}
                </span>
                <ChevronRight className="w-4 h-4 text-[#6B7666]" />
              </span>
            </button>
          );
        })}
      </div>

      {/* App Language Card matching Image 6 */}
      <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-[#4E6E35]" />
            <div>
              <p className="text-sm font-extrabold text-[#243924]">{t(market, 'plans.appLang')}</p>
              <p className="text-xs text-[#6B7666]">{t(market, 'plans.chooseLang')}</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {(Object.keys(marketPrices) as MarketSlug[]).map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => onChangeMarket(slug)}
              className={`flex items-center justify-center gap-1 py-2 rounded-xl border text-xs font-bold min-h-[40px] ${
                market === slug
                  ? 'bg-[#E3ECD9] border-[#4E6E35] text-[#243924]'
                  : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
              }`}
            >
              <CountryFlag market={slug} className="w-4 h-3 rounded-[2px]" />
              <span>{marketPrices[slug].shortFlagLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Full Access Peach Card matching Image 6 */}
      <div className="rounded-3xl bg-[#FBEAD6] border border-[#EED6BA] p-5 flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Crown className="w-7 h-7 text-[#D98A4E] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#243924]">
              {t(market, 'plans.fullAccess')}
            </h3>
            <p className="text-xs text-[#5E4D3C] mt-0.5 leading-relaxed">
              {t(market, 'plans.fullAccessDesc')}
            </p>
          </div>
        </div>
        <img
          src="/src/assets/images/towels_basket_1795822593093.jpg"
          alt="Acesso completo CasaLeve"
          referrerPolicy="no-referrer"
          className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-[#EED6BA]"
        />
      </div>

      {/* Recent Payment Architecture Log */}
      <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-4 space-y-2">
        <p className="text-xs font-extrabold text-[#243924] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#4E6E35]" />
          <span>{t(market, 'plans.checkoutArchitecture')}</span>
        </p>
        <p className="text-xs text-[#6B7666]">
          {t(market, 'plans.paymentCount', {count:payments.length})}
        </p>
      </div>

      {/* Checkout Preview Modal (Honest pending integration notice) */}
      {checkoutMarket && selectedPricing && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CountryFlag market={checkoutMarket} className="w-6 h-4 rounded-[3px]" />
                <h3 className="font-display text-lg font-extrabold text-[#243924]">
                  Checkout — {countryLabel(market, checkoutMarket)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutMarket(null)}
                className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center"
                aria-label={t(market, 'common.close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#E7EFE0] p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#4A5847]">{t(market, 'plans.access')}</p>
                <p className="font-display text-2xl font-extrabold text-[#243924] tabular-nums">
                  {selectedPricing.formattedPrice}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#FFFDF9] text-xs font-bold text-[#4E6E35]">
                {selectedPricing.gateway}
              </span>
            </div>

            <div className="rounded-2xl bg-[#FBEAD6] p-3.5 text-xs text-[#6B4A2B] space-y-1.5 leading-relaxed">
              <p className="font-extrabold">{t(market, 'plans.pending')}</p>
              <p>
                {checkoutMarket === 'br'
                  ? t(market, 'plans.gatewayBr')
                  : t(market, 'plans.gatewayIntl')}
              </p>
              <p>{t(market, 'plans.noFakePayment')}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                onCreatePendingPayment(checkoutMarket);
                setCheckoutMarket(null);
              }}
              className="w-full py-3 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>{t(market, 'plans.registerIntent')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
