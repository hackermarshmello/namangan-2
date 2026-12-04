import React from 'react';
import { X, Smartphone, CheckCircle2, Check, MapPin, Sparkles, Star, MessageSquareQuote } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Hotel, Lang, NearbyOffering, NearbyOfferingType, Place, PlaceImpression } from '../types';
import { HOTELS } from '../data/catalog';
import { CATEGORY_LABELS, UI_TEXT, formatMoney } from '../data/i18n';
import { PlaceArtwork } from './PlaceArtwork';

const modalTransition = { duration: 0.2, ease: [0.16, 1, 0.3, 1] as const };

const OFFERING_TYPE_LABEL: Record<NearbyOfferingType, { uz: string; en: string; ru: string }> = {
  tailor: { uz: 'Tikuvçilik / Kastyum', en: 'Tailoring / Suit', ru: 'Пошив / Костюм' },
  souvenir: { uz: 'Estalik / Sovğa', en: 'Souvenir / Gift', ru: 'Сувенир / Подарок' },
  historical: { uz: 'Tarixiy joy', en: 'Historic Site', ru: 'История' },
  attraction: { uz: 'Atraksion / Hordiq', en: 'Attraction', ru: 'Аттракцион' },
  dining: { uz: 'Milliy taom', en: 'Dining', ru: 'Кухня' },
};

// 1. Place Detail Modal
interface PlaceDetailModalProps {
  place: Place | null;
  lang: Lang;
  addedPlaceIds: string[];
  addedOfferingIds: string[];
  impressions?: PlaceImpression[];
  onClose: () => void;
  onAddToPlan: (place: Place) => void;
  onAddOffering: (offering: NearbyOffering) => void;
  onViewPlan: () => void;
}

