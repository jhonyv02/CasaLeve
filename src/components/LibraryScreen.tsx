import React, {useState} from 'react';
import {t} from '../core/i18n';
import {BookOpen, Check, Printer, ShieldAlert, X} from 'lucide-react';
import {localizeLibraryGuide} from '../data/libraryTranslations';
import {LIBRARY_GUIDES} from '../data/seedData';
import type {MarketSlug} from '../core/types';
import {HeroBanner} from './HeroBanner';

interface LibraryScreenProps {
  market: MarketSlug;
  hiddenGuideIds?: string[];
}

export const LibraryScreen: React.FC<LibraryScreenProps> = ({market,hiddenGuideIds=[]}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeGuideId, setActiveGuideId] = useState<string | null>(null);
  const guides = LIBRARY_GUIDES.filter(g=>!hiddenGuideIds.includes(g.id)).map(g=>localizeLibraryGuide(g, market));
  const activeGuide = guides.find(g=>g.id===activeGuideId);

  const categories = ['all', ...guides.map(g=>g.id)];
  const filtered =
    selectedCategory === 'all'
      ? guides
      : guides.filter((g) => g.id === selectedCategory);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      <HeroBanner
        title={
          <span className="inline-flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#4E6E35]" />
            {t(market, 'library.title')}
          </span>
        }
        subtitle={t(market,'library.subtitle')}
        rightSlot={
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#4E6E35] text-white text-xs font-bold shadow-xs no-print"
          >
            <Printer className="w-4 h-4" />
            <span>{t(market, 'library.print')}</span>
          </button>
        }
      />

      {/* Visual Banner + Safety Note */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        <div className="md:col-span-7 rounded-3xl overflow-hidden border border-[#E8DFD1] bg-[#FFFDF9] relative min-h-[160px]">
          <img
            src="/src/assets/images/library_calm_home_1795822595457.jpg"
            alt="Organização leve"
            referrerPolicy="no-referrer"
            className="w-full h-44 object-cover"
          />
          <div className="p-4">
            <p className="font-display text-base font-extrabold text-[#243924]">
              {t(market, 'library.bonus')}
            </p>
            <p className="text-xs text-[#556352] mt-0.5">
              {t(market, 'library.count')}
            </p>
          </div>
        </div>

        <div className="md:col-span-5 rounded-3xl bg-[#FBEAD6] border border-[#EED6BA] p-5 flex flex-col justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-[#B55F27] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-sm font-extrabold text-[#243924]">
                {t(market, 'library.safety')}
              </h2>
              <p className="text-xs text-[#5E4D3C] mt-1 leading-relaxed">
                {t(market,'library.warning')}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#7D4418]">
            {t(market, 'library.safetyNote')}
          </span>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-print">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-[#4E6E35] text-white'
                : 'bg-[#FFFDF9] border border-[#E8DFD1] text-[#556352]'
            }`}
          >
            {cat === 'all' ? t(market,'library.all') : guides.find(g=>g.id===cat)?.category}
          </button>
        ))}
      </div>

      {/* Guide Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((guide, idx) => (
          <button
            key={guide.id}
            type="button"
            onClick={() => setActiveGuideId(guide.id)}
            className={`rounded-3xl p-5 border text-left transition-colors shadow-xs flex flex-col justify-between gap-3 ${
              idx % 2 === 0
                ? 'bg-[#FFFDF9] border-[#E8DFD1] hover:bg-[#E7EFE0]/45'
                : 'bg-[#FAF3E8] border-[#EEDFCC] hover:bg-[#FBEAD6]/60'
            }`}
          >
            <div>
              <p className="text-[11px] font-bold text-[#4E6E35]">
                {guide.category} · {guide.readTime}
              </p>
              <h3 className="font-display text-base font-extrabold text-[#243924] mt-1">
                {guide.title}
              </h3>
              <p className="text-xs text-[#556352] mt-1.5 leading-relaxed">{guide.summary}</p>
            </div>
            <span className="text-xs font-extrabold text-[#4E6E35]">{t(market, 'library.open')} →</span>
          </button>
        ))}
      </div>

      {/* Printable Guide Modal */}
      {activeGuide && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#4E6E35]">
                  {activeGuide.category} · {activeGuide.readTime}
                </p>
                <h3 className="font-display text-xl font-extrabold text-[#243924] mt-0.5">
                  {activeGuide.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuideId(null)}
                className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center shrink-0 no-print"
                aria-label={t(market, 'common.close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#4A5847]">{activeGuide.summary}</p>

            <div className="rounded-2xl bg-[#E7EFE0] p-4 space-y-2.5">
              <p className="text-xs font-extrabold text-[#243924]">{t(market, 'library.steps')}</p>
              {activeGuide.steps.map((st, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-[#243924]">
                  <span className="w-5 h-5 rounded-full bg-[#FFFDF9] border border-[#C8D9B8] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-[#4E6E35]" />
                  </span>
                  <span className="leading-relaxed font-medium">{st}</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#FBEAD6] p-3.5 text-xs text-[#6B4A2B]">
              <strong>{t(market, 'library.caution')}</strong> {activeGuide.safetyTip}
            </div>

            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={handlePrint}
                className="flex-1 py-3 rounded-full bg-[#4E6E35] text-white font-bold text-xs flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>{t(market, 'library.savePdf')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveGuideId(null)}
                className="px-5 py-3 rounded-full bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold text-[#243924]"
              >
                {t(market, 'common.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
