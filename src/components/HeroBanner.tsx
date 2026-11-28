import React from 'react';

interface HeroBannerProps {
  title: React.ReactNode;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  backButton?: React.ReactNode;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  title,
  subtitle,
  rightSlot,
  backButton,
}) => {
  return (
    <section className="relative -mx-4 lg:mx-0 lg:rounded-3xl overflow-hidden mb-5">
      <div className="relative min-h-[128px] sm:min-h-[144px] w-full flex flex-col justify-end pt-8 pb-3 px-5 lg:px-7">
        <img
          src="/src/assets/images/hero_living_room_1795822593357.jpg"
          alt="Sala acolhedora CasaLeve"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55 pointer-events-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(250,245,237,0.35) 0%, rgba(250,245,237,0.82) 60%, #FAF5ED 100%)',
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            {backButton}
            <div className="min-w-0">
              <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#243924] leading-tight tracking-tight text-balance">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-[#556352] font-medium mt-0.5 leading-snug">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {rightSlot && <div className="shrink-0 flex flex-wrap items-center gap-2">{rightSlot}</div>}
        </div>
      </div>
    </section>
  );
};