export const PlaceDetailModal: React.FC<PlaceDetailModalProps> = ({
  place,
  lang,
  addedPlaceIds,
  addedOfferingIds,
  impressions = [],
  onClose,
  onAddToPlan,
  onAddOffering,
  onViewPlan,
}) => {
  const isPlaceInPlan = place ? addedPlaceIds.includes(place.id) : false;
  const placeImpressions = place ? impressions.filter((imp) => imp.placeId === place.id) : [];
  const avgValueScore =
    placeImpressions.length > 0
      ? (
          placeImpressions.reduce((sum, i) => sum + i.valueForMoney, 0) /
          placeImpressions.length
        ).toFixed(1)
      : null;

  return (
    <AnimatePresence>
      {place && (
        <motion.div
          key="place-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
        >
          <motion.div
            key="place-detail-card"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={modalTransition}
            className="glass-modal rounded-2xl max-w-2xl w-full overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative shrink-0">
              <PlaceArtwork
                image={place.image}
                alt={place.name[lang]}
                category={place.category}
                className="w-full h-52 sm:h-60"
              />
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label={UI_TEXT.common.close[lang]}
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/45 backdrop-blur-md hover:bg-black/65 text-white border border-white/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="text-xs text-neutral-500 flex flex-wrap items-center gap-2">
                <span>{CATEGORY_LABELS[place.category][lang]}</span>
                <span aria-hidden="true">·</span>
                <span>{place.area[lang]}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-semibold text-neutral-700">★ {place.rating}</span>
              </div>

              <h2 className="font-display text-2xl font-semibold text-neutral-900">
                {place.name[lang]}
              </h2>

              <p className="text-sm text-neutral-600 leading-relaxed">
                {place.description[lang]}
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-neutral-200/60 text-xs">
                <div>
                  <span className="text-neutral-500 block">{UI_TEXT.common.hoursLabel[lang]}</span>
                  <span className="font-semibold text-neutral-900 tabular-nums">
                    {place.hours[0]}:00 – {place.hours[1]}:00
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500 block">{UI_TEXT.common.priceLabel[lang]}</span>
                  <span className="font-semibold text-neutral-900 tabular-nums">
                    {place.price === 0
                      ? UI_TEXT.common.free[lang]
                      : `${formatMoney(place.price, lang)} ${UI_TEXT.common.perPerson[lang]}`}
                  </span>
                </div>
              </div>

              {/* Nearby & On-Site Opportunities */}
              {place.nearbyOfferings && place.nearbyOfferings.length > 0 && (
                <div className="pt-3 border-t border-neutral-200/60 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#0F766E] shrink-0" />
                      <h3 className="text-sm font-semibold text-neutral-900">
                        {lang === 'uz'
                          ? 'Şu manzildagi va yaqin atrofdagi imkoniyatlar'
                          : lang === 'ru'
                            ? 'Возможности и сервисы рядом с объектом'
                            : 'Available Nearby Experiences & Services'}
                      </h3>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {place.nearbyOfferings.map((off) => {
                      const isAdded = addedOfferingIds.includes(off.id);
                      return (
                        <div
                          key={off.id}
                          className="glass-subtle rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                              <span className="text-[#0F766E]">
                                {OFFERING_TYPE_LABEL[off.type][lang]}
                              </span>
                              <span className="text-neutral-400">·</span>
                              <span className="inline-flex items-center gap-1 text-neutral-600 font-medium tabular-nums">
                                <MapPin className="w-3 h-3" />
                                {off.distanceMeters} m
                              </span>
                              <span className="text-neutral-400">·</span>
                              <span className="font-mono-tabular text-neutral-900">
                                {formatMoney(off.price, lang)}
                                {off.perPerson ? ` ${UI_TEXT.common.perPerson[lang]}` : ''}
                              </span>
                            </div>
                            <div className="text-sm font-semibold text-neutral-900">
                              {off.name[lang]}
                            </div>
                            <p className="text-xs text-neutral-600 leading-relaxed">
                              {off.description[lang]}
                            </p>
                          </div>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => onAddOffering(off)}
                            className={`h-9 px-3.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors ${
                              isAdded
                                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm border border-blue-500/40'
                                : 'btn-liquid-primary'
                            }`}
                          >
                            {isAdded && <Check className="w-3.5 h-3.5 shrink-0" />}
                            <span>
                              {isAdded
                                ? lang === 'uz'
                                  ? 'Rejada'
                                  : lang === 'ru'
                                    ? 'В плане'
                                    : 'In Plan'
                                : UI_TEXT.common.addToPlan[lang]}
                            </span>
                          </motion.button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Open Tourist Impressions & Value-for-Money View */}
              <div className="pt-3 border-t border-neutral-200/60 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquareQuote className="w-4 h-4 text-[#0F766E] shrink-0" />
                    <h3 className="text-sm font-semibold text-neutral-900">
                      {lang === 'uz'
                        ? 'Sayyohlar taʼsurotlari va xarajatga arziş bahosi'
                        : lang === 'ru'
                          ? 'Впечатления туристов и оценка цена/качество'
                          : 'Tourist Impressions & Value-for-Money'}
                    </h3>
                  </div>
                  {avgValueScore && (
                    <span className="text-xs font-semibold text-[#0F766E] tabular-nums">
                      {lang === 'uz'
                        ? `Xarajatga arzişi: ${avgValueScore}/5 (${placeImpressions.length} ta)`
                        : lang === 'ru'
                          ? `Цена/качество: ${avgValueScore}/5 (${placeImpressions.length})`
                          : `Value score: ${avgValueScore}/5 (${placeImpressions.length})`}
                    </span>
                  )}
                </div>

                {placeImpressions.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    {lang === 'uz'
                      ? 'Hali taʼsurotlar yuklanmagan. Sayohatdan söng Turist kabinetida birinçi bölib taʼsurot qoldiring.'
                      : lang === 'ru'
                        ? 'Впечатлений пока нет. Оставьте первый отзыв в Кабинете туриста после визита.'
                        : 'No impressions uploaded yet. Share the first impression from your Traveler Cabinet.'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {placeImpressions.map((imp) => (
                      <div
                        key={imp.id}
                        className="glass-subtle rounded-xl p-3.5 space-y-2"
                      >
                        <div className="flex items-start gap-3">
                          {imp.photoUrl && (
                            <img
                              src={imp.photoUrl}
                              alt={imp.authorName}
                              referrerPolicy="no-referrer"
                              className="w-16 h-16 rounded-lg object-cover shrink-0 border border-white/80"
                            />
                          )}
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-neutral-900">
                                {imp.authorName} ·{' '}
                                <span className="font-normal text-neutral-500">
                                  {imp.originCountry} · {imp.createdAt}
                                </span>
                              </span>
                              <span className="inline-flex items-center gap-2 font-mono-tabular">
                                <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                                  {imp.rating}
                                </span>
                                <span className="text-[#0F766E] font-semibold">
                                  {lang === 'uz'
                                    ? `Qiymat ${imp.valueForMoney}/5`
                                    : lang === 'ru'
                                      ? `Ценность ${imp.valueForMoney}/5`
                                      : `Value ${imp.valueForMoney}/5`}
                                </span>
                              </span>
                            </div>

                            <p className="text-xs text-neutral-800 leading-relaxed">{imp.text}</p>

                            <div className="text-[11px] text-neutral-600 pt-0.5">
                              <span className="font-semibold text-[#0F766E]">Visit AI: </span>
                              <span>{imp.aiSummaryUz}</span>
                            </div>

                            {(imp.aiStrengths.length > 0 || imp.aiWeaknesses.length > 0) && (
                              <div className="text-[11px] text-neutral-500 flex flex-wrap items-center gap-1.5">
                                {imp.aiStrengths.length > 0 && (
                                  <span className="text-emerald-800">
                                    +{imp.aiStrengths.join(' · ')}
                                  </span>
                                )}
                                {imp.aiWeaknesses.length > 0 && (
                                  <span className="text-amber-800">
                                    · −{imp.aiWeaknesses.join(' · ')}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onAddToPlan(place)}
                  className={`flex-1 h-11 px-4 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-colors ${
                    isPlaceInPlan
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm border border-blue-500/40'
                      : 'btn-liquid-primary'
                  }`}
                >
                  {isPlaceInPlan && <Check className="w-4 h-4 shrink-0" />}
                  <span>
                    {isPlaceInPlan
                      ? lang === 'uz'
                        ? 'Rejaga qöşilgan'
                        : lang === 'ru'
                          ? 'Добавлено в план'
                          : 'Added to Plan'
                      : UI_TEXT.common.addToPlan[lang]}
                  </span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    onClose();
                    onViewPlan();
                  }}
                  className="h-11 px-4 glass-subtle hover:bg-white/90 text-neutral-800 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
                >
                  {UI_TEXT.common.viewPlan[lang]}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// 2. Hotel Replace Modal
interface HotelModalProps {
  isOpen: boolean;
  lang: Lang;
  currentHotelId: string;
  nights: number;
  rooms: number;
  onSelectHotel: (hotel: Hotel) => void;
  onClose: () => void;
}

export const HotelModal: React.FC<HotelModalProps> = ({
  isOpen,
  lang,
  currentHotelId,
  nights,
  rooms,
  onSelectHotel,
  onClose,
}) => {
  const currentHotel = HOTELS.find((h) => h.id === currentHotelId) || null;
  const currentTotal = currentHotel ? currentHotel.pricePerNight * nights * rooms : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="hotel-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
        >
          <motion.div
            key="hotel-modal-card"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={modalTransition}
            className="glass-modal rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-neutral-200/60 pb-3">
              <h2 className="font-display text-xl font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Mehmonxonani tanlaş'
                  : lang === 'ru'
                    ? 'Выбор отеля'
                    : 'Select Hotel'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-lg hover:bg-neutral-900/5 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="divide-y divide-neutral-200/50">
              {HOTELS.map((h) => {
                const totalForH = h.pricePerNight * nights * rooms;
                const diff = totalForH - currentTotal;
                const isSelected = h.id === currentHotelId;

                return (
                  <div
                    key={h.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {h.image && (
                        <img
                          src={h.image}
                          alt={h.name[lang]}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/70"
                        />
                      )}
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-sm font-semibold text-neutral-900">
                          {h.name[lang]} ·{' '}
                          <span className="font-normal text-neutral-500">
                            {h.area[lang]} · ★ {h.rating}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-600 tabular-nums">
                          {formatMoney(h.pricePerNight, lang)} {UI_TEXT.common.perNight[lang]}
                          {nights > 0 && currentHotel && (
                            <span className="ml-2 font-medium text-neutral-800">
                              (
                              {diff === 0
                                ? lang === 'uz'
                                  ? 'joriy tanlov'
                                  : lang === 'ru'
                                    ? 'текущий выбор'
                                    : 'current selection'
                                : diff > 0
                                  ? `+${formatMoney(diff, lang)}`
                                  : `${formatMoney(diff, lang)}`}
                              )
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        onSelectHotel(h);
                        onClose();
                      }}
                      className={`h-9 px-4 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                        isSelected
                          ? 'bg-neutral-900 text-white'
                          : 'btn-liquid-primary'
                      }`}
                    >
                      {isSelected
                        ? lang === 'uz'
                          ? 'Tanlangan'
                          : lang === 'ru'
                            ? 'Выбрано'
                            : 'Selected'
                        : UI_TEXT.common.select[lang]}
                    </motion.button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// 3. Generic Confirmation Modal
interface ConfirmModalProps {
  isOpen: boolean;
  lang: Lang;
  title: string;
  body: string;
  priceText?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  lang,
  title,
  body,
  priceText,
  onConfirm,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="confirm-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
        >
          <motion.div
            key="confirm-modal-card"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={modalTransition}
            className="glass-modal rounded-2xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-neutral-900">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-lg hover:bg-neutral-900/5 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-neutral-600 leading-relaxed">{body}</p>

            {priceText && (
              <div className="glass-subtle rounded-lg px-4 py-2.5 text-sm font-mono-tabular font-semibold text-neutral-900">
                {priceText}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={onClose}
                className="h-10 px-4 glass-subtle hover:bg-white/90 text-neutral-700 text-xs font-semibold rounded-lg cursor-pointer"
              >
                {UI_TEXT.common.cancel[lang]}
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className="h-10 px-5 btn-liquid-primary text-xs font-semibold rounded-lg cursor-pointer"
              >
                {UI_TEXT.common.confirm[lang]}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// 4. Download App Modal
interface DownloadModalProps {
  isOpen: boolean;
  lang: Lang;
  onSelectLanguage: (next: Lang) => void;
  onClose: () => void;
}

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  lang,
  onSelectLanguage,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="download-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
        >
          <motion.div
            key="download-modal-card"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={modalTransition}
            className="glass-modal rounded-2xl max-w-lg w-full p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5 text-[#0F766E]" />
                <h2 className="font-display text-xl font-semibold text-neutral-900">
                  {lang === 'uz'
                    ? 'Visit Namangan ilovasini örnatiş'
                    : lang === 'ru'
                      ? 'Установить приложение Visit Namangan'
                      : 'Install Visit Namangan App'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-lg hover:bg-neutral-900/5 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-neutral-600">
                {lang === 'uz'
                  ? 'Ilova va Visit AI tilini tanlang'
                  : lang === 'ru'
                    ? 'Выберите язык приложения и Visit AI'
                    : 'Select App & Visit AI Language'}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { code: 'uz', label: 'Özbekça' },
                    { code: 'en', label: 'English' },
                    { code: 'ru', label: 'Русский' },
                  ] as const
                ).map((item) => (
                  <motion.button
                    key={item.code}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onSelectLanguage(item.code)}
                    className={`h-10 px-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      lang === item.code
                        ? 'btn-liquid-primary'
                        : 'glass-subtle text-neutral-700 hover:bg-white/90'
                    }`}
                  >
                    {item.label}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="space-y-3 text-sm text-neutral-700">
              <div className="glass-subtle rounded-xl p-4 space-y-1.5">
                <div className="font-semibold text-neutral-900">iPhone (Safari)</div>
                <p className="text-xs text-neutral-600">
                  {lang === 'uz'
                    ? 'Pastki «Ulaşiş» (Share) tugmasini bosing va «Boş ekranga qöşiş» (Add to Home Screen) bandini tanlang.'
                    : lang === 'ru'
                      ? 'Нажмите «Поделиться» в Safari и выберите «На экран „Домой“».'
                      : 'Tap the Share button in Safari and select "Add to Home Screen".'}
                </p>
              </div>
              <div className="glass-subtle rounded-xl p-4 space-y-1.5">
                <div className="font-semibold text-neutral-900">Android (Chrome)</div>
                <p className="text-xs text-neutral-600">
                  {lang === 'uz'
                    ? 'Brauzer menyusidan (⋮) «Ilovani örnatiş» yoki «Boş ekranga qöşiş» tugmasini bosing.'
                    : lang === 'ru'
                      ? 'Откройте меню браузера (⋮) и выберите «Установить приложение» или «Добавить на главный экран».'
                      : 'Open the browser menu (⋮) and tap "Install app" or "Add to Home screen".'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-neutral-500 pt-2 border-t border-neutral-200/60">
              <span>
                App Store / Google Play —{' '}
                {lang === 'uz' ? 'tez kunda' : lang === 'ru' ? 'скоро' : 'coming soon'}
              </span>
              <span className="inline-flex items-center gap-1 text-[#0F766E] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>PWA · Push · Oflayn reja</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
