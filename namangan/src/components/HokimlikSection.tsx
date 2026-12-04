import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AIInsightsResponse,
  AppStats,
  CashbackPartnerRequest,
  FeedbackItem,
  Lang,
  Origin,
  PassStatus,
  PlaceImpression,
  PlanState,
} from '../types';
import {
  HOKIMLIK_MONTHLY_DATA,
  HOKIMLIK_ORIGIN_COUNTRIES,
  PARTNER_BUSINESSES,
  PLACES,
} from '../data/catalog';
import { CATEGORY_LABELS, MONTH_NAMES } from '../data/i18n';
import { BusinessPanel } from './BusinessPanel';

interface HokimlikSectionProps {
  lang: Lang;
  initialTab?: 'hokimlik' | 'biznes';
  hideTabs?: boolean;
  stats: AppStats;
  passStatus: PassStatus;
  feedbacks: FeedbackItem[];
  impressions?: PlaceImpression[];
  aiInsights?: AIInsightsResponse;
  isLoadingAIInsights?: boolean;
  pool: Record<string, { given: number; redeemed: number }>;
  plan?: PlanState;
  origin?: Origin;
  bizSalesCounts?: Record<string, number>;
  cashbackRequests?: CashbackPartnerRequest[];
  onRecordBizSale?: (bizId: string) => void;
  onSendCashbackRequest?: (payload: {
    fromBizId: string;
    toBizId: string;
    percent: number;
    minSpendUZS: number;
    locationScope: 'nearby' | 'other_address';
    noteText: string;
  }) => void;
  onRespondCashbackRequest?: (reqId: string, action: 'approved' | 'rejected') => void;
  onMarkIssueFixed: (bizId: string, category: string) => void;
  onRequestAIInsights?: (bizId?: string) => void;
}

