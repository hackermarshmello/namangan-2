import React from 'react';
import { AlertTriangle, Bus, CheckCircle2, ExternalLink, Info, PlaneLanding, ShieldAlert, TrainFront } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LandingHubId, Lang, Origin, PassStatus, ShuttleDeparture, TransportOption } from '../types';
import { TRANSPORT_NAMES, UI_TEXT, formatMoney } from '../data/i18n';
import { OriginInput } from './OriginInput';

interface RoadSectionProps {
  lang: Lang;
  origin: Origin;
  originInputValue: string;
  selectedTransportId: string;
  landingHub?: LandingHubId;
  passStatus: PassStatus;
  shuttles: ShuttleDeparture[];
  peopleCount: number;
  onChangeOriginText: (val: string) => void;
  onSelectTransport: (transport: TransportOption) => void;
  onChangeLandingHub?: (hub: LandingHubId) => void;
  onChangePassStatus: (status: PassStatus) => void;
  onSwitchToTrain: () => void;
  onRequestBookShuttle: (shuttle: ShuttleDeparture) => void;
}

export const RoadSection: React.FC<RoadSectionProps> = ({
  lang,
  origin,
  originInputValue,
  selectedTransportId,
  landingHub = 'namangan_rail',
  passStatus,
  shuttles,
  peopleCount,
  onChangeOriginText,
  onSelectTransport,
  onChangeLandingHub,
  onChangePassStatus,
  onSwitchToTrain,
  onRequestBookShuttle,
}) => {
  const isTashkent = origin.id === 'tashkent';
  const hasTrainOption = origin.transportOptions.some((t) => t.id.includes('train'));

  const getOptionStatus = (opt: TransportOption) => {
    if (!opt.passRisk) {
      return {
        label:
          lang === 'uz'
            ? 'Ob-havoga boğliq emas'
            : lang === 'ru'
              ? 'Не зависит от погоды'
              : 'Weather-independent',
        tone: 'neutral' as const,
        disabled: false,
      };
    }
    if (passStatus === 'open') {
      return {
        label: lang === 'uz' ? 'Dovon oçiq' : lang === 'ru' ? 'Перевал открыт' : 'Pass Open',
        tone: 'success' as const,
        disabled: false,
      };
    }
    if (passStatus === 'snow_warning') {
      return {
        label:
          lang === 'uz'
            ? 'Yopilişi mumkin'
            : lang === 'ru'
              ? 'Возможно закрытие'
              : 'May close',
        tone: 'warning' as const,
        disabled: false,
      };
    }
    return {
      label: lang === 'uz' ? 'Dovon yopiq' : lang === 'ru' ? 'Перевал закрыт' : 'Pass Closed',
      tone: 'danger' as const,
      disabled: true,
    };
  };

  return (
    <section className="space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold text-neutral-900 tracking-tight">
            {lang === 'uz' ? 'Yöl hamrohi' : lang === 'ru' ? 'Спутник в пути' : 'Road Companion'}
          </h1>
          <p className="text-sm text-neutral-600">
            {lang === 'uz'
              ? 'Namanganga barça transport variantlari, Qamçiq dovoni holati va Toşkentdan shuttle.'
              : lang === 'ru'
                ? 'Все маршруты до Намангана, статус перевала Камчик и шаттл из Ташкента.'
                : 'Transport routes to Namangan, Kamchik Pass status, and Tashkent shuttle departures.'}
          </p>
        </div>

        <div className="w-full md:w-80 space-y-1">
          <label className="block text-xs font-medium text-neutral-600">
            {UI_TEXT.home.originLabel[lang]}
          </label>
          <OriginInput
            value={originInputValue}
            onChange={onChangeOriginText}
            lang={lang}
            placeholder={UI_TEXT.home.originPlaceholder[lang]}
          />
        </div>
      </div>

      {/* Kamchik Pass Status Control & Alerts */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src="/src/assets/images/slide_global_to_namangan_1796400856315.jpg"
              alt="Qamçiq dovoni"
              referrerPolicy="no-referrer"
              className="w-full sm:w-32 h-24 rounded-xl object-cover shrink-0 border border-white/70"
            />
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-neutral-900">
                {origin.passRoute
                  ? lang === 'uz'
                    ? 'Qamçiq dovoni holati'
                    : lang === 'ru'
                      ? 'Статус перевала Камчик'
                      : 'Kamchik Pass Status'
                  : lang === 'uz'
                    ? 'Yönaliş ob-havo holati'
                    : lang === 'ru'
                      ? 'Погодный статус маршрута'
                      : 'Route Weather Status'}
              </h2>
              <p className="text-xs text-neutral-500">
                {origin.passRoute
                  ? lang === 'uz'
                    ? 'Prototipda qölda almaştiriladi; işlab çiqarişda FVV va Özgidromet maʼlumotidan olinadi.'
                    : lang === 'ru'
                      ? 'В прототипе переключается вручную; в продакшене — данные МЧС и Узгидромета.'
                      : 'Manual toggle in prototype; connected to Emergency Ministry & Uzhydromet in production.'
                  : lang === 'uz'
                    ? 'Tanlangan yönaliş dovondan ötmaydi — ob-havo xavfi past.'
                    : lang === 'ru'
                      ? 'Выбранный маршрут не проходит через перевал — погодный риск низкий.'
                      : 'This route bypasses the mountain pass — low weather disruption risk.'}
              </p>
            </div>
          </div>

          {origin.passRoute && (
            <div className="flex flex-wrap items-center gap-1.5 p-1 glass-well rounded-xl w-fit">
              {(
                [
                  { id: 'open', uz: 'Oçiq', en: 'Open', ru: 'Открыт' },
                  {
                    id: 'snow_warning',
                    uz: 'Qor ogohlantirişi',
                    en: 'Snow Warning',
                    ru: 'Снег / предупреждение',
                  },
                  { id: 'closed', uz: 'Yopiq', en: 'Closed', ru: 'Закрыт' },
                ] as const
              ).map((st) => {
                const active = passStatus === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onChangePassStatus(st.id)}
                    className={`relative h-9 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      active ? 'text-neutral-900' : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pass-status-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        className="absolute inset-0 bg-white/95 rounded-lg shadow-xs border border-white"
                      />
                    )}
                    <span className="relative z-10">{st[lang]}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {origin.passRoute && passStatus === 'snow_warning' && (
            <motion.div
              key="snow-warning"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="bg-amber-50/90 backdrop-blur-md border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-sm text-amber-900">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  {lang === 'uz'
                    ? 'Visit AI ogohlantirişi: Qamçiq dovonida qor va tuman ehtimoli bor. Xavfsizlik uçun tezyurar poyezdga ötiş tavsiya etiladi.'
                    : lang === 'ru'
                      ? 'Предупреждение Visit AI: на перевале Камчик возможен снег и туман. Рекомендуем перейти на поезд.'
                      : 'Visit AI alert: snow and fog reported near Kamchik Pass. Switching to rail is recommended.'}
                </span>
              </div>
              {hasTrainOption && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={onSwitchToTrain}
                  className="h-10 px-4 bg-amber-900 hover:bg-amber-950 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
                >
                  <TrainFront className="w-4 h-4" />
                  <span>
                    {lang === 'uz'
                      ? 'Poyezdga ötiş'
                      : lang === 'ru'
                        ? 'Перейти на поезд'
                        : 'Switch to Train'}
                  </span>
                </motion.button>
              )}
            </motion.div>
          )}

          {origin.passRoute && passStatus === 'closed' && (
            <motion.div
              key="pass-closed"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="bg-red-50/90 backdrop-blur-md border border-red-200 rounded-xl p-4 flex items-start gap-2.5 text-sm text-red-900"
            >
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-red-700" />
              <span>
                {lang === 'uz'
                  ? 'Dovon yopiq: avtomobil va shuttle variantlari vaqtinça öçirildi, reja avtomatik ravişda poyezdga ötkazildi va byudjet qayta hisoblandi.'
                  : lang === 'ru'
                    ? 'Перевал закрыт: автомаршруты временно отключены, ваш план автоматически переведён на поезд с пересчётом бюджета.'
                    : 'Pass closed: road transport options are disabled and your trip has been automatically switched to rail with recalculated budget.'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Transport Options Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">
            {origin.names[lang]} → Namangan
          </h2>
          {origin.estimated && (
            <span className="text-xs font-medium text-amber-800">
              {UI_TEXT.common.estimatedPrice[lang]}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {origin.transportOptions.map((opt) => {
            const st = getOptionStatus(opt);
            const isSelected = opt.id === selectedTransportId;
            const optImg =
              opt.nameKey === 'flight_tashkent' || opt.nameKey === 'flight'
                ? '/src/assets/images/slide_global_to_namangan_1796400856315.jpg'
                : opt.nameKey === 'train' || opt.nameKey === 'electric_train'
                  ? '/src/assets/images/slide_chortoq_mountains_1796400855420.jpg'
                  : opt.nameKey === 'intercity_bus'
                    ? '/src/assets/images/chorsu_bazaar_namangan_1796404522000.jpg'
                    : '/src/assets/images/slide_global_to_namangan_1796400856315.jpg';
            return (
              <div
                key={opt.id}
                className={`glass-card rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all duration-200 ${
                  isSelected ? 'ring-2 ring-[#0F766E]/60' : ''
                } ${st.disabled ? 'opacity-55' : ''}`}
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={optImg}
                    alt={TRANSPORT_NAMES[opt.nameKey]?.[lang] || opt.nameKey}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-white/70"
                  />
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-neutral-900">
                        {TRANSPORT_NAMES[opt.nameKey]?.[lang] || opt.nameKey}
                      </h3>
                      <span
                        className={`text-xs font-medium whitespace-nowrap ${
                          st.tone === 'success'
                            ? 'text-emerald-700'
                            : st.tone === 'warning'
                              ? 'text-amber-700'
                              : st.tone === 'danger'
                                ? 'text-red-700'
                                : 'text-neutral-500'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>

                    <div className="text-xs text-neutral-600 tabular-nums flex items-center gap-2">
                      <span>
                        ~{opt.hours} {lang === 'uz' ? 'soat' : lang === 'ru' ? 'ч.' : 'hrs'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-neutral-900 text-sm">
                        {formatMoney(opt.priceRoundTrip, lang)} {UI_TEXT.common.perPerson[lang]}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-neutral-200/50">
                  {opt.ticketUrl.startsWith('http') ? (
                    <a
                      href={opt.ticketUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#0F766E] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{opt.providerLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs text-neutral-500">{opt.providerLabel}</span>
                  )}

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    disabled={st.disabled}
                    onClick={() => onSelectTransport(opt)}
                    className={`h-10 px-4 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer disabled:cursor-not-allowed ${
                      isSelected
                        ? 'bg-neutral-900 text-white'
                        : 'btn-liquid-primary disabled:opacity-40'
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
              </div>
            );
          })}
        </div>
      </div>

      {/* Qöniş (Landing Hub) & Şahar Avtobusi Summary */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-200/50 pb-3">
          <div className="flex items-center gap-2">
            <PlaneLanding className="w-5 h-5 text-[#0F766E]" />
            <h2 className="text-base font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Qöniş nuqtasi va şahar avtobuslari'
                : lang === 'ru'
                  ? 'Точка прибытия и городские автобусы'
                  : 'Landing Hub & Local Bus Connections'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#0F766E] font-medium">
            <Bus className="w-3.5 h-3.5" />
            <span>
              {lang === 'uz'
                ? 'Avtobus yöl kirasi ~$0.32'
                : lang === 'ru'
                  ? 'Проезд на автобусе ~$0.32'
                  : 'Local bus fare ~$0.32'}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(
            [
              {
                id: 'namangan_rail' as LandingHubId,
                title: {
                  uz: 'Namangan Temir Yöl Vokzali',
                  en: 'Namangan Railway Station',
                  ru: 'Ж/д вокзал Наманган',
                },
                desc: {
                  uz: 'Markazga 8 daqiqa · №2 va №7 avtobuslar bevosita Bobur boği va Çorsuga boradi ($2 transfer).',
                  en: '8 min to center · Buses #2 and #7 serve Babur Park & Chorsu ($2 transfer).',
                  ru: '8 мин до центра · Автобусы №2 и №7 до парка Бабура и Чорсу ($2 трансфер).',
                },
              },
              {
                id: 'namangan_airport' as LandingHubId,
                title: {
                  uz: 'Namangan Xalqaro Aeroporti (NMA)',
                  en: 'Namangan Airport (NMA)',
                  ru: 'Аэропорт Наманган (NMA)',
                },
                desc: {
                  uz: 'Qöniş va şahar markaziga 18 daqiqa ($3.6 transfer); şuningdek aeroport avtobusi mavjud.',
                  en: '18 min landing transfer to hotels ($3.6); airport city bus also available.',
                  ru: '18 мин до центра города ($3.6 трансфер); доступен городской автобус.',
                },
              },
              {
                id: 'tashkent_transfer' as LandingHubId,
                title: {
                  uz: 'Toşkent aeroportiga qöniş + ötiş',
                  en: 'Tashkent Airport Landing + Transfer',
                  ru: 'Прилёт в Ташкент + трансфер',
                },
                desc: {
                  uz: 'Xalqaro reysdan söng Toşkentdan poyezd, avtobus yoki Shuttle orqali kelinadi ($17.6).',
                  en: 'Land in Tashkent and connect via rail, coach bus, or Shuttle ($17.6).',
                  ru: 'Прилёт в Ташкент и переезд на поезде, автобусе или шаттле ($17.6).',
                },
              },
            ] as const
          ).map((hub) => {
            const active = landingHub === hub.id;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => onChangeLandingHub?.(hub.id)}
                className={`text-left rounded-xl p-4 border transition-all cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-[#0F766E]/10 border-[#0F766E] ring-1 ring-[#0F766E]/30'
                    : 'glass-subtle border-white/70 hover:bg-white/90'
                }`}
              >
                <div className="text-sm font-semibold text-neutral-900">{hub.title[lang]}</div>
                <p className="text-xs text-neutral-600 leading-relaxed">{hub.desc[lang]}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Namangan Shuttle */}
      {isTashkent && (
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <img
                src="/src/assets/images/slide_global_to_namangan_1796400856315.jpg"
                alt="Namangan Shuttle"
                referrerPolicy="no-referrer"
                className="w-16 h-12 rounded-xl object-cover shrink-0 border border-white/70"
              />
              <div>
                <h2 className="text-lg font-semibold text-neutral-900">
                  {lang === 'uz'
                    ? 'Namangan Shuttle (Toşkent → Namangan)'
                    : lang === 'ru'
                      ? 'Namangan Shuttle (Ташкент → Наманган)'
                      : 'Namangan Shuttle (Tashkent → Namangan)'}
                </h2>
                <p className="text-xs text-neutral-600">
                  {lang === 'uz'
                    ? `Belgilangan narx: ${formatMoney(240000, lang)} (ikki tomonga). Guruh: ${peopleCount} kişi.`
                    : lang === 'ru'
                      ? `Фиксированная цена: ${formatMoney(240000, lang)} (туда-обратно). Группа: ${peopleCount} чел.`
                      : `Fixed round-trip fare: ${formatMoney(240000, lang)}. Party size: ${peopleCount}.`}
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-neutral-200/50">
            {shuttles.map((sh) => {
              const disabled = passStatus === 'closed' || sh.seatsLeft < peopleCount;
              return (
                <div
                  key={sh.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2.5 text-sm font-semibold text-neutral-900 tabular-nums">
                      <span className="font-mono-tabular">{sh.time}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sh.route}</span>
                    </div>
                    <div className="text-xs text-neutral-600 tabular-nums">
                      {lang === 'uz'
                        ? `Böş joylar: ${sh.seatsLeft} / ${sh.seatsTotal}`
                        : lang === 'ru'
                          ? `Свободных мест: ${sh.seatsLeft} / ${sh.seatsTotal}`
                          : `Seats left: ${sh.seatsLeft} / ${sh.seatsTotal}`}
                      {sh.seatsLeft < peopleCount && (
                        <span className="ml-2 text-red-700 font-medium">
                          {lang === 'uz'
                            ? '· Joy yetarli emas'
                            : lang === 'ru'
                              ? '· Недостаточно мест'
                              : '· Not enough seats'}
                        </span>
                      )}
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    disabled={disabled}
                    onClick={() => onRequestBookShuttle(sh)}
                    className="h-10 px-4 btn-liquid-primary disabled:opacity-45 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                  >
                    {lang === 'uz'
                      ? 'Joy band qiliş'
                      : lang === 'ru'
                        ? 'Забронировать место'
                        : 'Reserve Seats'}
                  </motion.button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* General Kamchik Pass Tips */}
      <div className="glass-card rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-base font-semibold text-neutral-900">
          <Info className="w-4 h-4 text-[#0F766E]" />
          <span>
            {lang === 'uz'
              ? 'Dovondan ötiş böyiça umumiy eslatmalar'
              : lang === 'ru'
                ? 'Общие рекомендации для поездки через перевал'
                : 'General Mountain Pass Tips'}
          </span>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-neutral-700">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
            <span>
              {lang === 'uz'
                ? 'Toza içimlik suvi oling va yengil ovqatlaning.'
                : lang === 'ru'
                  ? 'Возьмите питьевую воду и лёгкий перекус.'
                  : 'Carry drinking water and light snacks.'}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
            <span>
              {lang === 'uz'
                ? 'Balandlikda quloq bitişi kuzatilsa, tez-tez yutining yoki çoy içing.'
                : lang === 'ru'
                  ? 'При заложенности ушей на высоте сделайте глоток воды или зевните.'
                  : 'For ear pressure at altitude, sip water or swallow gently.'}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
            <span>
              {lang === 'uz'
                ? 'Boş oğriği yoki çarçoq sezilsa, töxtab dam oling.'
                : lang === 'ru'
                  ? 'При головной боли или усталости сделайте остановку и отдохните.'
                  : 'Stop and rest if you feel headache or fatigue.'}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
            <span className="tabular-nums">
              {lang === 'uz'
                ? 'Şoşilinç holatlarda tez yordam raqami: 103.'
                : lang === 'ru'
                  ? 'Номер экстренной медицинской помощи: 103.'
                  : 'Emergency medical assistance hotline: 103.'}
            </span>
          </li>
        </ul>
        <p className="text-xs text-neutral-500 pt-1">
          {lang === 'uz'
            ? 'Eslatma: bu maʼlumotlar umumiy yöl maslahatlari bölib, tibbiy tavsiya emas.'
            : lang === 'ru'
              ? 'Примечание: носит справочный характер и не является медицинской рекомендацией.'
              : 'Disclaimer: general travel tips only, not medical advice.'}
        </p>
      </div>
    </section>
  );
};
