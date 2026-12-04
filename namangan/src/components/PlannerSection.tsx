import React, { useState } from 'react';
import {
  AlertTriangle,
  BadgePercent,
  Check,
  Cloud,
  CloudRain,
  ExternalLink,
  Plus,
  Snowflake,
  Sparkles,
  Sun,
  Ticket,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CashbackPartnerRequest,
  Hotel,
  HotelWaiverReason,
  InterestKey,
  LandingHubId,
  Lang,
  LocalTransitMode,
  Origin,
  PlanState,
  SectionId,
  TransportWaiverReason,
  TripPace,
} from '../types';
import { FESTIVAL_CALENDAR, HOTELS, PARTNER_BUSINESSES, PLACES } from '../data/catalog';
import {
  CURRENCY_LABEL,
  INTEREST_LABELS,
  MONTH_NAMES,
  TRANSPORT_NAMES,
  UI_TEXT,
  USD_RATE,
  formatMoney,
} from '../data/i18n';
import {
  PlanCostBreakdown,
  computeTripWeather,
  computeWeatherAdvisories,
  formatMinutes,
} from '../utils/planner';
import { OriginInput } from './OriginInput';
import { DayRouteMap } from './DayRouteMap';

interface PlannerSectionProps {
  lang: Lang;
  plan: PlanState;
  origin: Origin;
  breakdown: PlanCostBreakdown;
  activeDayIndex: number;
  isPlanningAI: boolean;
  approvedCashbackRules: CashbackPartnerRequest[];
  onChangeDayIndex: (idx: number) => void;
  onUpdatePlanInputs: (patch: Partial<PlanState>) => void;
  onGenerateAIPlan: (modificationPrompt?: string) => void;
  onRemovePlaceFromDay: (dayIdx: number, placeIdx: number) => void;
  onAddPlaceToDay: (dayIdx: number, placeId: string) => void;
  onRemoveOffering: (offeringId: string) => void;
  onToggleTransportTicketExclusion: (reason: TransportWaiverReason) => void;
  onToggleLandingExclusion: () => void;
  onToggleHotelExclusion: (reason: HotelWaiverReason) => void;
  onTogglePlaceTicketExclusion: (placeId: string) => void;
  onOpenHotelModal: () => void;
  onNavigate: (section: SectionId) => void;
}

const INTEREST_KEYS: InterestKey[] = [
  'tarix',
  'ziyorat',
  'tabiat',
  'hunar',
  'sanat',
  'pichoq',
  'festival',
  'xarid',
  'biznes',
];