export const HokimlikSection: React.FC<HokimlikSectionProps> = ({
  lang,
  initialTab = 'hokimlik',
  hideTabs = false,
  stats,
  passStatus,
  feedbacks,
  impressions = [],
  aiInsights,
  isLoadingAIInsights = false,
  pool,
  plan,
  origin,
  bizSalesCounts,
  cashbackRequests,
  onRecordBizSale,
  onSendCashbackRequest,
  onRespondCashbackRequest,
  onMarkIssueFixed,
  onRequestAIInsights,
}) => {
  const [activeTab, setActiveTab] = useState<'hokimlik' | 'biznes'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const topComplaints = useMemo(() => {
    const counts = new Map<string, { cat: string; total: number; fixed: number }>();
    for (const fb of feedbacks) {
      if (fb.sentiment === 'ijobiy' && fb.stars >= 4) continue;
      for (const c of fb.categories) {
        const cur = counts.get(c) || { cat: c, total: 0, fixed: 0 };
        cur.total += 1;
        if (fb.fixed) cur.fixed += 1;
        counts.set(c, cur);
      }
    }
    return Array.from(counts.values()).sort((a, b) => b.total - a.total);
  }, [feedbacks]);

  const maxGuests = Math.max(...HOKIMLIK_MONTHLY_DATA.map((m) => m.guestsK));
  const totalFixedIssues = feedbacks.filter((f) => f.fixed).length;

  const sectorValueRankings = useMemo(() => {
    const map = new Map<string, { cat: string; sum: number; count: number }>();
    for (const imp of impressions) {
      const place = PLACES.find((p) => p.id === imp.placeId);
      const cat = place?.category || 'tarix';
      const cur = map.get(cat) || { cat, sum: 0, count: 0 };
      cur.sum += imp.valueForMoney;
      cur.count += 1;
      map.set(cat, cur);
    }
    return Array.from(map.values())
      .map((item) => ({
        cat: item.cat,
        avg: Number((item.sum / item.count).toFixed(1)),
        count: item.count,
      }))
      .sort((a, b) => b.avg - a.avg);
  }, [impressions]);

  const passStatusText =
    passStatus === 'open'
      ? lang === 'uz'
        ? 'Oçiq (qatnov normal)'
        : lang === 'ru'
          ? 'Открыт (движение штатное)'
          : 'Open (normal flow)'
      : passStatus === 'snow_warning'
        ? lang === 'uz'
          ? 'Qor ogohlantirişi (poyezd tavsiya etiladi)'
          : lang === 'ru'
            ? 'Предупреждение о снеге'
            : 'Snow warning (rail recommended)'
        : lang === 'uz'
          ? 'Yopiq (avtoqatnov töxtatilgan)'
          : lang === 'ru'
            ? 'Закрыт (автодвижение остановлено)'
            : 'Closed (road traffic suspended)';

  return (
    <section className="space-y-8 pb-16">
      {!hideTabs && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/60 pb-4">
          <div className="flex items-center gap-1.5 p-1 glass-well rounded-xl w-fit">
            {(
              [
                {
                  id: 'hokimlik',
                  uz: 'Hokimlik analitikasi',
                  ru: 'Аналитика хокимията',
                  en: 'Municipality Analytics',
                },
                {
                  id: 'biznes',
                  uz: 'Biznes paneli',
                  ru: 'Панель бизнеса',
                  en: 'Business Panel',
                },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative h-9 px-4 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active ? 'text-neutral-900' : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hokimlik-tab-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 bg-white/95 rounded-lg shadow-xs border border-white"
                    />
                  )}
                  <span className="relative z-10">{tab[lang]}</span>
                </button>
              );
            })}
          </div>

          <span className="text-xs text-neutral-500">
            {lang === 'uz'
              ? 'Grafik va KPI körsatkiçlari namuna (prototip) maʼlumotlaridir'
              : lang === 'ru'
                ? 'График и KPI — демонстрационные данные прототипа'
                : 'Chart and baseline KPIs represent sample prototype data'}
          </span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {activeTab === 'biznes' ? (
          <motion.div
            key="tab-biznes"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <BusinessPanel
              lang={lang}
              feedbacks={feedbacks}
              impressions={impressions}
              aiInsights={aiInsights}
              isLoadingAIInsights={isLoadingAIInsights}
              pool={pool}
              plan={plan}
              origin={origin}
              bizSalesCounts={bizSalesCounts}
              cashbackRequests={cashbackRequests}
              onRecordBizSale={onRecordBizSale}
              onSendCashbackRequest={onSendCashbackRequest}
              onRespondCashbackRequest={onRespondCashbackRequest}
              onMarkIssueFixed={onMarkIssueFixed}
              onRequestAIInsights={onRequestAIInsights}
            />
          </motion.div>
        ) : (
          <motion.div
            key="tab-hokimlik"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center gap-5">
              <img
                src="/src/assets/images/slide_flowers_festival_1796400853783.jpg"
                alt="Namangan Gullar Festivali"
                referrerPolicy="no-referrer"
                className="w-full sm:w-44 h-28 rounded-xl object-cover shrink-0 border border-white/70"
              />
              <div className="space-y-2">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
                  {lang === 'uz'
                    ? 'Namangan turizm boşqarmasi va Hokimlik paneli'
                    : lang === 'ru'
                      ? 'Панель хокимията и управления туризма Намангана'
                      : 'Namangan Municipality Tourism Analytics'}
                </h1>
                <p className="text-sm text-neutral-700 leading-relaxed">
                  {lang === 'uz'
                    ? '2025-yilgi Xalqaro Gullar Festivali — 6,4 mln mahalliy va 800 ming xorijiy mehmonni jalb qildi, biroq köpçilik şu kuni qaytib ketadi (Manba: Namangan viloyati turizm boşqarmasi hisoboti, 2025).'
                    : lang === 'ru'
                      ? 'Фестиваль цветов 2025 года привлёк 6,4 млн местных и 800 тыс. иностранных гостей, однако большинство уезжает в тот же день (Источник: Управление туризма Наманганской области, 2025).'
                      : 'The 2025 Flower Festival drew 6.4M domestic and 800K international visitors, yet most depart the same day (Source: Namangan Regional Tourism Department, 2025).'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label:
                    lang === 'uz'
                      ? 'Örtaça qoliş muddati'
                      : lang === 'ru'
                        ? 'Средняя длительность'
                        : 'Avg Stay Duration',
                  current: lang === 'uz' ? '1.2 kun' : lang === 'ru' ? '1.2 дня' : '1.2 days',
                  target:
                    lang === 'uz'
                      ? 'Pilot maqsadi: 2.3 kun'
                      : lang === 'ru'
                        ? 'Цель пилота: 2.3 дня'
                        : 'Pilot target: 2.3 days',
                },
                {
                  label:
                    lang === 'uz'
                      ? 'Tunab qolganlar uluşi'
                      : lang === 'ru'
                        ? 'Доля с ночёвкой'
                        : 'Overnight Share',
                  current: '21%',
                  target:
                    lang === 'uz'
                      ? 'Pilot maqsadi: 42%'
                      : lang === 'ru'
                        ? 'Цель пилота: 42%'
                        : 'Pilot target: 42%',
                },
                {
                  label:
                    lang === 'uz'
                      ? '12 oyda qayta kelganlar'
                      : lang === 'ru'
                        ? 'Повторные визиты (12 мес.)'
                        : '12-Month Return Rate',
                  current: '14%',
                  target:
                    lang === 'uz'
                      ? 'Pilot maqsadi: 28%'
                      : lang === 'ru'
                        ? 'Цель пилота: 28%'
                        : 'Pilot target: 28%',
                },
                {
                  label:
                    lang === 'uz'
                      ? 'Platforma aylanmasi ($ USD)'
                      : lang === 'ru'
                        ? 'Оборот платформы ($ USD)'
                        : 'Platform GMV ($ USD)',
                  current: '$112K USD',
                  target:
                    lang === 'uz'
                      ? 'Pilot maqsadi: $360K USD'
                      : lang === 'ru'
                        ? 'Цель пилота: $360K USD'
                        : 'Pilot target: $360K USD',
                },
              ].map((kpi) => (
                <div key={kpi.label} className="glass-card rounded-2xl p-5 space-y-1">
                  <div className="text-xs text-neutral-500">{kpi.label}</div>
                  <div className="font-mono-tabular text-2xl font-bold text-neutral-900">
                    {kpi.current}
                  </div>
                  <div className="text-xs font-medium text-[#0F766E] tabular-nums">{kpi.target}</div>
                </div>
              ))}
            </div>

            <div className="glass-card rounded-2xl p-5">
              <div className="text-xs font-semibold text-neutral-500 mb-3">
                {lang === 'uz'
                  ? 'Jonli harakatlar hisoblagichi (real vaqtda yangilanadi)'
                  : lang === 'ru'
                    ? 'Счётчики активности в реальном времени'
                    : 'Live Platform Activity Counters'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200/50">
                <div className="pt-2 sm:pt-0 sm:pr-4">
                  <div className="text-xs text-neutral-500">
                    {lang === 'uz' ? 'Tuzilgan rejalar' : lang === 'ru' ? 'Планов создано' : 'Plans Built'}
                  </div>
                  <div className="font-mono-tabular text-xl font-bold text-neutral-900 mt-0.5">
                    {stats.plans}
                  </div>
                </div>
                <div className="pt-2 sm:pt-0 sm:px-4">
                  <div className="text-xs text-neutral-500">
                    {lang === 'uz' ? 'Shuttle joylari' : lang === 'ru' ? 'Мест в шаттле' : 'Shuttle Seats'}
                  </div>
                  <div className="font-mono-tabular text-xl font-bold text-neutral-900 mt-0.5">
                    {stats.shuttleSeats}
                  </div>
                </div>
                <div className="pt-2 sm:pt-0 sm:px-4">
                  <div className="text-xs text-neutral-500">
                    {lang === 'uz'
                      ? 'Atelye buyurtmalari'
                      : lang === 'ru'
                        ? 'Заказов в ателье'
                        : 'Tailor Orders'}
                  </div>
                  <div className="font-mono-tabular text-xl font-bold text-neutral-900 mt-0.5">
                    {stats.tailorOrders}
                  </div>
                </div>
                <div className="pt-2 sm:pt-0 sm:px-4">
                  <div className="text-xs text-neutral-500">
                    {lang === 'uz'
                      ? 'Kechki tadbirlar'
                      : lang === 'ru'
                        ? 'Вечерних событий'
                        : 'Evening Events'}
                  </div>
                  <div className="font-mono-tabular text-xl font-bold text-neutral-900 mt-0.5">
                    {stats.eveningEvents}
                  </div>
                </div>
                <div className="pt-2 sm:pt-0 sm:pl-4">
                  <div className="text-xs text-neutral-500">
                    {lang === 'uz' ? 'Yangi fikrlar' : lang === 'ru' ? 'Новых отзывов' : 'New Reviews'}
                  </div>
                  <div className="font-mono-tabular text-xl font-bold text-neutral-900 mt-0.5">
                    {stats.feedbacks}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 glass-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-neutral-900">
                    {lang === 'uz'
                      ? 'Oylar böyiça mehmonlar (ming) va tunab qoliş %'
                      : lang === 'ru'
                        ? 'Посетители по месяцам (тыс.) и % ночёвок'
                        : 'Monthly Visitors (K) & Overnight Stay %'}
                  </h2>
                  <div className="flex items-center gap-4 text-xs text-neutral-500">
                    <span>
                      ■{' '}
                      {lang === 'uz'
                        ? 'Festival oylari (May–Iyul)'
                        : lang === 'ru'
                          ? 'Фестиваль (Май–Июль)'
                          : 'Festival Months (May–Jul)'}
                    </span>
                    <span>
                      ●{' '}
                      {lang === 'uz'
                        ? 'Tunab qoliş %'
                        : lang === 'ru'
                          ? 'Ночёвки %'
                          : 'Overnight %'}
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-x-auto">
                  <svg viewBox="0 0 680 250" className="w-full min-w-[540px] h-60">
                    <g stroke="#E2E8F0" strokeWidth="1">
                      <line x1="35" y1="30" x2="660" y2="30" />
                      <line x1="35" y1="85" x2="660" y2="85" />
                      <line x1="35" y1="140" x2="660" y2="140" />
                      <line x1="35" y1="195" x2="660" y2="195" />
                    </g>

                    {HOKIMLIK_MONTHLY_DATA.map((m, idx) => {
                      const barW = 30;
                      const x = 48 + idx * 51;
                      const barH = Math.max(8, (m.guestsK / maxGuests) * 155);
                      const y = 195 - barH;
                      const monthShort = MONTH_NAMES[lang][m.monthIdx].slice(0, 3);
                      return (
                        <g key={m.monthIdx}>
                          <rect
                            x={x}
                            y={y}
                            width={barW}
                            height={barH}
                            rx="5"
                            fill={m.festival ? '#0F766E' : '#94A3B8'}
                            fillOpacity={m.festival ? 0.92 : 0.55}
                          />
                          <text
                            x={x + barW / 2}
                            y={y - 5}
                            textAnchor="middle"
                            className="fill-neutral-600 text-[9px] font-mono"
                          >
                            {m.guestsK}k
                          </text>
                          <text
                            x={x + barW / 2}
                            y="214"
                            textAnchor="middle"
                            className="fill-neutral-600 text-[10px]"
                          >
                            {monthShort}
                          </text>
                          <text
                            x={x + barW / 2}
                            y="230"
                            textAnchor="middle"
                            className="fill-[#0F766E] text-[10px] font-semibold font-mono"
                          >
                            {m.stayPct}%
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <div className="lg:col-span-4 glass-card rounded-2xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-neutral-900">
                  {lang === 'uz'
                    ? 'Mehmonlar qayerdan (%)'
                    : lang === 'ru'
                      ? 'Откуда приезжают гости (%)'
                      : 'Visitor Origins (%)'}
                </h2>
                <div className="space-y-3">
                  {HOKIMLIK_ORIGIN_COUNTRIES.map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-700">{item.label}</span>
                        <span className="font-mono-tabular font-semibold text-neutral-900">
                          {item.pct}%
                        </span>
                      </div>
                      <div className="h-2 bg-neutral-900/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0F766E] rounded-full"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-neutral-900">
                  {lang === 'uz'
                    ? 'Eng köp şikoyatlar (Visit AI fikrlaridan)'
                    : lang === 'ru'
                      ? 'Частые жалобы (по отзывам Visit AI)'
                      : 'Top Complaints (from Visit AI Reviews)'}
                </h2>
                {topComplaints.length === 0 ? (
                  <p className="text-sm text-neutral-500">
                    {lang === 'uz'
                      ? 'Hozirça şikoyatlar yöq.'
                      : lang === 'ru'
                        ? 'Пока жалоб нет.'
                        : 'No complaints yet.'}
                  </p>
                ) : (
                  <div className="divide-y divide-neutral-200/40">
                    {topComplaints.map((c) => (
                      <div key={c.cat} className="py-2.5 flex items-center justify-between text-sm">
                        <span className="font-medium text-neutral-900">{c.cat}</span>
                        <span className="font-mono-tabular text-xs text-neutral-600">
                          {c.total} ({c.fixed}{' '}
                          {lang === 'uz' ? 'tuzatildi' : lang === 'ru' ? 'исправлено' : 'fixed'})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-3">
                <h2 className="text-base font-semibold text-neutral-900">
                  {lang === 'uz'
                    ? 'Signal va tavsiyalar'
                    : lang === 'ru'
                      ? 'Сигналы и рекомендации'
                      : 'Actionable Signals & Recommendations'}
                </h2>
                <ul className="space-y-2.5 text-sm text-neutral-700">
                  <li className="glass-subtle rounded-xl p-3">
                    <strong className="text-neutral-900">
                      {lang === 'uz'
                        ? 'Past tunab qoliş oylari (Noyabr–Fevral, 15–18%): '
                        : lang === 'ru'
                          ? 'Низкие ночёвки (Ноябрь–Февраль, 15–18%): '
                          : 'Low overnight months (Nov–Feb, 15–18%): '}
                    </strong>
                    {lang === 'uz'
                      ? 'Çortoq termal sanatoriylari va qişki gastronomik turlar uçun vauçer aksiyalarini kuçaytiriş tavsiya etiladi.'
                      : lang === 'ru'
                        ? 'Рекомендуется усилить зимние пакеты в санаториях Чартака и гастрономические туры.'
                        : 'Boost Chortoq thermal wellness packages and winter culinary packages.'}
                  </li>
                  <li className="glass-subtle rounded-xl p-3">
                    <strong className="text-neutral-900">
                      {lang === 'uz'
                        ? 'Festival mavsumi siğimi (May–Iyul): '
                        : lang === 'ru'
                          ? 'Загрузка в сезон фестиваля (Май–Июль): '
                          : 'Festival peak capacity (May–Jul): '}
                    </strong>
                    {lang === 'uz'
                      ? `1.3–2.4 mln oylik oqimda mehmonxona siğimi yetişmovçiligini yumşatiş uçun Çortoq va Çustdagi hamkor uylarni (${PARTNER_BUSINESSES.length} ta hamkor) ulaş zarur.`
                      : lang === 'ru'
                        ? `При потоке 1.3–2.4 млн гостей/мес необходимо подключать гостевые дома в Чартаке и Чусте.`
                        : 'Expand homestay & eco-resort inventory in Chortoq and Chust to absorb 1.3–2.4M monthly visits.'}
                  </li>
                  <li className="glass-subtle rounded-xl p-3">
                    <strong className="text-neutral-900">
                      {lang === 'uz'
                        ? 'Qamçiq dovoni holati (jonli): '
                        : lang === 'ru'
                          ? 'Статус перевала Камчик (живой): '
                          : 'Live Kamchik Pass status: '}
                    </strong>
                    <span>{passStatusText}</span>
                  </li>
                  <li className="glass-subtle rounded-xl p-3">
                    <strong className="text-neutral-900">
                      {lang === 'uz'
                        ? 'Sifat nazorati va bizneslarga xabar: '
                        : lang === 'ru'
                          ? 'Контроль качества и уведомления: '
                          : 'Service quality & business alerts: '}
                    </strong>
                    {lang === 'uz'
                      ? `Eng köp uçrayotgan şikoyat — "${topComplaints[0]?.cat || 'Yöq'}". Hozirgaça ${totalFixedIssues} ta holat bizneslar tomonidan tuzatildi deb belgilandi.`
                      : lang === 'ru'
                        ? `Главная категория жалоб — «${topComplaints[0]?.cat || 'Нет'}». Исправлено бизнесом: ${totalFixedIssues}.`
                        : `Top complaint category: "${topComplaints[0]?.cat || 'None'}". ${totalFixedIssues} resolved by partner businesses.`}
                  </li>
                </ul>
              </div>
            </div>

            {/* Regional AI Value-for-Money & Impression Intelligence */}
            <div className="glass-card rounded-2xl p-6 space-y-4 border border-[#0F766E]/20">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200/50 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#0F766E]" />
                  <div>
                    <h2 className="text-base font-semibold text-neutral-900">
                      {lang === 'uz'
                        ? 'AI Hududiy Taʼsurot va Qiymat Monitoringi'
                        : lang === 'ru'
                          ? 'AI-мониторинг впечатлений и ценности'
                          : 'AI Regional Impression & Value Intelligence'}
                    </h2>
                    <p className="text-xs text-neutral-500">
                      {lang === 'uz'
                        ? `${impressions.length} ta sayyoh taʼsuroti asosida sohalar kesimida «xarajatga arziş» reytingi`
                        : lang === 'ru'
                          ? `Рейтинг «цена/качество» по секторам на основе ${impressions.length} впечатлений`
                          : `Sector value-for-money performance from ${impressions.length} verified impressions`}
                    </p>
                  </div>
                </div>
                {onRequestAIInsights && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    disabled={isLoadingAIInsights}
                    onClick={() => onRequestAIInsights()}
                    className="h-9 px-3.5 btn-liquid-primary disabled:opacity-55 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {isLoadingAIInsights
                        ? lang === 'uz'
                          ? 'Tahlil qilinmoqda...'
                          : lang === 'ru'
                            ? 'Анализ...'
                            : 'Analyzing...'
                        : lang === 'uz'
                          ? 'AI monitoring tahlili'
                          : lang === 'ru'
                            ? 'Обновить AI-мониторинг'
                            : 'Run AI Monitoring'}
                    </span>
                  </motion.button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="text-xs font-semibold text-neutral-700">
                    {lang === 'uz'
                      ? 'Sohalar böyiça xarajatga arziş reytingi (1–5)'
                      : lang === 'ru'
                        ? 'Рейтинг цена/качество по отраслям (1–5)'
                        : 'Value Score by Sector (1–5)'}
                  </div>
                  {sectorValueRankings.map((row) => (
                    <div key={row.cat} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-neutral-800">
                          {CATEGORY_LABELS[row.cat as keyof typeof CATEGORY_LABELS]?.[lang] || row.cat}
                        </span>
                        <span className="font-mono-tabular font-semibold text-[#0F766E]">
                          {row.avg}/5 ({row.count})
                        </span>
                      </div>
                      <div className="h-2 bg-neutral-900/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0F766E] rounded-full"
                          style={{ width: `${(row.avg / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-7 glass-subtle rounded-xl p-4 space-y-3 text-xs">
                  <div className="font-semibold text-neutral-900 text-sm">
                    {aiInsights?.headline ||
                      (lang === 'uz'
                        ? 'Gulçilik issiqxonalari, Çust temirçiligi va çarm poyabzal klasteri minimal xarajatda eng yuqori taʼsurot bermoqda.'
                        : lang === 'ru'
                          ? 'Теплицы роз, кузницы Чуста и обувной кластер дают максимальный эффект при минимальных расходах.'
                          : 'Rose greenhouses, Chust forge demos, and leather showrooms deliver highest impressions per dollar spent.')}
                  </div>
                  <p className="text-neutral-700 leading-relaxed">
                    {aiInsights?.flowAnalysis ||
                      (lang === 'uz'
                        ? 'Mijozlar oqimi tahlili: $0–$3 kirish narxiga ega madaniy-hunarmandçilik nuqtalarida qoniqiş 4.8–5.0, biroq tuşlik paytida Çoyxona xizmati tezligi va inglizça menyularni kuçaytiriş talab etiladi.'
                        : lang === 'ru'
                          ? 'Анализ потока: в объектах с входом $0–$3 удовлетворённость 4.8–5.0, но в обед требуется ускорение сервиса и меню на английском.'
                          : 'Flow analysis: $0–$3 entry craft & flower stops score 4.8–5.0 on value, while lunch-hour dining speed & English signage remain key gaps.')}
                  </p>
                  {aiInsights && aiInsights.recommendations.length > 0 && (
                    <ul className="space-y-1 text-neutral-700 list-disc pl-4">
                      {aiInsights.recommendations.map((rec) => (
                        <li key={rec}>{rec}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
