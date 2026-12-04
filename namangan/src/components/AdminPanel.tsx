import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MessageSquareQuote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TriangleAlert,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  AIInsightsResponse,
  AppStats,
  FeedbackItem,
  FeedbackSentiment,
  Lang,
  PassStatus,
  PlaceImpression,
  PoolMap,
  ShuttleDeparture,
} from '../types';
import { HOTELS, PARTNER_BUSINESSES, PLACES } from '../data/catalog';
import { formatMoney } from '../data/i18n';

interface AdminPanelProps {
  lang: Lang;
  passStatus: PassStatus;
  shuttles: ShuttleDeparture[];
  feedbacks: FeedbackItem[];
  impressions?: PlaceImpression[];
  aiInsights?: AIInsightsResponse;
  isLoadingAIInsights?: boolean;
  pool: PoolMap;
  stats: AppStats;
  onChangePassStatus: (status: PassStatus) => void;
  onMarkIssueFixed: (bizId: string, category: string) => void;
  onRequestAIInsights?: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  lang,
  passStatus,
  shuttles,
  feedbacks,
  impressions = [],
  aiInsights,
  isLoadingAIInsights = false,
  pool,
  stats,
  onChangePassStatus,
  onMarkIssueFixed,
  onRequestAIInsights,
}) => {
  const [sentimentFilter, setSentimentFilter] = useState<'all' | FeedbackSentiment>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [verifiedBizIds, setVerifiedBizIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const b of PARTNER_BUSINESSES) {
      initial[b.id] = true;
    }
    return initial;
  });

  const poolSummary = useMemo(() => {
    let totalGiven = 0;
    let totalRedeemed = 0;
    for (const entry of Object.values(pool)) {
      totalGiven += entry.given;
      totalRedeemed += entry.redeemed;
    }
    return { totalGiven, totalRedeemed };
  }, [pool]);

  const shuttleOccupancy = useMemo(() => {
    const total = shuttles.reduce((s, item) => s + item.seatsTotal, 0);
    const left = shuttles.reduce((s, item) => s + item.seatsLeft, 0);
    return { total, booked: total - left, left };
  }, [shuttles]);

  const filteredFeedbacks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...feedbacks]
      .reverse()
      .filter((fb) => {
        if (sentimentFilter !== 'all' && fb.sentiment !== sentimentFilter) return false;
        if (!q) return true;
        const bizName = PARTNER_BUSINESSES.find((b) => b.id === fb.bizId)?.name.toLowerCase() || '';
        return (
          fb.textUz.toLowerCase().includes(q) ||
          bizName.includes(q) ||
          fb.categories.some((c) => c.toLowerCase().includes(q))
        );
      });
  }, [feedbacks, sentimentFilter, searchQuery]);

  const [impSentimentFilter, setImpSentimentFilter] = useState<'all' | FeedbackSentiment>('all');

  const aggregatedImpressionStats = useMemo(() => {
    const count = impressions.length;
    const avgVal =
      count > 0
        ? (impressions.reduce((s, i) => s + i.valueForMoney, 0) / count).toFixed(1)
        : '—';
    const highValueCount = impressions.filter((i) => i.aiValueVerdict === 'high_value').length;
    const strengths = Array.from(new Set(impressions.flatMap((i) => i.aiStrengths))).slice(0, 4);
    const weaknesses = Array.from(new Set(impressions.flatMap((i) => i.aiWeaknesses))).slice(0, 4);
    return { count, avgVal, highValueCount, strengths, weaknesses };
  }, [impressions]);

  const filteredImpressions = useMemo(
    () =>
      impressions.filter(
        (imp) => impSentimentFilter === 'all' || imp.aiSentiment === impSentimentFilter
      ),
    [impressions, impSentimentFilter]
  );

  const togglePartnerActive = (bizId: string) => {
    setVerifiedBizIds((prev) => ({
      ...prev,
      [bizId]: !prev[bizId],
    }));
  };

  return (
    <div className="space-y-8">
      {/* Header & Kamchik Pass Direct Admin Control */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {lang === 'uz'
                ? 'Platforma maʼmuriyati'
                : lang === 'ru'
                  ? 'Администрирование платформы'
                  : 'Platform Administration'}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
            {lang === 'uz' ? 'Admin paneli' : lang === 'ru' ? 'Админ-панель' : 'Admin Panel'}
          </h2>
          <p className="text-sm text-neutral-600">
            {lang === 'uz'
              ? 'Qamçiq dovoni holatini boşqariş, hamkor bizneslar reestri, keşbek aylanmasi va fikrlar moderatsiyasi.'
              : lang === 'ru'
                ? 'Управление статусом перевала Камчик, реестр партнёров, оборот кешбэка и модерация отзывов.'
                : 'Manage Kamchik Pass operational status, partner registry, cashback pool volume, and review moderation.'}
          </p>
        </div>

        {/* Live Pass Status Switcher */}
        <div className="glass-card rounded-xl p-3 space-y-2 shrink-0">
          <div className="text-xs font-semibold text-neutral-600">
            {lang === 'uz'
              ? 'Qamçiq dovoni holatini boşqariş'
              : lang === 'ru'
                ? 'Управление перевалом Камчик'
                : 'Kamchik Pass Override'}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  id: 'open' as PassStatus,
                  uz: 'Oçiq',
                  ru: 'Открыт',
                  en: 'Open',
                },
                {
                  id: 'snow_warning' as PassStatus,
                  uz: 'Qor ogohlantirişi',
                  ru: 'Снег / риск',
                  en: 'Snow Warning',
                },
                {
                  id: 'closed' as PassStatus,
                  uz: 'Yopiq',
                  ru: 'Закрыт',
                  en: 'Closed',
                },
              ]
            ).map((st) => {
              const active = passStatus === st.id;
              return (
                <motion.button
                  key={st.id}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onChangePassStatus(st.id)}
                  className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? st.id === 'open'
                        ? 'bg-[#0F766E] text-white'
                        : st.id === 'snow_warning'
                          ? 'bg-amber-600 text-white'
                          : 'bg-red-700 text-white'
                      : 'glass-subtle text-neutral-700 hover:bg-white/90'
                  }`}
                >
                  {st[lang]}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Platform Registry Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 space-y-1">
          <div className="text-xs text-neutral-500">
            {lang === 'uz'
              ? 'Katalog obyektlari'
              : lang === 'ru'
                ? 'Объекты каталога'
                : 'Catalog Entities'}
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-neutral-900">
            {PLACES.length + HOTELS.length}
          </div>
          <div className="text-xs text-neutral-600 tabular-nums">
            {PLACES.length} {lang === 'uz' ? 'joy' : lang === 'ru' ? 'мест' : 'places'} ·{' '}
            {HOTELS.length} {lang === 'uz' ? 'mehmonxona' : lang === 'ru' ? 'отелей' : 'hotels'}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-1">
          <div className="text-xs text-neutral-500">
            {lang === 'uz'
              ? 'Shuttle bandligi'
              : lang === 'ru'
                ? 'Загрузка шаттлов'
                : 'Shuttle Occupancy'}
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-[#0F766E]">
            {shuttleOccupancy.booked} / {shuttleOccupancy.total}
          </div>
          <div className="text-xs text-neutral-600 tabular-nums">
            {shuttleOccupancy.left}{' '}
            {lang === 'uz' ? 'böş örin' : lang === 'ru' ? 'свободных мест' : 'seats left'}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-1">
          <div className="text-xs text-neutral-500">
            {lang === 'uz'
              ? 'Berilgan keşbek'
              : lang === 'ru'
                ? 'Выдано кешбэка'
                : 'Cashback Issued'}
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-neutral-900">
            {formatMoney(poolSummary.totalGiven, lang)}
          </div>
          <div className="text-xs text-neutral-600 tabular-nums">
            {lang === 'uz' ? 'Sarflandi' : lang === 'ru' ? 'Списано' : 'Redeemed'}:{' '}
            {formatMoney(poolSummary.totalRedeemed, lang)}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-1">
          <div className="text-xs text-neutral-500">
            {lang === 'uz'
              ? 'Faol rejalar va buyurtmalar'
              : lang === 'ru'
                ? 'Планы и заказы'
                : 'Plans & Orders'}
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-neutral-900">
            {stats.plans + stats.tailorOrders}
          </div>
          <div className="text-xs text-neutral-600 tabular-nums">
            {stats.plans} {lang === 'uz' ? 'reja' : lang === 'ru' ? 'планов' : 'plans'} ·{' '}
            {stats.tailorOrders}{' '}
            {lang === 'uz' ? 'atelye' : lang === 'ru' ? 'заказов' : 'atelier'}
          </div>
        </div>
      </div>

      {/* Partner Businesses Table & Review Moderation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Partner Businesses Registry */}
        <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Hamkor bizneslar reestri'
                : lang === 'ru'
                  ? 'Реестр партнёров'
                  : 'Partner Businesses Registry'}
            </h3>
            <span className="font-mono-tabular text-xs text-neutral-500">
              {PARTNER_BUSINESSES.length}{' '}
              {lang === 'uz' ? 'ta hamkor' : lang === 'ru' ? 'партнёров' : 'partners'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-200/70 text-neutral-500">
                  <th className="py-2.5 pr-3 font-medium">
                    {lang === 'uz' ? 'Hamkor nomi' : lang === 'ru' ? 'Партнёр' : 'Partner'}
                  </th>
                  <th className="py-2.5 px-2 font-medium text-right">
                    {lang === 'uz' ? 'Berilgan' : lang === 'ru' ? 'Выдано' : 'Issued'}
                  </th>
                  <th className="py-2.5 px-2 font-medium text-right">
                    {lang === 'uz' ? 'Qabul' : lang === 'ru' ? 'Принято' : 'Redeemed'}
                  </th>
                  <th className="py-2.5 pl-3 font-medium text-right">
                    {lang === 'uz' ? 'Holat' : lang === 'ru' ? 'Статус' : 'Status'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/40">
                {PARTNER_BUSINESSES.map((biz) => {
                  const entry = pool[biz.id] || { given: 0, redeemed: 0 };
                  const isActive = verifiedBizIds[biz.id] !== false;
                  const matchedPlace = PLACES.find((p) => p.id === biz.id);
                  const matchedHotel = HOTELS.find((h) => h.id === biz.id);
                  const areaLabel =
                    matchedPlace?.area[lang] ||
                    matchedHotel?.area[lang] ||
                    (lang === 'uz' ? 'Namangan' : lang === 'ru' ? 'Наманган' : 'Namangan');
                  return (
                    <tr key={biz.id} className="hover:bg-white/40 transition-colors">
                      <td className="py-3 pr-3">
                        <div className="font-medium text-neutral-900">{biz.name}</div>
                        <div className="text-[11px] text-neutral-500 inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span>{areaLabel}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-right font-mono-tabular text-neutral-700">
                        {formatMoney(entry.given, lang)}
                      </td>
                      <td className="py-3 px-2 text-right font-mono-tabular text-[#0F766E]">
                        {formatMoney(entry.redeemed, lang)}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => togglePartnerActive(biz.id)}
                          className={`h-7 px-2.5 rounded-md text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                            isActive
                              ? 'bg-[#0F766E]/12 text-[#0F766E]'
                              : 'bg-neutral-200/70 text-neutral-600'
                          }`}
                        >
                          {isActive
                            ? lang === 'uz'
                              ? 'Faol'
                              : lang === 'ru'
                                ? 'Активен'
                                : 'Active'
                            : lang === 'uz'
                              ? 'Töxtatilgan'
                              : lang === 'ru'
                                ? 'Пауза'
                                : 'Paused'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Review Moderation Queue */}
        <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Fikr-mulohazalar moderatsiyasi'
                : lang === 'ru'
                  ? 'Модерация отзывов'
                  : 'Feedback Moderation'}
            </h3>

            <div className="flex items-center gap-1 p-1 glass-well rounded-lg">
              {(
                [
                  { id: 'all', uz: 'Barçasi', ru: 'Все', en: 'All' },
                  { id: 'salbiy', uz: 'Salbiy', ru: 'Негатив', en: 'Negative' },
                  { id: 'neytral', uz: 'Neytral', ru: 'Нейтр.', en: 'Neutral' },
                  { id: 'ijobiy', uz: 'Ijobiy', ru: 'Позитив', en: 'Positive' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSentimentFilter(tab.id)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    sentimentFilter === tab.id
                      ? 'bg-white text-neutral-900 shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {tab[lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'uz'
                  ? 'Biznes yoki muammo böyiça qidiriş...'
                  : lang === 'ru'
                    ? 'Поиск по бизнесу или категории...'
                    : 'Search by business or issue...'
              }
              className="w-full h-10 pl-9 pr-3 text-xs glass-input rounded-lg text-neutral-900"
            />
          </div>

          {filteredFeedbacks.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-neutral-500">
                {lang === 'uz'
                  ? 'Tanlangan filtr böyiça fikrlar topilmadi.'
                  : lang === 'ru'
                    ? 'По выбранному фильтру отзывов не найдено.'
                    : 'No reviews match the selected filter.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSentimentFilter('all');
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
              >
                {lang === 'uz' ? 'Filtrni tozalaş' : lang === 'ru' ? 'Сбросить фильтр' : 'Reset filter'}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200/40 max-h-[380px] overflow-y-auto pr-1">
              {filteredFeedbacks.map((fb) => {
                const biz = PARTNER_BUSINESSES.find((b) => b.id === fb.bizId);
                return (
                  <div key={fb.id} className="py-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-neutral-900">
                          {biz?.name || fb.bizId}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-amber-500 font-mono-tabular">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          {fb.stars}
                        </span>
                      </div>
                      <span className="text-neutral-500">{fb.createdAt}</span>
                    </div>

                    <p className="text-xs text-neutral-700 leading-relaxed">
                      {lang === 'uz' ? fb.textUz : fb.original || fb.textUz}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <span className="text-[11px] text-neutral-500">
                        {fb.categories.join(' · ')}
                      </span>

                      {fb.fixed ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {lang === 'uz'
                              ? 'Hal qilindi'
                              : lang === 'ru'
                                ? 'Решено'
                                : 'Resolved'}
                          </span>
                        </span>
                      ) : fb.sentiment !== 'ijobiy' || fb.stars < 4 ? (
                        <button
                          type="button"
                          onClick={() => onMarkIssueFixed(fb.bizId, fb.categories[0] || 'Xizmat')}
                          className="h-7 px-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] font-semibold rounded-md inline-flex items-center gap-1 cursor-pointer"
                        >
                          <TriangleAlert className="w-3 h-3" />
                          <span>
                            {lang === 'uz'
                              ? 'Tuzatildi deb belgilaş'
                              : lang === 'ru'
                                ? 'Отметить исправленным'
                                : 'Mark Resolved'}
                          </span>
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Admin AI Analysis Center: Customer Flow, Achievements & Weaknesses */}
      <div className="glass-card rounded-2xl p-6 space-y-5 border border-[#0F766E]/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200/50 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#0F766E]" />
            <div>
              <h3 className="text-base font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Admin AI Tahlil Markazi (Oqim, Yutuqlar va Kamçiliklar)'
                  : lang === 'ru'
                    ? 'Центр AI-аналитики администратора (Поток, Достижения, Недостатки)'
                    : 'Admin AI Analysis Center (Flow, Achievements & Weaknesses)'}
              </h3>
              <p className="text-xs text-neutral-500">
                {lang === 'uz'
                  ? `Jami ${aggregatedImpressionStats.count} ta taʼsurot · Örtaça qiymat: ${aggregatedImpressionStats.avgVal}/5 · Yuqori qiymatli: ${aggregatedImpressionStats.highValueCount} ta`
                  : lang === 'ru'
                    ? `Всего ${aggregatedImpressionStats.count} впечатл. · Средняя ценность: ${aggregatedImpressionStats.avgVal}/5`
                    : `${aggregatedImpressionStats.count} impressions · Avg value: ${aggregatedImpressionStats.avgVal}/5 · High value: ${aggregatedImpressionStats.highValueCount}`}
              </p>
            </div>
          </div>
          {onRequestAIInsights && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              disabled={isLoadingAIInsights}
              onClick={onRequestAIInsights}
              className="h-9 px-4 btn-liquid-primary disabled:opacity-55 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isLoadingAIInsights
                  ? lang === 'uz'
                    ? 'AI tahlil qilmoqda...'
                    : lang === 'ru'
                      ? 'AI анализирует...'
                      : 'Running AI Analysis...'
                  : lang === 'uz'
                    ? 'Barcha taʼsurotlarni AI tahlil qiliş'
                    : lang === 'ru'
                      ? 'Запустить AI-анализ впечатлений'
                      : 'Run Full AI Analysis'}
              </span>
            </motion.button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="glass-subtle rounded-xl p-4 space-y-1.5">
            <div className="font-semibold text-[#0F766E]">
              {lang === 'uz' ? 'Mijozlar oqimi va xulq-atvori' : lang === 'ru' ? 'Поток клиентов' : 'Customer Flow'}
            </div>
            <p className="text-neutral-700 leading-relaxed">
              {aiInsights?.flowAnalysis ||
                (lang === 'uz'
                  ? `Faol rejalar (${stats.plans}) va shuttle (${shuttleOccupancy.booked} örin) orqali kelayotgan mehmonlar Xöja Amin, Çust temirçiligi va Gulçilik issiqxonalariga eng köp qiziqiş bildirmoqda.`
                  : lang === 'ru'
                    ? `Через активные планы (${stats.plans}) и шаттлы (${shuttleOccupancy.booked} мест) основной поток идёт в Ходжа Амин, кузницы Чуста и цветочные теплицы.`
                    : `Incoming travelers across ${stats.plans} plans & ${shuttleOccupancy.booked} shuttle seats cluster around Khoja Amin, Chust forge, and Rose Greenhouses.`)}
            </p>
          </div>

          <div className="glass-subtle rounded-xl p-4 space-y-1.5">
            <div className="font-semibold text-emerald-800">
              {lang === 'uz' ? 'Asosiy yutuqlar' : lang === 'ru' ? 'Ключевые достижения' : 'Key Achievements'}
            </div>
            <ul className="space-y-1 text-neutral-700 list-disc pl-4">
              {(aiInsights?.strengths.length ? aiInsights.strengths : aggregatedImpressionStats.strengths).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="glass-subtle rounded-xl p-4 space-y-1.5">
            <div className="font-semibold text-amber-800">
              {lang === 'uz' ? 'Aniqlangan kamçiliklar' : lang === 'ru' ? 'Выявленные недостатки' : 'Identified Weaknesses'}
            </div>
            <ul className="space-y-1 text-neutral-700 list-disc pl-4">
              {(aiInsights?.weaknesses.length ? aiInsights.weaknesses : aggregatedImpressionStats.weaknesses).map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Individual Customer Impressions with Per-Customer AI Diagnosis */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200/50 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquareQuote className="w-5 h-5 text-[#0F766E]" />
            <h3 className="text-base font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Barcha mijozlar taʼsurotlari (Alohida AI tahlili)'
                : lang === 'ru'
                  ? 'Все впечатления клиентов (Индивидуальный AI-анализ)'
                  : 'All Customer Impressions (Individual AI Analysis)'}
            </h3>
          </div>

          <div className="flex items-center gap-1 p-1 glass-well rounded-lg w-fit">
            {(
              [
                { id: 'all', uz: 'Barçasi', ru: 'Все', en: 'All' },
                { id: 'ijobiy', uz: 'Ijobiy', ru: 'Позитив', en: 'Positive' },
                { id: 'neytral', uz: 'Neytral', ru: 'Нейтр.', en: 'Neutral' },
                { id: 'salbiy', uz: 'Salbiy', ru: 'Негатив', en: 'Negative' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setImpSentimentFilter(tab.id)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  impSentimentFilter === tab.id
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {tab[lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredImpressions.map((imp) => {
            const place = PLACES.find((p) => p.id === imp.placeId);
            const verdictText =
              imp.aiValueVerdict === 'high_value'
                ? lang === 'uz'
                  ? 'Xarajatga juda arziydi'
                  : lang === 'ru'
                    ? 'Отличная ценность'
                    : 'High value'
                : imp.aiValueVerdict === 'fair_value'
                  ? lang === 'uz'
                    ? 'Örtaça qiymat'
                    : lang === 'ru'
                      ? 'Умеренная ценность'
                      : 'Fair value'
                  : lang === 'uz'
                    ? 'Narxi qimmatroq'
                    : lang === 'ru'
                      ? 'Завышена цена'
                      : 'Overpriced';

            return (
              <div key={imp.id} className="glass-subtle rounded-xl p-4 space-y-2.5">
                <div className="flex items-start gap-3">
                  {imp.photoUrl && (
                    <img
                      src={imp.photoUrl}
                      alt={place?.name[lang] || imp.placeId}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-lg object-cover shrink-0 border border-white/80"
                    />
                  )}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-neutral-900">
                        {imp.authorName} ({imp.originCountry})
                      </span>
                      <span className="font-mono-tabular text-neutral-500">{imp.createdAt}</span>
                    </div>
                    <div className="text-xs font-medium text-[#0F766E] truncate">
                      {place?.name[lang] || imp.placeId}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                      <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {imp.rating}
                      </span>
                      <span className="text-neutral-400">·</span>
                      <span className="font-medium text-neutral-700">
                        {lang === 'uz'
                          ? `Qiymat: ${imp.valueForMoney}/5`
                          : lang === 'ru'
                            ? `Ценность: ${imp.valueForMoney}/5`
                            : `Value: ${imp.valueForMoney}/5`}
                      </span>
                      <span className="text-neutral-400">·</span>
                      <span className="font-semibold text-[#0F766E]">{verdictText}</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-neutral-800 leading-relaxed">{imp.text}</p>

                <div className="pt-2 border-t border-neutral-200/50 space-y-1 text-[11px]">
                  <div>
                    <span className="font-semibold text-[#0F766E]">
                      {lang === 'uz'
                        ? 'AI tahlili: '
                        : lang === 'ru'
                          ? 'AI-анализ: '
                          : 'AI analysis: '}
                    </span>
                    <span className="text-neutral-700">{imp.aiSummaryUz}</span>
                  </div>
                  {(imp.aiStrengths.length > 0 || imp.aiWeaknesses.length > 0) && (
                    <div className="text-neutral-600">
                      {imp.aiStrengths.length > 0 && (
                        <span className="text-emerald-800">+{imp.aiStrengths.join(' · ')}</span>
                      )}
                      {imp.aiWeaknesses.length > 0 && (
                        <span className="text-amber-800 ml-2">−{imp.aiWeaknesses.join(' · ')}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
