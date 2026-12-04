import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, Check, ChevronLeft, ChevronRight, Download, Sparkles, Users, Wallet } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Lang, Place, SectionId } from '../types';
import { HERO_SLIDES, PLACES } from '../data/catalog';
import { CATEGORY_LABELS, CURRENCY_LABEL, UI_TEXT, USD_RATE, formatMoney } from '../data/i18n';
import { OriginInput } from './OriginInput';
import { PlaceArtwork } from './PlaceArtwork';

interface HomeSectionProps {
  lang: Lang;
  searchOrigin: string;
  searchDate: string;
  searchDays: number;
  searchPeople: number;
  searchBudget: number;
  searchTravelStyle: string;
  addedPlaceIds: string[];
  onChangeOrigin: (val: string) => void;
  onChangeDate: (val: string) => void;
  onChangeDays: (val: number) => void;
  onChangePeople: (val: number) => void;
  onChangeBudget: (val: number) => void;
  onChangeTravelStyle: (val: any) => void;
  onSubmitSearch: () => void;
  onNavigate: (section: SectionId) => void;
  onOpenPlaceDetail: (place: Place) => void;
  onAddPlaceToPlan: (place: Place) => void;
  onOpenDownloadModal: () => void;
}

export const HomeSection: React.FC<HomeSectionProps> = ({
  lang,
  searchOrigin,
  searchDate,
  searchDays,
  searchPeople,
  searchBudget,
  searchTravelStyle,
  addedPlaceIds,
  onChangeOrigin,
  onChangeDate,
  onChangeDays,
  onChangePeople,
  onChangeBudget,
  onChangeTravelStyle,
  onSubmitSearch,
  onNavigate,
  onOpenPlaceDetail,
  onAddPlaceToPlan,
  onOpenDownloadModal,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIdx];
  const featuredPlaces = PLACES.slice(0, 8);

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSearch();
  };

  return (
    <div className="space-y-16 pb-16">
      {/* 1. Hero Slider with Liquid Crossfade + Glass Search Dock */}
      <section className="space-y-6">
        <div className="relative rounded-2xl overflow-hidden border border-white/70 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.22)] bg-neutral-900 h-[380px] sm:h-[460px] lg:h-[520px]">
          <AnimatePresence mode="sync">
            <motion.img
              key={currentSlide.id}
              src={currentSlide.image}
              alt={currentSlide.title[lang]}
              referrerPolicy="no-referrer"
              initial={{ opacity: 0, scale: 1.035 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15 pointer-events-none" />

          <div className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-10 lg:p-12">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs sm:text-sm font-medium text-white/90">
                {UI_TEXT.home.heroEyebrow[lang]} · {currentSlide.location[lang]}
              </span>
              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                  }
                  aria-label="Previous slide"
                  className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25 text-white border border-white/30 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                  aria-label="Next slide"
                  className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25 text-white border border-white/30 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            <div className="max-w-3xl space-y-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-3"
                >
                  <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-tight text-balance leading-[1.12]">
                    {currentSlide.title[lang]}
                  </h1>
                  <p className="text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed">
                    {currentSlide.subtitle[lang]}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Manual slide selector dots */}
              <div className="flex items-center gap-2 pt-2" role="tablist" aria-label="Hero slides">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIdx}
                    aria-label={s.title[lang]}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === slideIdx ? 'w-8 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Liquid Glass Trip Search Dock */}
        <form onSubmit={handleSearchFormSubmit} className="glass-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-neutral-900">
              {UI_TEXT.home.searchTitle[lang]}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="space-y-1.5">
              <label htmlFor="home-origin" className="block text-xs font-medium text-neutral-600">
                {UI_TEXT.home.originLabel[lang]}
              </label>
              <OriginInput
                id="home-origin"
                value={searchOrigin}
                onChange={onChangeOrigin}
                lang={lang}
                placeholder={UI_TEXT.home.originPlaceholder[lang]}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="home-style" className="block text-xs font-medium text-neutral-600">
                {lang === 'uz' ? 'Sayohat turi' : lang === 'ru' ? 'Тип поездки' : 'Trip Style'}
              </label>
              <select
                id="home-style"
                value={searchTravelStyle}
                onChange={(e) => onChangeTravelStyle(e.target.value)}
                className="w-full h-11 px-3 text-sm glass-input rounded-lg text-neutral-900"
              >
                <option value="tarixiy">{lang === 'uz' ? '🏛️ Tarixiy (Ipak Yuli)' : '🏛️ Historical & Silk Road'}</option>
                <option value="ananaviy">{lang === 'uz' ? '🔪 Anʼanaviy hunarmandchilik' : '🔪 Traditional Crafts'}</option>
                <option value="tabiat">{lang === 'uz' ? '🌲 Tabiat va ekoturizm' : '🌲 Nature & Ecotourism'}</option>
                <option value="biznes">{lang === 'uz' ? '💼 Biznes va tijorat' : '💼 Business & Trade'}</option>
                <option value="gastro">{lang === 'uz' ? '🍲 Gastro va milliy oshxona' : '🍲 Gastronomy & Cuisine'}</option>
                <option value="ziyorat">{lang === 'uz' ? '🕌 Ziyorat turizmi' : '🕌 Pilgrimage & Shrines'}</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="home-date" className="block text-xs font-medium text-neutral-600">
                  {UI_TEXT.home.dateLabel[lang]}
                </label>
                <input
                  id="home-date"
                  type="date"
                  value={searchDate}
                  onChange={(e) => onChangeDate(e.target.value)}
                  className="w-full h-11 px-2.5 text-sm glass-input rounded-lg text-neutral-900 tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="home-days" className="block text-xs font-medium text-neutral-600">
                  {UI_TEXT.home.daysLabel[lang]}
                </label>
                <select
                  id="home-days"
                  value={searchDays}
                  onChange={(e) => onChangeDays(Number(e.target.value))}
                  className="w-full h-11 px-2 text-sm glass-input rounded-lg text-neutral-900 tabular-nums"
                >
                  <option value={0.5}>0.5 (5h)</option>
                  {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="home-people" className="block text-xs font-medium text-neutral-600">
                  {UI_TEXT.home.peopleLabel[lang]}
                </label>
                <input
                  id="home-people"
                  type="number"
                  min={1}
                  max={20}
                  value={searchPeople}
                  onChange={(e) =>
                    onChangePeople(Math.max(1, Math.min(20, Number(e.target.value) || 1)))
                  }
                  className="w-full h-11 px-2.5 text-sm glass-input rounded-lg text-neutral-900 tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="home-budget" className="block text-xs font-medium text-neutral-600">
                  {UI_TEXT.home.budgetLabel[lang]} ($)
                </label>
                <input
                  id="home-budget"
                  type="number"
                  min={20}
                  step={10}
                  value={Math.max(10, Math.round(searchBudget / USD_RATE))}
                  onChange={(e) =>
                    onChangeBudget(Math.max(20, Number(e.target.value) || 40) * USD_RATE)
                  }
                  className="w-full h-11 px-2.5 text-sm glass-input rounded-lg text-neutral-900 tabular-nums"
                />
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.96 }}
                className="h-11 px-6 btn-liquid-primary text-sm font-semibold rounded-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{UI_TEXT.home.buildPlanBtn[lang]}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </motion.button>
            </div>
          </div>
        </form>
      </section>

      {/* 2. Three Value Pillars */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight text-balance">
          {UI_TEXT.home.pillarsTitle[lang]}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {UI_TEXT.home.pillars.map((pillar, idx) => {
            const pillarImage =
              idx === 0
                ? '/src/assets/images/slide_global_to_namangan_1796400856315.jpg'
                : idx === 1
                  ? '/src/assets/images/namangan_evening_maqom_1796404524056.jpg'
                  : '/src/assets/images/chorsu_bazaar_namangan_1796404522000.jpg';
            return (
              <div
                key={pillar.num}
                className="group glass-card rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="relative h-36 overflow-hidden bg-neutral-200">
                  <img
                    src={pillarImage}
                    alt={pillar.title[lang]}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-6 space-y-2.5 flex-1">
                  <div className="font-mono-tabular text-xs font-semibold text-[#0F766E]">
                    {pillar.num}.
                  </div>
                  <h3 className="text-lg font-semibold text-neutral-900">{pillar.title[lang]}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{pillar.desc[lang]}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Curated 8 Highlights from Catalog */}
      <section className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
            {UI_TEXT.home.catalogSectionTitle[lang]}
          </h2>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onNavigate('katalog')}
            className="text-sm font-semibold text-[#0F766E] hover:text-[#115E59] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span>{UI_TEXT.home.viewAllCatalog[lang]}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredPlaces.map((place) => {
            const isInPlan = addedPlaceIds.includes(place.id);
            return (
              <article
                key={place.id}
                className="group glass-card rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <PlaceArtwork
                    image={place.image}
                    alt={place.name[lang]}
                    category={place.category}
                    className="w-full h-44"
                  />
                  <div className="p-4 space-y-2">
                    <div className="text-xs text-neutral-500 flex items-center gap-1.5 truncate">
                      <span>{CATEGORY_LABELS[place.category][lang]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{place.area[lang]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-medium text-neutral-700">★ {place.rating}</span>
                    </div>
                    <h3 className="text-base font-semibold text-neutral-900 leading-snug">
                      {place.name[lang]}
                    </h3>
                    <div className="text-xs text-neutral-600 tabular-nums">
                      {place.hours[0]}:00–{place.hours[1]}:00 ·{' '}
                      <span className="font-semibold text-neutral-900">
                        {place.price === 0 ? UI_TEXT.common.free[lang] : formatMoney(place.price, lang)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 flex items-center gap-2 border-t border-neutral-200/50">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onAddPlaceToPlan(place)}
                    className={`flex-1 h-10 px-3 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors ${
                      isInPlan
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm border border-blue-500/40'
                        : 'btn-liquid-primary'
                    }`}
                  >
                    {isInPlan && <Check className="w-3.5 h-3.5 shrink-0" />}
                    <span>
                      {isInPlan
                        ? lang === 'uz'
                          ? 'Rejada'
                          : lang === 'ru'
                            ? 'В плане'
                            : 'In Plan'
                        : UI_TEXT.common.addToPlan[lang]}
                    </span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onOpenPlaceDetail(place)}
                    className="h-10 px-3 text-xs font-medium text-neutral-700 glass-subtle hover:bg-white/90 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    {UI_TEXT.common.details[lang]}
                  </motion.button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Visit AI Companion Banner */}
      <section className="glass-card rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 max-w-2xl">
          <div className="w-full sm:w-36 h-28 rounded-xl overflow-hidden shrink-0 border border-white/70 bg-neutral-200">
            <img
              src="/src/assets/images/slide_mulla_qirgiz_1796400858908.jpg"
              alt="Visit AI Namangan"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
              <Sparkles className="w-4 h-4" />
              <span>UZ · EN · RU</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight text-balance">
              {UI_TEXT.home.agentPromoTitle[lang]}
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              {UI_TEXT.home.agentPromoDesc[lang]}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onOpenDownloadModal}
            className="h-11 px-5 text-sm font-medium text-neutral-800 glass-subtle hover:bg-white/90 rounded-lg inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{UI_TEXT.home.downloadBtn[lang]}</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onNavigate('agent')}
            className="h-11 px-5 text-sm font-semibold btn-liquid-primary rounded-lg inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <span>{UI_TEXT.home.tryAgentBtn[lang]}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </section>
    </div>
  );
};