export const PlannerSection: React.FC<PlannerSectionProps> = ({
  lang,
  plan,
  origin,
  breakdown,
  activeDayIndex,
  isPlanningAI,
  approvedCashbackRules,
  onChangeDayIndex,
  onUpdatePlanInputs,
  onGenerateAIPlan,
  onRemovePlaceFromDay,
  onAddPlaceToDay,
  onRemoveOffering,
  onToggleTransportTicketExclusion,
  onToggleLandingExclusion,
  onToggleHotelExclusion,
  onTogglePlaceTicketExclusion,
  onOpenHotelModal,
  onNavigate,
}) => {
  const [modifyText, setModifyText] = useState('');
  const [addPlaceId, setAddPlaceId] = useState(PLACES[0].id);

  const waiverScenarios: Array<{
    id: TransportWaiverReason;
    label: { uz: string; en: string; ru: string };
    probNote: { uz: string; en: string; ru: string };
  }> = [
    {
      id: 'none',
      label: { uz: 'Öz hisobimdan', en: 'Self-paid ticket', ru: 'За свой счёт' },
      probNote: { uz: 'Standart (100% kiritilgan)', en: 'Standard included', ru: 'Включён в расчёт' },
    },
    {
      id: 'company',
      label: { uz: 'Firma hisobidan', en: 'Company-paid ticket', ru: 'За счёт компании' },
      probNote: { uz: 'Xizmat safari — ayiriladi', en: 'Corporate travel — deducted', ru: 'Командировка — вычитается' },
    },
    {
      id: 'prepaid',
      label: { uz: 'Bilet olingan', en: 'Pre-purchased ticket', ru: 'Билет уже куплен' },
      probNote: { uz: 'Oldindan tölangan — ayiriladi', en: 'Already paid — deducted', ru: 'Оплачен заранее — вычитается' },
    },
    {
      id: 'private',
      label: { uz: 'Şaxsiy avto / döst', en: 'Private car / ride', ru: 'Личное авто' },
      probNote: { uz: 'Bilet xarajati yöq', en: 'No ticket expense', ru: 'Без билета' },
    },
    {
      id: 'voucher',
      label: { uz: 'Vauçer / imtiyoz', en: 'Partner voucher', ru: 'Ваучер / льгота' },
      probNote: { uz: 'Bepul qoplangan', en: 'Covered by voucher', ru: 'Покрыто ваучером' },
    },
  ];

  const selectedHotel: Hotel | undefined = HOTELS.find((h) => h.id === plan.hotelId);
  const avgHotelPrice =
    HOTELS.reduce((sum, h) => sum + h.pricePerNight, 0) / HOTELS.length;
  const hotelPctDiff = selectedHotel
    ? Math.round(((selectedHotel.pricePerNight - avgHotelPrice) / avgHotelPrice) * 100)
    : 0;

  const selectedTransport = origin.transportOptions.find((t) => t.id === plan.transportId);

  const daysLoopCount = plan.days === 0.5 ? 1 : Math.max(1, Math.min(7, Math.round(plan.days)));
  const weatherDays = computeTripWeather(plan.startDate, daysLoopCount);
  const { advisories } = computeWeatherAdvisories(weatherDays, origin.passRoute, lang);
  const tripMonthIdx = weatherDays[0]?.monthIndex ?? 4;
  const activeFestivals = FESTIVAL_CALENDAR.filter((f) => f.months.includes(tripMonthIdx));
  const hasKnifeInPlan =
    plan.interests.includes('pichoq') ||
    plan.dayPlaces.flat().some((id) => id === 'chust_knife_forge' || id === 'chust_artisans');

  const toggleInterest = (key: InterestKey) => {
    const exists = plan.interests.includes(key);
    const next = exists
      ? plan.interests.filter((k) => k !== key)
      : [...plan.interests, key];
    onUpdatePlanInputs({ interests: next.length > 0 ? next : ['tarix'] });
  };

  const currentDaySchedule = breakdown.daySchedules[activeDayIndex] || {
    stops: [],
    totalKm: 0,
  };

  const quickModifyButtons = [
    {
      id: 'cheaper',
      label: { uz: 'Arzonroq qil', en: 'Make it cheaper', ru: 'Сделать дешевле' },
      prompt: 'Make the trip cheaper with a budget-friendly hotel and lower-cost stops',
    },
    {
      id: 'ziyorat',
      label: { uz: 'Ziyoratga köproq vaqt', en: 'More pilgrimage time', ru: 'Больше паломничества' },
      prompt: 'Focus more on ziyorat pilgrimage sites like Sulton Uvays and Khoja Amin',
    },
    {
      id: 'family',
      label: { uz: 'Bolalar bilan, kamroq yuriş', en: 'Family-friendly, less walking', ru: 'С детьми, меньше ходьбы' },
      prompt: 'Make it family-friendly with fewer stops per day and parks/dining',
    },
    {
      id: 'shopping',
      label: { uz: 'Xarid va bozorga köproq', en: 'More shopping & bazaar', ru: 'Больше шопинга и базара' },
      prompt: 'Include Chorsu bazaar, Namangan Textile showroom, and Chust craft workshops',
    },
  ];

  const handleModifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modifyText.trim()) return;
    onGenerateAIPlan(modifyText.trim());
    setModifyText('');
  };

  const WeatherIcon = ({ icon }: { icon: 'sun' | 'cloud' | 'rain' | 'snow' }) => {
    switch (icon) {
      case 'sun':
        return <Sun className="w-5 h-5 text-amber-600" />;
      case 'cloud':
        return <Cloud className="w-5 h-5 text-neutral-500" />;
      case 'rain':
        return <CloudRain className="w-5 h-5 text-sky-700" />;
      case 'snow':
        return <Snowflake className="w-5 h-5 text-cyan-700" />;
    }
  };

  return (
    <section className="space-y-8 pb-16">
      {/* Header & Parameters Form */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold text-neutral-900 tracking-tight">
              {lang === 'uz'
                ? 'AI Sayohat Rejalashtiruvçi'
                : lang === 'ru'
                  ? 'AI Планировщик маршрута'
                  : 'AI Trip Planner'}
            </h1>
            <p className="text-sm text-neutral-600 mt-1">
              {lang === 'uz'
                ? 'Faqat katalogdagi tasdiqlangan joylar, iş vaqti va masofalar asosida kunlik jadval tuziladi.'
                : lang === 'ru'
                  ? 'Маршрут составляется строго по проверенному каталогу с учётом часов работы и расстояний.'
                  : 'Schedules are built strictly from verified catalog places, opening hours, and coordinates.'}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            disabled={isPlanningAI}
            onClick={() => onGenerateAIPlan()}
            className="h-11 px-5 btn-liquid-primary disabled:opacity-60 text-sm font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {isPlanningAI
                ? lang === 'uz'
                  ? 'Tuzilmoqda...'
                  : lang === 'ru'
                    ? 'Создаётся...'
                    : 'Planning...'
                : lang === 'uz'
                  ? 'Rejani qayta tuziş'
                  : lang === 'ru'
                    ? 'Перестроить план'
                    : 'Generate Plan'}
            </span>
          </motion.button>
        </div>

        {plan.aiNote && (
          <div className="glass-subtle rounded-xl p-4 border border-[#0F766E]/25 bg-[#0F766E]/5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'uz'
                  ? 'Visit AI — Nega aynan şu manzillar tanlandi? (Sabablar va tahlil):'
                  : lang === 'ru'
                    ? 'Visit AI — Почему выбраны именно эти места? (Обоснование):'
                    : 'Visit AI — Itinerary Rationale & Explanation:'}
              </span>
            </div>
            <p className="text-xs text-neutral-800 leading-relaxed italic">
              "{plan.aiNote}"
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-neutral-600">
              {UI_TEXT.home.originLabel[lang]}
            </label>
            <OriginInput
              value={plan.originCustomName}
              onChange={(val) => onUpdatePlanInputs({ originCustomName: val })}
              lang={lang}
              placeholder={UI_TEXT.home.originPlaceholder[lang]}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-neutral-600">
              {lang === 'uz' ? 'Sayohat turi' : lang === 'ru' ? 'Тип поездки' : 'Trip Style'}
            </label>
            <select
              value={plan.travelStyle || 'tarixiy'}
              onChange={(e) => onUpdatePlanInputs({ travelStyle: e.target.value as any })}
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

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-neutral-600">
              {UI_TEXT.home.dateLabel[lang]}
            </label>
            <input
              type="date"
              value={plan.startDate}
              onChange={(e) => onUpdatePlanInputs({ startDate: e.target.value })}
              className="w-full h-11 px-3 text-sm glass-input rounded-lg text-neutral-900 tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-neutral-600">
              {UI_TEXT.home.daysLabel[lang]}
            </label>
            <select
              value={plan.days}
              onChange={(e) => {
                const nextDays = Number(e.target.value);
                onUpdatePlanInputs({ days: nextDays });
                const maxIdx = nextDays === 0.5 ? 1 : nextDays;
                if (activeDayIndex >= maxIdx) onChangeDayIndex(0);
              }}
              className="w-full h-11 px-3 text-sm glass-input rounded-lg text-neutral-900 tabular-nums"
            >
              <option value={0.5}>
                {lang === 'uz' ? '0.5 kun (Yarim kun / 5 soat)' : lang === 'ru' ? '0.5 дня (5 часов)' : '0.5 day (5 hrs express)'}
              </option>
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <option key={d} value={d}>
                  {d} {lang === 'uz' ? 'kun' : lang === 'ru' ? 'дн.' : d === 1 ? 'day' : 'days'}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-neutral-600">
              {UI_TEXT.home.peopleLabel[lang]}
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={plan.people}
              onChange={(e) =>
                onUpdatePlanInputs({ people: Math.max(1, Math.min(20, Number(e.target.value) || 1)) })
              }
              className="w-full h-11 px-3 text-sm glass-input rounded-lg text-neutral-900 tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-neutral-600">
              {UI_TEXT.home.budgetLabel[lang]} ({CURRENCY_LABEL[lang]})
            </label>
            <input
              type="number"
              min={20}
              step={10}
              value={Math.max(10, Math.round(plan.budget / USD_RATE))}
              onChange={(e) =>
                onUpdatePlanInputs({
                  budget: Math.max(20, Number(e.target.value) || 40) * USD_RATE,
                })
              }
              className="w-full h-11 px-3 text-sm glass-input rounded-lg text-neutral-900 tabular-nums"
            />
          </div>
        </div>

        {/* Worker & Trip Logistics Row (Kelish, Qo'nish, Avtobus, Mehmonxona, Sur'at) */}
        <div className="pt-2 border-t border-neutral-200/50 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-600">
              {lang === 'uz' ? 'Keliş soati (1-kun)' : lang === 'ru' ? 'Время прибытия' : 'Arrival Time'}
            </label>
            <select
              value={plan.arrivalTime || '10:00'}
              onChange={(e) => onUpdatePlanInputs({ arrivalTime: e.target.value })}
              className="w-full h-10 px-3 text-xs glass-input rounded-lg text-neutral-900 tabular-nums"
            >
              {['07:00', '09:00', '10:00', '12:00', '14:00', '17:00'].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-600">
              {lang === 'uz' ? 'Qöniş nuqtasi (Transfer)' : lang === 'ru' ? 'Пункт прибытия' : 'Landing Hub'}
            </label>
            <select
              value={plan.landingHub || 'namangan_rail'}
              onChange={(e) => onUpdatePlanInputs({ landingHub: e.target.value as LandingHubId })}
              className="w-full h-10 px-3 text-xs glass-input rounded-lg text-neutral-900"
            >
              <option value="namangan_rail">
                {lang === 'uz' ? 'Namangan Vokzali ($2)' : lang === 'ru' ? 'Ж/д вокзал Наманган ($2)' : 'Namangan Rail ($2)'}
              </option>
              <option value="namangan_airport">
                {lang === 'uz' ? 'Namangan Aeroporti NMA ($3.6)' : lang === 'ru' ? 'Аэропорт Наманган NMA ($3.6)' : 'Namangan Airport NMA ($3.6)'}
              </option>
              <option value="tashkent_transfer">
                {lang === 'uz' ? 'Toşkent aeroporti orqali ($17.6)' : lang === 'ru' ? 'Через аэропорт Ташкента ($17.6)' : 'Via Tashkent Airport ($17.6)'}
              </option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-600">
              {lang === 'uz' ? 'Şahar içi transport (Avtobus)' : lang === 'ru' ? 'Транспорт в городе' : 'Local Transit'}
            </label>
            <select
              value={plan.localTransitMode || 'bus'}
              onChange={(e) => onUpdatePlanInputs({ localTransitMode: e.target.value as LocalTransitMode })}
              className="w-full h-10 px-3 text-xs glass-input rounded-lg text-neutral-900"
            >
              <option value="bus">
                {lang === 'uz' ? 'Şahar avtobusi (arzon)' : lang === 'ru' ? 'Городской автобус' : 'City Bus (budget)'}
              </option>
              <option value="taxi">
                {lang === 'uz' ? 'Yandex / Taksi (tezkor)' : lang === 'ru' ? 'Такси (быстро)' : 'Taxi (fast)'}
              </option>
              <option value="walk">
                {lang === 'uz' ? 'Piyoda ($0)' : lang === 'ru' ? 'Пешком ($0)' : 'Walking ($0)'}
              </option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-neutral-600">
              {lang === 'uz' ? 'Sayohat surʼati' : lang === 'ru' ? 'Темп поездки' : 'Trip Pace'}
            </label>
            <select
              value={plan.pace || 'balanced'}
              onChange={(e) => onUpdatePlanInputs({ pace: e.target.value as TripPace })}
              className="w-full h-10 px-3 text-xs glass-input rounded-lg text-neutral-900"
            >
              <option value="relaxed">
                {lang === 'uz' ? 'Osoyişta (kuniga 3 joy)' : lang === 'ru' ? 'Спокойный (3 места)' : 'Relaxed (3 stops/day)'}
              </option>
              <option value="balanced">
                {lang === 'uz' ? 'Örtaça (kuniga 4 joy)' : lang === 'ru' ? 'Сбалансированный (4)' : 'Balanced (4 stops/day)'}
              </option>
              <option value="active">
                {lang === 'uz' ? 'Faol (kuniga 5 joy)' : lang === 'ru' ? 'Активный (5 мест)' : 'Active (5 stops/day)'}
              </option>
            </select>
          </div>

          <div className="space-y-1.5 flex flex-col justify-end">
            <label className="inline-flex items-center gap-2 text-xs text-neutral-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(plan.excludeHotelCost)}
                onChange={(e) =>
                  onToggleHotelExclusion(e.target.checked ? 'company' : 'none')
                }
                className="rounded border-neutral-300 text-[#0F766E] focus:ring-[#0F766E]"
              />
              <span>
                {lang === 'uz'
                  ? 'Mehmonxona firma hisobidan'
                  : lang === 'ru'
                    ? 'Отель за счёт компании'
                    : 'Company-paid hotel'}
              </span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-neutral-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={plan.breakfastIncluded !== false}
                onChange={(e) => onUpdatePlanInputs({ breakfastIncluded: e.target.checked })}
                className="rounded border-neutral-300 text-[#0F766E] focus:ring-[#0F766E]"
              />
              <span>
                {lang === 'uz'
                  ? 'Nonuşta mehmonxonada'
                  : lang === 'ru'
                    ? 'Завтрак включён'
                    : 'Breakfast included'}
              </span>
            </label>
          </div>
        </div>

        {/* Interests Selector */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-neutral-600">
            {lang === 'uz' ? 'Qiziqişlar' : lang === 'ru' ? 'Интересы' : 'Interests'}
          </div>
          <div className="flex flex-wrap gap-2">
            {INTEREST_KEYS.map((key) => {
              const active = plan.interests.includes(key);
              return (
                <motion.button
                  key={key}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleInterest(key)}
                  className={`h-9 px-3.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active ? 'btn-liquid-primary' : 'glass-subtle text-neutral-700 hover:bg-white/90'
                  }`}
                >
                  {INTEREST_LABELS[key][lang]}
                </motion.button>
              );
            })}
          </div>
        </div>

        {(activeFestivals.length > 0 || hasKnifeInPlan) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {activeFestivals.map((fest) => (
              <div
                key={fest.title.en}
                className="rounded-xl bg-emerald-50/85 border border-emerald-200 px-3.5 py-2.5 text-emerald-950"
              >
                <span className="font-semibold">
                  {lang === 'uz' ? 'Mavsumiy festival: ' : lang === 'ru' ? 'Сезонный фестиваль: ' : 'Seasonal Festival: '}
                </span>
                <span>{fest.title[lang]}</span>
              </div>
            ))}
            {hasKnifeInPlan && (
              <div className="rounded-xl bg-amber-50/85 border border-amber-200 px-3.5 py-2.5 text-amber-950">
                <span className="font-semibold">
                  {lang === 'uz' ? 'Çust piçoği bagaj eslatmasi: ' : lang === 'ru' ? 'Памятка по пчакам Чуста: ' : 'Chust Knife Advisory: '}
                </span>
                <span>
                  {lang === 'uz'
                    ? 'Piçoqlarni faqat sertifikat bilan topşiriladigan yuk (bagaj) qa joylaştiring; qöl yukiga mumkin emas.'
                    : lang === 'ru'
                      ? 'Перевозите чустские ножи только в сдаваемом багаже с паспортом-сертификатом, не в ручной клади.'
                      : 'Pack Chust knives strictly in checked luggage with workshop certificate — not carry-on.'}
                </span>
              </div>
            )}
          </div>
        )}

        {plan.aiNote && (
          <div className="text-sm text-neutral-700 glass-subtle rounded-lg px-4 py-3">
            {plan.aiNote}
          </div>
        )}
        {plan.usedFallbackPlanner && (
          <div className="text-xs text-neutral-500">
            {lang === 'uz'
              ? 'Qoidaviy rejalashtiruvçi asosida tuzildi.'
              : lang === 'ru'
                ? 'Маршрут составлен по базовым правилам каталога.'
                : 'Generated using the deterministic catalog planner.'}
          </div>
        )}
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Sliding Liquid Glass Day Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 glass-well rounded-xl w-fit">
            {Array.from({ length: daysLoopCount }).map((_, idx) => {
              const active = activeDayIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onChangeDayIndex(idx)}
                  className={`relative h-9 px-4 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active ? 'text-neutral-900' : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="planner-day-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 bg-white/95 rounded-lg shadow-xs border border-white"
                    />
                  )}
                  <span className="relative z-10">
                    {plan.days === 0.5
                      ? lang === 'uz'
                        ? 'Yarim kun (5 soat)'
                        : lang === 'ru'
                          ? 'Полдня (5 ч.)'
                          : 'Half-day (5h)'
                      : lang === 'uz'
                        ? `${idx + 1}-kun`
                        : lang === 'ru'
                          ? `День ${idx + 1}`
                          : `Day ${idx + 1}`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Animated Daily Schedule Transition */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDayIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="glass-card rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-4 border-b border-neutral-200/50 pb-3">
                  <h2 className="text-base font-semibold text-neutral-900">
                    {activeDayIndex === 0
                      ? lang === 'uz'
                        ? `1-kun jadvali (${plan.arrivalTime || '10:00'} kelişdan bošlab)`
                        : lang === 'ru'
                          ? `Расписание 1-го дня (с ${plan.arrivalTime || '10:00'})`
                          : `Day 1 Schedule (from ${plan.arrivalTime || '10:00'} arrival)`
                      : lang === 'uz'
                        ? `${activeDayIndex + 1}-kun jadvali (09:00 dan)`
                        : lang === 'ru'
                          ? `Расписание ${activeDayIndex + 1}-го дня (с 09:00)`
                          : `Day ${activeDayIndex + 1} Schedule (from 09:00)`}
                  </h2>
                  <span className="text-xs font-mono-tabular text-neutral-500">
                    {currentDaySchedule.totalKm} km
                  </span>
                </div>

                {currentDaySchedule.stops.length === 0 ? (
                  <p className="text-sm text-neutral-500 py-4">
                    {lang === 'uz'
                      ? 'Bu kunga hali joy qöşilmagan.'
                      : lang === 'ru'
                        ? 'На этот день пока нет мест.'
                        : 'No stops added for this day yet.'}
                  </p>
                ) : (
                  <div className="divide-y divide-neutral-200/50">
                    {currentDaySchedule.stops.map((stop, idx) => (
                      <div
                        key={`${stop.place.id}-${idx}`}
                        className="py-3.5 flex items-start justify-between gap-4"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          {stop.place.image && (
                            <img
                              src={stop.place.image}
                              alt={stop.place.name[lang]}
                              referrerPolicy="no-referrer"
                              className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 border border-white/70"
                            />
                          )}
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 tabular-nums">
                              <span className="font-mono-tabular font-semibold text-neutral-900">
                                {formatMinutes(stop.startMin)}–{formatMinutes(stop.endMin)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{stop.place.area[lang]}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                +{stop.travelMin} min ({stop.distanceKm} km)
                              </span>
                            </div>

                            <div className="text-sm font-semibold text-neutral-900">
                              {idx + 1}. {stop.place.name[lang]}
                            </div>

                            <div className="text-xs text-neutral-600 tabular-nums flex flex-wrap items-center gap-2">
                              <span>
                                {UI_TEXT.common.hoursLabel[lang]}: {stop.place.hours[0]}:00–
                                {stop.place.hours[1]}:00
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{stop.place.duration} min</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-neutral-900">
                                {stop.effectivePrice === 0
                                  ? UI_TEXT.common.free[lang]
                                  : formatMoney(stop.effectivePrice, lang)}
                              </span>
                              {stop.isStayBonusFree && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-semibold text-[#0F766E]">
                                    {lang === 'uz'
                                      ? 'Qoliş bonusi (bepul)'
                                      : lang === 'ru'
                                        ? 'Бонус за ночёвку (бесплатно)'
                                        : 'Stay bonus (free)'}
                                  </span>
                                </>
                              )}
                            </div>

                            {stop.mayBeClosed && (
                              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 pt-0.5">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>
                                  {lang === 'uz'
                                    ? 'Bu vaqtda yopiq bölişi mumkin'
                                    : lang === 'ru'
                                      ? 'В это время может быть закрыто'
                                      : 'May be closed at this time'}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.9 }}
                          onClick={() => onRemovePlaceFromDay(activeDayIndex, idx)}
                          aria-label="Remove stop"
                          className="w-9 h-9 rounded-lg glass-subtle text-neutral-500 hover:text-red-700 hover:bg-red-50 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-neutral-200/50 flex flex-col sm:flex-row gap-2.5">
                  <select
                    value={addPlaceId}
                    onChange={(e) => setAddPlaceId(e.target.value)}
                    className="flex-1 h-10 px-3 text-sm glass-input rounded-lg text-neutral-900"
                  >
                    {PLACES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name[lang]} ({p.area[lang]})
                      </option>
                    ))}
                  </select>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onAddPlaceToDay(activeDayIndex, addPlaceId)}
                    className="h-10 px-4 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {lang === 'uz'
                        ? 'Joy qöşiş'
                        : lang === 'ru'
                          ? 'Добавить место'
                          : 'Add Stop'}
                    </span>
                  </motion.button>
                </div>
              </div>

              <DayRouteMap
                hotel={selectedHotel || HOTELS[0]}
                stops={currentDaySchedule.stops}
                lang={lang}
                dayNumber={activeDayIndex + 1}
              />
            </motion.div>
          </AnimatePresence>

          {/* Weather & Advisories */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <h3 className="text-base font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Ob-havo meʼyori va eslatmalar'
                  : lang === 'ru'
                    ? 'Климатические нормы и советы'
                    : 'Seasonal Climate & Advisories'}
              </h3>
              <span className="text-xs text-neutral-500">
                {lang === 'uz'
                  ? 'Namangan oylik iqlim normasi (jonli prognoz emas)'
                  : lang === 'ru'
                    ? 'Месячная норма климата (не живой прогноз)'
                    : 'Monthly climate normals (not a live forecast)'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {weatherDays.map((w) => (
                <div key={w.date} className="glass-subtle rounded-xl p-3 space-y-1.5">
                  <div className="text-xs font-medium text-neutral-600 tabular-nums">
                    {w.date.slice(5)} · {MONTH_NAMES[lang][w.monthIndex].slice(0, 3)}
                  </div>
                  <div className="flex items-center justify-between">
                    <WeatherIcon icon={w.icon} />
                    <span className="text-sm font-semibold text-neutral-900 tabular-nums">
                      {w.tempMax}° / {w.tempMin}°
                    </span>
                  </div>
                  <div className="text-xs text-neutral-500 tabular-nums">
                    {w.isSnow
                      ? lang === 'uz'
                        ? `Qor: ${w.precipChance}%`
                        : lang === 'ru'
                          ? `Снег: ${w.precipChance}%`
                          : `Snow: ${w.precipChance}%`
                      : lang === 'uz'
                        ? `Yomğir: ${w.precipChance}%`
                        : lang === 'ru'
                          ? `Дождь: ${w.precipChance}%`
                          : `Rain: ${w.precipChance}%`}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              {advisories.map((adv) => (
                <div
                  key={adv.id}
                  className={`text-xs rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 backdrop-blur-md ${
                    adv.tone === 'warning'
                      ? 'bg-amber-50/85 border-amber-200 text-amber-900'
                      : adv.tone === 'info'
                        ? 'bg-sky-50/85 border-sky-200 text-sky-900'
                        : 'bg-emerald-50/85 border-emerald-200 text-emerald-900'
                  }`}
                >
                  <span>{adv.text}</span>
                  {adv.hasRouteAction && (
                    <button
                      type="button"
                      onClick={() => onNavigate('yol')}
                      className="font-semibold underline cursor-pointer whitespace-nowrap"
                    >
                      {lang === 'uz'
                        ? 'Yöl variantlari'
                        : lang === 'ru'
                          ? 'Варианты пути'
                          : 'Route Options'}
                    </button>
                  )}
                </div>
              ))}
              <p className="text-xs text-neutral-500">
                {lang === 'uz'
                  ? 'İşlab çiqarişda: Özgidromet API ulanadi va safardan 3 kun oldin Visit AI aniq prognozni yuboradi.'
                  : lang === 'ru'
                    ? 'В продакшене: подключается API Узгидромета, и за 3 дня до поездки Visit AI присылает точный прогноз.'
                    : 'In production: Uzhydromet API connects and Visit AI sends a live 3-day pre-trip forecast.'}
              </p>
            </div>
          </div>
        </div>

        {/* Right 5 columns */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-neutral-200/50 pb-3">
              <h2 className="text-base font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Xarajatlar hisob-kitobi'
                  : lang === 'ru'
                    ? 'Расчёт расходов'
                    : 'Cost Breakdown'}
              </h2>
              <span className="text-xs text-neutral-500 tabular-nums">
                {plan.people} {lang === 'uz' ? 'kişi' : lang === 'ru' ? 'чел.' : 'ppl'} ·{' '}
                {breakdown.rooms} {lang === 'uz' ? 'xona' : lang === 'ru' ? 'комн.' : 'rm'}
              </span>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-neutral-600">
                  {lang === 'uz'
                    ? 'Yöl (boriş-keliş)'
                    : lang === 'ru'
                      ? 'Дорога (туда-обратно)'
                      : 'Round-trip travel'}
                  {plan.excludeTransportTicket && (
                    <span className="ml-1.5 text-[11px] font-semibold text-[#0F766E]">
                      ({lang === 'uz' ? 'ayirilgan' : lang === 'ru' ? 'вычтено' : 'deducted'})
                    </span>
                  )}
                </span>
                <span className="font-medium text-neutral-900 tabular-nums">
                  {plan.excludeTransportTicket ? (
                    <>
                      <span className="line-through text-neutral-400 mr-1.5 text-xs">
                        {formatMoney(breakdown.grossTransportCost, lang)}
                      </span>
                      <span className="text-[#0F766E]">{formatMoney(0, lang)}</span>
                    </>
                  ) : (
                    formatMoney(breakdown.transportCost, lang)
                  )}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-neutral-600">
                  {lang === 'uz'
                    ? 'Qöniş va transfer'
                    : lang === 'ru'
                      ? 'Прибытие и трансфер'
                      : 'Landing & transfer'}
                  {plan.excludeLandingTransfer && (
                    <span className="ml-1.5 text-[11px] font-semibold text-[#0F766E]">
                      ({lang === 'uz' ? 'ayirilgan' : lang === 'ru' ? 'вычтено' : 'deducted'})
                    </span>
                  )}
                </span>
                <span className="font-medium text-neutral-900 tabular-nums">
                  {plan.excludeLandingTransfer ? (
                    <>
                      <span className="line-through text-neutral-400 mr-1.5 text-xs">
                        {formatMoney(breakdown.grossLandingCost, lang)}
                      </span>
                      <span className="text-[#0F766E]">{formatMoney(0, lang)}</span>
                    </>
                  ) : (
                    formatMoney(breakdown.landingCost, lang)
                  )}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-neutral-600">
                  {lang === 'uz'
                    ? `Mehmonxona (${breakdown.nights} keça)`
                    : lang === 'ru'
                      ? `Отель (${breakdown.nights} ночей)`
                      : `Hotel (${breakdown.nights} nights)`}
                  {plan.excludeHotelCost && breakdown.grossHotelCost > 0 && (
                    <span className="ml-1.5 text-[11px] font-semibold text-[#0F766E]">
                      ({lang === 'uz' ? 'qoplangan' : lang === 'ru' ? 'оплачено фирмой' : 'covered'})
                    </span>
                  )}
                </span>
                <span className="font-medium text-neutral-900 tabular-nums">
                  {plan.excludeHotelCost && breakdown.grossHotelCost > 0 ? (
                    <>
                      <span className="line-through text-neutral-400 mr-1.5 text-xs">
                        {formatMoney(breakdown.grossHotelCost, lang)}
                      </span>
                      <span className="text-[#0F766E]">{formatMoney(0, lang)}</span>
                    </>
                  ) : (
                    formatMoney(breakdown.hotelCost, lang)
                  )}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-neutral-600">
                  {lang === 'uz' ? 'Ovqatlaniş' : lang === 'ru' ? 'Питание' : 'Dining'}
                </span>
                <span className="font-medium text-neutral-900 tabular-nums">
                  {formatMoney(breakdown.foodCost, lang)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-neutral-600">
                  {lang === 'uz'
                    ? 'Kiriş va tadbir biletlari'
                    : lang === 'ru'
                      ? 'Билеты и события'
                      : 'Tickets & events'}
                </span>
                <span className="font-medium text-neutral-900 tabular-nums">
                  {breakdown.excludedTicketsSavings > 0 && (
                    <span className="line-through text-neutral-400 mr-1.5 text-xs">
                      {formatMoney(breakdown.grossTicketsCost, lang)}
                    </span>
                  )}
                  {formatMoney(breakdown.ticketsCost, lang)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-neutral-600">
                  {lang === 'uz'
                    ? `Şahar içi (${plan.localTransitMode === 'bus' ? 'Avtobus' : plan.localTransitMode === 'walk' ? 'Piyoda' : 'Taksi'} · ${breakdown.totalKm} km)`
                    : lang === 'ru'
                      ? `По городу (${plan.localTransitMode === 'bus' ? 'Автобус' : plan.localTransitMode === 'walk' ? 'Пешком' : 'Такси'} · ${breakdown.totalKm} км)`
                      : `Local (${plan.localTransitMode === 'bus' ? 'Bus' : plan.localTransitMode === 'walk' ? 'Walk' : 'Taxi'} · ${breakdown.totalKm} km)`}
                </span>
                <span className="font-medium text-neutral-900 tabular-nums">
                  {formatMoney(breakdown.localTransportCost, lang)}
                </span>
              </div>
              {breakdown.tailorCost > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-neutral-600">
                    {lang === 'uz'
                      ? 'Atelye buyurtmasi'
                      : lang === 'ru'
                        ? 'Заказ в ателье'
                        : 'Atelier order'}
                  </span>
                  <span className="font-medium text-neutral-900 tabular-nums">
                    {formatMoney(breakdown.tailorCost, lang)}
                  </span>
                </div>
              )}
              {breakdown.offeringsCost > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-neutral-600">
                    {lang === 'uz'
                      ? 'Yaqin xizmat va estaliklar'
                      : lang === 'ru'
                        ? 'Сервисы и сувениры рядом'
                        : 'Nearby services & gifts'}
                  </span>
                  <span className="font-medium text-neutral-900 tabular-nums">
                    {formatMoney(breakdown.offeringsCost, lang)}
                  </span>
                </div>
              )}
              {breakdown.manualAdjustmentCost !== 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-neutral-600">
                    {plan.manualAdjustmentNote
                      ? plan.manualAdjustmentNote
                      : lang === 'uz'
                        ? 'Forj-major / narx özgarişi'
                        : lang === 'ru'
                          ? 'Корректировка цены'
                          : 'Manual price adjustment'}
                  </span>
                  <span className="font-medium text-neutral-900 tabular-nums">
                    {breakdown.manualAdjustmentCost > 0 ? '+' : ''}
                    {formatMoney(breakdown.manualAdjustmentCost, lang)}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-neutral-200/60 space-y-2">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm font-semibold text-neutral-900">
                  {lang === 'uz' ? 'Jami summa' : lang === 'ru' ? 'Итого' : 'Total'}
                </span>
                <div className="text-right">
                  {breakdown.totalTicketSavings > 0 && (
                    <div className="text-xs text-neutral-400 line-through font-mono-tabular">
                      {formatMoney(breakdown.grossTotalCost, lang)}
                    </div>
                  )}
                  <span className="font-mono-tabular text-xl font-bold text-neutral-900">
                    {formatMoney(breakdown.totalCost, lang)}
                  </span>
                </div>
              </div>

              {breakdown.totalTicketSavings > 0 && (
                <div className="text-xs font-medium px-3 py-1.5 rounded-lg bg-sky-50/90 border border-sky-200 text-sky-900 tabular-nums">
                  {lang === 'uz'
                    ? `Bilet ehtimollaridan ayirildi: −${formatMoney(breakdown.totalTicketSavings, lang)}`
                    : lang === 'ru'
                      ? `Вычтено по билетам: −${formatMoney(breakdown.totalTicketSavings, lang)}`
                      : `Excluded ticket costs: −${formatMoney(breakdown.totalTicketSavings, lang)}`}
                </div>
              )}

              <div
                className={`text-xs font-medium px-3 py-2 rounded-lg border tabular-nums ${
                  breakdown.budgetDiff >= 0
                    ? 'bg-emerald-50/85 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50/85 border-amber-200 text-amber-900'
                }`}
              >
                {breakdown.budgetDiff >= 0
                  ? lang === 'uz'
                    ? `Byudjet içida: ${formatMoney(breakdown.budgetDiff, lang)} zaxira`
                    : lang === 'ru'
                      ? `В рамках бюджета: запас ${formatMoney(breakdown.budgetDiff, lang)}`
                      : `Within budget: ${formatMoney(breakdown.budgetDiff, lang)} buffer`
                  : lang === 'uz'
                    ? `Byudjetdan ${formatMoney(Math.abs(breakdown.budgetDiff), lang)} ga oşdi`
                    : lang === 'ru'
                      ? `Превышение бюджета на ${formatMoney(Math.abs(breakdown.budgetDiff), lang)}`
                      : `Over budget by ${formatMoney(Math.abs(breakdown.budgetDiff), lang)}`}
              </div>
            </div>
          </div>

          {/* Fixed Expenses & Ticket Probability Deduction Card */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-neutral-200/50 pb-3">
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-[#0F766E]" />
                <h3 className="text-sm font-semibold text-neutral-900">
                  {lang === 'uz'
                    ? 'Aniq xarajatlar va bilet ehtimollari'
                    : lang === 'ru'
                      ? 'Фиксированные расходы и сценарии билетов'
                      : 'Fixed Costs & Ticket Scenarios'}
                </h3>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-neutral-600">
                {lang === 'uz'
                  ? 'Yöl bileti holati (ehtimollar tahlili):'
                  : lang === 'ru'
                    ? 'Статус билета на дорогу (анализ сценариев):'
                    : 'Travel ticket scenario (deduct from plan if covered):'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {waiverScenarios.map((sc) => {
                  const isActive = plan.transportWaiverReason === sc.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => onToggleTransportTicketExclusion(sc.id)}
                      title={sc.probNote[lang]}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                        isActive
                          ? sc.id === 'none'
                            ? 'bg-neutral-900 text-white'
                            : 'bg-blue-600 text-white shadow-xs'
                          : 'glass-subtle text-neutral-700 hover:bg-white/90'
                      }`}
                    >
                      {sc.label[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            {breakdown.fixedTicketItems.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-neutral-200/50">
                <div className="text-xs font-medium text-neutral-600">
                  {lang === 'uz'
                    ? 'Rejadagi aniq biletlar (istalganini ayiriş mumkin):'
                    : lang === 'ru'
                      ? 'Билеты в плане (можно исключить любой):'
                      : 'Scheduled tickets (click to exclude/restore):'}
                </div>
                <div className="divide-y divide-neutral-200/40">
                  {breakdown.fixedTicketItems.map((item) => (
                    <div
                      key={item.id}
                      className="py-2 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div
                          className={`font-medium truncate ${
                            item.excluded ? 'line-through text-neutral-400' : 'text-neutral-900'
                          }`}
                        >
                          {item.name[lang]}
                        </div>
                        <div className="font-mono-tabular text-neutral-500">
                          {formatMoney(item.amount, lang)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (item.kind === 'transport') {
                            onToggleTransportTicketExclusion(
                              item.excluded ? 'none' : 'company'
                            );
                          } else if (item.kind === 'landing') {
                            onToggleLandingExclusion();
                          } else if (item.kind === 'hotel') {
                            onToggleHotelExclusion(item.excluded ? 'none' : 'company');
                          } else if (item.placeId) {
                            onTogglePlaceTicketExclusion(item.placeId);
                          }
                        }}
                        className={`h-7 px-2.5 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer inline-flex items-center gap-1 ${
                          item.excluded
                            ? 'bg-blue-600 text-white'
                            : 'glass-subtle text-neutral-700 hover:bg-white/90'
                        }`}
                      >
                        {item.excluded && <Check className="w-3 h-3" />}
                        <span>
                          {item.excluded
                            ? lang === 'uz'
                              ? 'Ayirilgan'
                              : lang === 'ru'
                                ? 'Вычтено'
                                : 'Excluded'
                            : lang === 'uz'
                              ? 'Ayiriş'
                              : lang === 'ru'
                                ? 'Вычесть'
                                : 'Deduct'}
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Added Nearby Offerings Card */}
          {(plan.addedOfferings?.length || 0) > 0 && (
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-neutral-900">
                  {lang === 'uz'
                    ? 'Manzil yonidan qöşilgan xizmat va estaliklar'
                    : lang === 'ru'
                      ? 'Добавленные сервисы и сувениры рядом'
                      : 'Added Nearby Services & Souvenirs'}
                </h3>
                <span className="font-mono-tabular text-xs font-semibold text-[#0F766E]">
                  {formatMoney(breakdown.offeringsCost, lang)}
                </span>
              </div>
              <div className="divide-y divide-neutral-200/40">
                {plan.addedOfferings.map((off) => {
                  const rowTotal = off.perPerson ? off.price * plan.people : off.price;
                  return (
                    <div key={off.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-medium text-neutral-900 truncate">{off.name[lang]}</div>
                        <div className="font-mono-tabular text-neutral-500">
                          {formatMoney(rowTotal, lang)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveOffering(off.id)}
                        className="w-7 h-7 rounded-md glass-subtle text-neutral-500 hover:text-red-700 flex items-center justify-center cursor-pointer shrink-0"
                        aria-label="Remove offering"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Visit AI Recommendations: Active Cashback Partnerships & Nearby Perks */}
          <div className="glass-card rounded-2xl p-5 space-y-3 border border-[#0F766E]/20">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BadgePercent className="w-4 h-4 text-[#0F766E]" />
                <h3 className="text-sm font-semibold text-neutral-900">
                  {lang === 'uz'
                    ? 'AI tavsiyalari: Faol keşbek va yaqin takliflar'
                    : lang === 'ru'
                      ? 'Рекомендации AI: Активный кешбэк и бонусы'
                      : 'Visit AI Tips: Active Cashback & Nearby Deals'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('agent')}
                className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer whitespace-nowrap"
              >
                Visit AI →
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {approvedCashbackRules.map((rule) => {
                const fromBiz = PARTNER_BUSINESSES.find((b) => b.id === rule.fromBizId);
                const toBiz = PARTNER_BUSINESSES.find((b) => b.id === rule.toBizId);
                return (
                  <div
                    key={rule.id}
                    className="glass-subtle rounded-xl p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-neutral-900">
                        {fromBiz?.name || rule.fromBizId} → {toBiz?.name || rule.toBizId}
                      </span>
                      <span className="font-mono-tabular font-bold text-[#0F766E]">
                        +{rule.percent}%
                      </span>
                    </div>
                    <p className="text-neutral-600">{rule.note[lang]}</p>
                  </div>
                );
              })}

              <div className="bg-emerald-50/85 border border-emerald-200 rounded-xl p-3 text-emerald-950">
                {lang === 'uz'
                  ? 'Tavsiya: Xöja Amin maqbarasi yonida kastyum tiktiriş (12% keşbek) va estaliklar xaridini 1-kunga rejalaştiring; keçasiga qolsangiz Tungi Gul Şousi bepul böladi.'
                  : lang === 'ru'
                    ? 'Совет: запланируйте пошив костюма у Ходжа Амин (12% кешбэк) и сувениры на 1-й день; ночёвка делает Ночное шоу цветов бесплатным.'
                    : 'Tip: pair Khoja Amin with next-door suit tailoring (12% cashback) and souvenirs on Day 1; staying overnight unlocks the Night Flower Show free.'}
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            {selectedHotel ? (
              <>
                {selectedHotel.image && (
                  <div className="h-32 w-full overflow-hidden bg-neutral-200">
                    <img
                      src={selectedHotel.image}
                      alt={selectedHotel.name[lang]}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-neutral-500">
                        {lang === 'uz' ? 'Mehmonxona' : lang === 'ru' ? 'Отель' : 'Hotel'} · {selectedHotel.area[lang]} · ★{' '}
                        {selectedHotel.rating}
                      </div>
                      <h3 className="text-base font-semibold text-neutral-900 mt-0.5">
                        {selectedHotel.name[lang]}
                      </h3>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={onOpenHotelModal}
                      className="h-9 px-3 text-xs font-semibold text-[#0F766E] glass-subtle hover:bg-white/90 rounded-lg whitespace-nowrap cursor-pointer"
                    >
                      {UI_TEXT.common.replace[lang]}
                    </motion.button>
                  </div>
                  <div className="text-sm text-neutral-700 tabular-nums flex items-center justify-between">
                    <span className="font-semibold">
                      {formatMoney(selectedHotel.pricePerNight, lang)} {UI_TEXT.common.perNight[lang]}
                    </span>
                    <span className="text-xs text-neutral-500">
                      {hotelPctDiff >= 0 ? `+${hotelPctDiff}%` : `${hotelPctDiff}%`}{' '}
                      {lang === 'uz'
                        ? 'örtaça narxga nisbatan'
                        : lang === 'ru'
                          ? 'от средней цены'
                          : 'vs average'}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-neutral-500">
                    {lang === 'uz' ? 'Mehmonxona' : lang === 'ru' ? 'Отель' : 'Hotel'}
                  </div>
                  <h3 className="text-base font-semibold text-neutral-900 mt-0.5">
                    {lang === 'uz'
                      ? 'Hali tanlanmagan ($0)'
                      : lang === 'ru'
                        ? 'Ещё не выбран ($0)'
                        : 'Not selected yet ($0)'}
                  </h3>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={onOpenHotelModal}
                  className="h-9 px-3.5 text-xs font-semibold btn-liquid-primary rounded-lg whitespace-nowrap cursor-pointer"
                >
                  {UI_TEXT.common.select[lang]}
                </motion.button>
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/src/assets/images/slide_global_to_namangan_1796400856315.jpg"
                  alt={origin.names[lang]}
                  referrerPolicy="no-referrer"
                  className="w-16 h-12 rounded-xl object-cover shrink-0 border border-white/70"
                />
                <div className="min-w-0">
                  <div className="text-xs text-neutral-500 truncate">
                    {origin.names[lang]} → Namangan · {plan.startDate}
                  </div>
                  <h3 className="text-base font-semibold text-neutral-900 mt-0.5">
                    {selectedTransport
                      ? TRANSPORT_NAMES[selectedTransport.nameKey]?.[lang] || selectedTransport.nameKey
                      : lang === 'uz'
                        ? 'Transport tanlanmagan ($0)'
                        : lang === 'ru'
                          ? 'Транспорт не выбран ($0)'
                          : 'Transport not selected ($0)'}
                  </h3>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => onNavigate('yol')}
                className="h-9 px-3 text-xs font-semibold text-neutral-700 glass-subtle hover:bg-white/90 rounded-lg whitespace-nowrap cursor-pointer shrink-0"
              >
                {selectedTransport
                  ? lang === 'uz'
                    ? 'Yölni özgartiriş'
                    : lang === 'ru'
                      ? 'Изменить путь'
                      : 'Change Route'
                  : UI_TEXT.common.select[lang]}
              </motion.button>
            </div>
            {selectedTransport && (
              <div className="flex items-center justify-between text-sm tabular-nums">
                <span className="font-semibold text-neutral-900">
                  {formatMoney(selectedTransport.priceRoundTrip, lang)} {UI_TEXT.common.perPerson[lang]}
                  {origin.estimated && (
                    <span className="ml-2 text-xs font-normal text-amber-700">
                      ({UI_TEXT.common.estimatedPrice[lang]})
                    </span>
                  )}
                </span>
                {selectedTransport.ticketUrl.startsWith('http') ? (
                  <a
                    href={selectedTransport.ticketUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#0F766E] hover:underline inline-flex items-center gap-1"
                  >
                    <span>{selectedTransport.providerLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('yol')}
                    className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    {selectedTransport.providerLabel}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Rejani matn bilan özgartiriş'
                : lang === 'ru'
                  ? 'Изменить план текстом'
                  : 'Modify Plan by Prompt'}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {quickModifyButtons.map((btn) => (
                <motion.button
                  key={btn.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  disabled={isPlanningAI}
                  onClick={() => onGenerateAIPlan(btn.prompt)}
                  className="h-8 px-3 text-xs font-medium glass-subtle hover:bg-white/90 text-neutral-800 rounded-lg whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  {btn.label[lang]}
                </motion.button>
              ))}
            </div>
            <form onSubmit={handleModifySubmit} className="flex gap-2">
              <input
                type="text"
                value={modifyText}
                onChange={(e) => setModifyText(e.target.value)}
                placeholder={
                  lang === 'uz'
                    ? 'Masalan: arzonroq mehmonxona, 2-kun ziyorat...'
                    : lang === 'ru'
                      ? 'Например: отель дешевле, 2-й день паломничество...'
                      : 'e.g. cheaper hotel, Day 2 pilgrimage...'
                }
                className="flex-1 h-10 px-3 text-sm glass-input rounded-lg text-neutral-900"
              />
              <motion.button
                type="submit"
                whileTap={{ scale: 0.96 }}
                disabled={isPlanningAI || !modifyText.trim()}
                className="h-10 px-4 btn-liquid-primary disabled:opacity-50 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer"
              >
                {lang === 'uz' ? 'Qöllaş' : lang === 'ru' ? 'Применить' : 'Apply'}
              </motion.button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
