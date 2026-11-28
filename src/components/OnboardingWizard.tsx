import React, {useState} from 'react';
import {ArrowLeft, ArrowRight, BedDouble, Calendar, Check, Clock, Home, PawPrint, Sparkles, Users} from 'lucide-react';
import {t} from '../core/i18n';
import type {
  DailyMinutesOption,
  DayOfWeek,
  MainGoal,
  MarketSlug,
  ResidenceConfig,
  ResidenceType,
  RoomType,
} from '../core/types';
import {ORDERED_DAYS} from '../core/routineEngine';
import {AccentDashes} from './CasaLeveLogo';
import {HeroBanner} from './HeroBanner';

interface OnboardingWizardProps {
  market: MarketSlug;
  initialConfig: ResidenceConfig;
  onComplete: (config: ResidenceConfig) => void;
  onBackToWelcome: () => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  market,
  initialConfig,
  onComplete,
  onBackToWelcome,
}) => {
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState<ResidenceConfig>(initialConfig);

  const toggleExtraRoom = (room: RoomType) => {
    setConfig((prev) => ({
      ...prev,
      extraRooms: prev.extraRooms.includes(room)
        ? prev.extraRooms.filter((r) => r !== room)
        : [...prev.extraRooms, room],
    }));
  };

  const toggleRestDay = (day: DayOfWeek) => {
    setConfig((prev) => ({
      ...prev,
      restDays: prev.restDays.includes(day)
        ? prev.restDays.filter((d) => d !== day)
        : [...prev.restDays, day],
    }));
  };

  const toggleHardRoom = (room: RoomType) => {
    setConfig((prev) => ({
      ...prev,
      hardRooms: prev.hardRooms.includes(room)
        ? prev.hardRooms.filter((r) => r !== room)
        : [...prev.hardRooms, room],
    }));
  };

  const dailyOptions: DailyMinutesOption[] = [10, 15, 20, 30, 45, 60];
  const extraRoomOptions: RoomType[] = ['office', 'garage', 'outdoor'];
  const hardRoomOptions: RoomType[] = ['kitchen', 'bathroom', 'bedroom', 'living_room', 'laundry'];

  return (
    <div className="min-h-screen bg-[#FAF5ED] pb-12">
      <div className="max-w-3xl mx-auto px-4 pt-4">
        <HeroBanner
          title={
            <span className="inline-flex items-center gap-2">
              {t(market, 'onboarding.title')}
              <AccentDashes className="w-5 h-5" />
            </span>
          }
          subtitle={t(market, 'onboarding.subtitle')}
          backButton={
            <button
              type="button"
              onClick={() => (step > 1 ? setStep(step - 1) : onBackToWelcome())}
              aria-label="Voltar"
              className="w-9 h-9 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] flex items-center justify-center shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          }
        />

        {/* Step Indicator Bar matching Image 3 */}
        <div className="rounded-2xl bg-[#E7EFE0] px-4 py-3 flex items-center justify-between gap-4 mb-5">
          <span className="text-sm font-extrabold text-[#243924] whitespace-nowrap">
            {t(market, 'onboarding.stepOf', { step })}
          </span>
          <div className="grid grid-cols-4 gap-2 flex-1 max-w-md">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className={`h-2.5 rounded-full transition-colors ${
                  idx <= step ? 'bg-[#5B7D3E]' : 'bg-[#D0DEC2]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step 1: Residence Type & Rooms */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-3">
                <Home className="w-5 h-5 text-[#4E6E35]" />
                <h2 className="font-display text-base font-extrabold text-[#243924]">
                  {t(market, 'onboarding.q.residence')}
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(['apartment', 'house', 'studio', 'shared'] as ResidenceType[]).map((rt) => (
                  <button
                    key={rt}
                    type="button"
                    onClick={() => setConfig({ ...config, residenceType: rt })}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-bold transition-colors min-h-[44px] ${
                      config.residenceType === rt
                        ? 'bg-[#DCE8CE] border-[#4E6E35] text-[#243924]'
                        : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
                    }`}
                  >
                    {t(market, `onboarding.res.${rt}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-3">
                <BedDouble className="w-5 h-5 text-[#D98A4E]" />
                <h2 className="font-display text-base font-extrabold text-[#243924]">
                  {t(market, 'onboarding.q.roomsCount')}
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  aria-label="Quantidade de quartos"
                  value={config.bedrooms}
                  onChange={(e) => setConfig({ ...config, bedrooms: Number(e.target.value) })}
                  className="px-4 py-3 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-sm font-bold text-[#243924]"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? t(market, 'onboarding.bedroom') : t(market, 'onboarding.bedrooms')}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Quantidade de banheiros"
                  value={config.bathrooms}
                  onChange={(e) => setConfig({ ...config, bathrooms: Number(e.target.value) })}
                  className="px-4 py-3 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-sm font-bold text-[#243924]"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n}{' '}
                      {n === 1 ? t(market, 'onboarding.bathroom') : t(market, 'onboarding.bathrooms')}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
              <h2 className="font-display text-base font-extrabold text-[#243924]">
                {t(market, 'onboarding.q.extraRooms')}
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {extraRoomOptions.map((room) => {
                  const selected = config.extraRooms.includes(room);
                  return (
                    <button
                      key={room}
                      type="button"
                      onClick={() => toggleExtraRoom(room)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border text-xs font-bold min-h-[44px] ${
                        selected
                          ? 'bg-[#DCE8CE] border-[#4E6E35] text-[#243924]'
                          : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 text-[#4E6E35]" />}
                      <span>{t(market, `room.${room}`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Household, Children & Pets (matching Image 3) */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-[#4E6E35]" />
                <h2 className="font-display text-base font-extrabold text-[#243924]">
                  {t(market, 'onboarding.q.people')}
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setConfig({ ...config, householdSize: num })}
                    className={`py-2.5 px-3 rounded-2xl border text-xs font-bold min-h-[44px] ${
                      config.householdSize === num
                        ? 'bg-[#DCE8CE] border-[#4E6E35] text-[#243924]'
                        : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
                    }`}
                  >
                    {num === 4 ? '4+' : num}{' '}
                    {num === 1 ? t(market, 'onboarding.person') : t(market, 'onboarding.people')}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
              <h2 className="font-display text-base font-extrabold text-[#243924]">
                {t(market, 'onboarding.q.children')}
              </h2>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, hasChildren: true })}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border text-xs font-bold min-h-[44px] ${
                    config.hasChildren
                      ? 'bg-[#DCE8CE] border-[#4E6E35] text-[#243924]'
                      : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
                  }`}
                >
                  {config.hasChildren && <Check className="w-3.5 h-3.5 text-[#4E6E35]" />}
                  <span>{t(market, 'onboarding.yesChildren')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, hasChildren: false })}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border text-xs font-bold min-h-[44px] ${
                    !config.hasChildren
                      ? 'bg-[#DCE8CE] border-[#4E6E35] text-[#243924]'
                      : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
                  }`}
                >
                  {!config.hasChildren && <Check className="w-3.5 h-3.5 text-[#4E6E35]" />}
                  <span>{t(market, 'onboarding.noChildren')}</span>
                </button>
              </div>
            </div>

            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs flex items-center justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <PawPrint className="w-5 h-5 text-[#D98A4E]" />
                  <h2 className="font-display text-base font-extrabold text-[#243924]">
                    {t(market, 'onboarding.q.pets')}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfig({ ...config, hasPets: true })}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border text-xs font-bold min-h-[44px] ${
                      config.hasPets
                        ? 'bg-[#DCE8CE] border-[#4E6E35] text-[#243924]'
                        : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
                    }`}
                  >
                    {config.hasPets && <Check className="w-3.5 h-3.5 text-[#4E6E35]" />}
                    <span>{t(market, 'onboarding.hasPets')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfig({ ...config, hasPets: false })}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border text-xs font-bold min-h-[44px] ${
                      !config.hasPets
                        ? 'bg-[#DCE8CE] border-[#4E6E35] text-[#243924]'
                        : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
                    }`}
                  >
                    {!config.hasPets && <Check className="w-3.5 h-3.5 text-[#4E6E35]" />}
                    <span>{t(market, 'onboarding.noPets')}</span>
                  </button>
                </div>
              </div>
              <img
                src="/src/assets/images/pets_illustration_1795822593700.jpg"
                alt="Pets CasaLeve"
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-2xl object-cover shrink-0 border border-[#E8DFD1]"
              />
            </div>
          </div>
        )}

        {/* Step 3: Daily Time & Rest Days */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-[#4E6E35]" />
                <h2 className="font-display text-base font-extrabold text-[#243924]">
                  {t(market, 'onboarding.q.dailyTime')}
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {dailyOptions.map((mins) => {
                  const active = config.dailyMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setConfig({ ...config, dailyMinutes: mins })}
                      className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl border text-xs font-bold min-h-[44px] ${
                        active
                          ? 'bg-[#DCE8CE] border-[#4E6E35] text-[#243924]'
                          : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 text-[#4E6E35]" />}
                      <span>{t(market, 'onboarding.minPerDay', { min: mins })}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-[#D98A4E]" />
                <h2 className="font-display text-base font-extrabold text-[#243924]">
                  {t(market, 'onboarding.q.restDays')}
                </h2>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {ORDERED_DAYS.map((d) => {
                  const active = config.restDays.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleRestDay(d)}
                      className={`inline-flex items-center justify-center gap-1 py-2.5 rounded-2xl border text-xs font-bold min-h-[44px] ${
                        active
                          ? 'bg-[#DCE8CE] border-[#4E6E35] text-[#243924]'
                          : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 text-[#4E6E35]" />}
                      <span>{t(market, `day.${d}`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Hardest Rooms & Main Goal */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
              <h2 className="font-display text-base font-extrabold text-[#243924]">
                {t(market, 'onboarding.q.hardRooms')}
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {hardRoomOptions.map((room) => {
                  const active = config.hardRooms.includes(room);
                  return (
                    <button
                      key={room}
                      type="button"
                      onClick={() => toggleHardRoom(room)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border text-xs font-bold min-h-[44px] ${
                        active
                          ? 'bg-[#DCE8CE] border-[#4E6E35] text-[#243924]'
                          : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 text-[#4E6E35]" />}
                      <span>{t(market, `room.${room}`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-[#D98A4E]" />
                <h2 className="font-display text-base font-extrabold text-[#243924]">
                  {t(market, 'onboarding.q.goal')}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(['habit', 'sparkling', 'save_time', 'family_harmony'] as MainGoal[]).map(
                  (goal) => (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => setConfig({ ...config, mainGoal: goal })}
                      className={`py-3 px-4 rounded-2xl border text-left text-xs font-bold min-h-[44px] ${
                        config.mainGoal === goal
                          ? 'bg-[#DCE8CE] border-[#4E6E35] text-[#243924]'
                          : 'bg-[#FAF5ED] border-[#E8DFD1] text-[#556352]'
                      }`}
                    >
                      {t(market, `onboarding.goal.${goal}`)}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-6 flex items-center gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-5 py-3.5 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] text-sm font-bold text-[#243924] min-h-[48px]"
            >
              {t(market, 'onboarding.back')}
            </button>
          )}
          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="flex-1 py-3.5 px-6 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white font-display text-base font-extrabold flex items-center justify-center gap-2 shadow-sm min-h-[48px]"
            >
              <span>{t(market, 'onboarding.next')}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onComplete(config)}
              className="flex-1 py-3.5 px-6 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white font-display text-base font-extrabold flex items-center justify-center gap-2 shadow-sm min-h-[48px]"
            >
              <Sparkles className="w-5 h-5" />
              <span>{t(market, 'onboarding.generate')}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
