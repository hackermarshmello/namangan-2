import React, { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { Hotel, Lang, Place, PlaceCategory } from '../types';
import { HOTELS, PLACES } from '../data/catalog';
import { CATEGORY_LABELS, UI_TEXT, formatMoney } from '../data/i18n';
import { PlaceArtwork } from './PlaceArtwork';

interface CatalogSectionProps {
  lang: Lang;
  selectedHotelId: string;
  addedPlaceIds: string[];
  onAddPlaceToPlan: (place: Place) => void;
  onSelectHotel: (hotel: Hotel) => void;
  onOpenPlaceDetail: (place: Place) => void;
}

const CATEGORIES: Array<PlaceCategory | 'all'> = [
  'all',
  'tarix',
  'ziyorat',
  'tabiat',
  'hunarmand',
  'taom',
  'xarid',
  'kechki',
  'mehmonxona',
];

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  lang,
  selectedHotelId,
  addedPlaceIds,
  onAddPlaceToPlan,
  onSelectHotel,
  onOpenPlaceDetail,
}) => {
  const [activeCategory, setActiveCategory] = useState<PlaceCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const foldQuery = (s: string) =>
    s
      .toLowerCase()
      .replace(/ö/g, 'o')
      .replace(/ğ/g, 'g')
      .replace(/ş/g, 'sh')
      .replace(/ç/g, 'ch')
      .replace(/['ʻʼ’‘`]/g, '');

  const filteredPlaces = useMemo(() => {
    if (activeCategory === 'mehmonxona') return [];
    const q = foldQuery(query.trim());
    return PLACES.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        foldQuery(p.name[lang]).includes(q) ||
        foldQuery(p.name.uz).includes(q) ||
        foldQuery(p.area[lang]).includes(q) ||
        p.tags.some((t) => foldQuery(t).includes(q))
      );
    });
  }, [activeCategory, query, lang]);

  const filteredHotels = useMemo(() => {
    if (activeCategory !== 'all' && activeCategory !== 'mehmonxona') return [];
    const q = foldQuery(query.trim());
    return HOTELS.filter((h) => {
      if (!q) return true;
      return (
        foldQuery(h.name[lang]).includes(q) ||
        foldQuery(h.area[lang]).includes(q)
      );
    });
  }, [activeCategory, query, lang]);

  const title =
    lang === 'uz' ? 'Namangan katalogi' : lang === 'ru' ? 'Каталог Намангана' : 'Namangan Catalog';
  const searchPlaceholder =
    lang === 'uz'
      ? 'Nom yoki hudud böyiça qidiriş...'
      : lang === 'ru'
        ? 'Поиск по названию или району...'
        : 'Search by name or area...';

  return (
    <section className="space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold text-neutral-900 tracking-tight">
            {title}
          </h1>
          <p className="text-sm text-neutral-600">
            {lang === 'uz'
              ? 'Tasdiqlangan tarixiy maskanlar, ziyoratgohlar, hunarmandlar, çoyxonalar va hamkor mehmonxonalar.'
              : lang === 'ru'
                ? 'Проверенные исторические памятники, святыни, мастерские, чайханы и отели-партнёры.'
                : 'Verified heritage sites, shrines, master workshops, teahouses, and partner hotels.'}
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full h-11 pl-9 pr-3 text-sm glass-input rounded-lg text-neutral-900"
          />
        </div>
      </div>

      {/* Liquid Glass Category Filter Bar with sliding indicator */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 glass-well rounded-xl">
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`relative h-9 px-3.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                active ? 'text-neutral-900 font-semibold' : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="catalog-cat-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 bg-white/95 rounded-lg shadow-xs border border-white"
                />
              )}
              <span className="relative z-10">{CATEGORY_LABELS[cat][lang]}</span>
            </button>
          );
        })}
      </div>

      {/* Places Grid */}
      {filteredPlaces.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlaces.map((place) => {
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
                    className="w-full h-48"
                  />
                  <div className="p-5 space-y-2">
                    <div className="text-xs text-neutral-500 flex items-center gap-1.5 truncate">
                      <span>{CATEGORY_LABELS[place.category][lang]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{place.area[lang]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-semibold text-neutral-700">★ {place.rating}</span>
                    </div>
                    <h2 className="text-lg font-semibold text-neutral-900 leading-snug">
                      {place.name[lang]}
                    </h2>
                    <p className="text-sm text-neutral-600 line-clamp-2">{place.description[lang]}</p>
                    <div className="pt-1 text-xs text-neutral-600 tabular-nums">
                      {UI_TEXT.common.hoursLabel[lang]}: {place.hours[0]}:00–{place.hours[1]}:00 ·{' '}
                      <span className="font-semibold text-neutral-900">
                        {place.price === 0
                          ? UI_TEXT.common.free[lang]
                          : `${formatMoney(place.price, lang)} ${UI_TEXT.common.perPerson[lang]}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-neutral-200/50 flex items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onAddPlaceToPlan(place)}
                    className={`flex-1 h-10 px-4 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1.5 transition-colors ${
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
                    className="h-10 px-4 text-xs font-medium text-neutral-700 glass-subtle hover:bg-white/90 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    {UI_TEXT.common.details[lang]}
                  </motion.button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Hotels Section */}
      {filteredHotels.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-neutral-900">
            {CATEGORY_LABELS.mehmonxona[lang]}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHotels.map((hotel) => {
              const isSelected = hotel.id === selectedHotelId;
              return (
                <article
                  key={hotel.id}
                  className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <PlaceArtwork
                      image={hotel.image}
                      alt={hotel.name[lang]}
                      category="mehmonxona"
                      className="w-full h-44"
                    />
                    <div className="p-5 space-y-2">
                      <div className="text-xs text-neutral-500 flex items-center gap-1.5">
                        <span>{CATEGORY_LABELS.mehmonxona[lang]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{hotel.area[lang]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-semibold text-neutral-700">★ {hotel.rating}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-neutral-900">{hotel.name[lang]}</h3>
                      <p className="text-sm text-neutral-600">{hotel.description[lang]}</p>
                      <div className="text-sm font-semibold text-neutral-900 tabular-nums pt-1">
                        {formatMoney(hotel.pricePerNight, lang)}{' '}
                        <span className="text-xs font-normal text-neutral-500">
                          {UI_TEXT.common.perNight[lang]}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-3 border-t border-neutral-200/50">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onSelectHotel(hotel)}
                      className={`w-full h-10 px-4 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                        isSelected ? 'bg-neutral-900 text-white' : 'btn-liquid-primary'
                      }`}
                    >
                      {isSelected
                        ? lang === 'uz'
                          ? 'Rejadagi mehmonxona'
                          : lang === 'ru'
                            ? 'Выбрано в плане'
                            : 'Selected in Plan'
                        : lang === 'uz'
                          ? 'Rejaga mehmonxona qiliş'
                          : lang === 'ru'
                            ? 'Выбрать для плана'
                            : 'Use in Trip Plan'}
                    </motion.button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {filteredPlaces.length === 0 && filteredHotels.length === 0 && (
        <div className="glass-card rounded-2xl p-10 text-center text-sm text-neutral-500">
          {lang === 'uz'
            ? 'Qidiruv böyiça mos joy topilmadi.'
            : lang === 'ru'
              ? 'По вашему запросу ничего не найдено.'
              : 'No matching places found.'}
        </div>
      )}
    </section>
  );
};
