import React, { useMemo, useState } from 'react';
import {
  BadgePercent,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Plus,
  Send,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  AIInsightsResponse,
  CashbackPartnerRequest,
  FeedbackItem,
  Lang,
  Origin,
  PlaceImpression,
  PlanState,
  PoolMap,
} from '../types';
import { PARTNER_BUSINESSES } from '../data/catalog';
import { USD_RATE, formatMoney } from '../data/i18n';

interface BusinessPanelProps {
  lang: Lang;
  feedbacks: FeedbackItem[];
  impressions?: PlaceImpression[];
  aiInsights?: AIInsightsResponse;
  isLoadingAIInsights?: boolean;
  pool: PoolMap;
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
  onRequestAIInsights?: (bizId: string) => void;
}

interface ProspectiveVisitorRow {
  id: string;
  isLivePlan?: boolean;
  originText: string;
  dateText: string;
  people: number;
  plannedItems: { uz: string; en: string; ru: string };
  estimatedSpendUZS: number;
}

const SAMPLE_PROSPECTIVE_VISITORS: Record<string, ProspectiveVisitorRow[]> = {
  khoja_amin: [
    {
      id: 'pv_ka_1',
      originText: 'Toşkent → Namangan',
      dateText: '2026-05-16',
      people: 3,
      plannedItems: {
        uz: 'Maqbara ziyorati, estalik sovğa va yonidagi atelyeda kastyum ölçovi',
        en: 'Mausoleum visit, wooden souvenirs & next-door suit fitting',
        ru: 'Посещение мавзолея, сувениры и примерка костюма в соседнем ателье',
      },
      estimatedSpendUZS: 920000,
    },
    {
      id: 'pv_ka_2',
      originText: 'Seul → Namangan',
      dateText: '2026-05-18',
      people: 2,
      plannedItems: {
        uz: 'Eski şahar tarixiy sayri, Çust döppisi va kulolçilik sovğasi',
        en: 'Old City heritage walk, Chust doppi & ceramic keepsakes',
        ru: 'Историческая прогулка, чустская тюбетейка и керамические сувениры',
      },
      estimatedSpendUZS: 275000,
    },
  ],
  namangan_atelier: [
    {
      id: 'pv_at_1',
      originText: 'Istanbul → Namangan',
      dateText: '2026-05-17',
      people: 2,
      plannedItems: {
        uz: '24 soatlik klassik kastyum va baxmal çopon buyurtmasi',
        en: '24-hour tailored suit & embroidered velvet chapan order',
        ru: 'Пошив классического костюма и бархатного чапана за 24 часа',
      },
      estimatedSpendUZS: 1290000,
    },
  ],
  chorsu_bazaar: [
    {
      id: 'pv_cb_1',
      originText: 'Olmaota → Namangan',
      dateText: '2026-05-15',
      people: 4,
      plannedItems: {
        uz: 'Quruq meva sovğa savati, tandir somsa va atlas matolar',
        en: 'Dried fruit gift box, tandoor samsa & atlas silk fabrics',
        ru: 'Подарочная корзина сухофруктов, тандырная самса и ткани атлас',
      },
      estimatedSpendUZS: 450000,
    },
  ],
};

export const BusinessPanel: React.FC<BusinessPanelProps> = ({
  lang,
  feedbacks,
  impressions = [],
  aiInsights,
  isLoadingAIInsights = false,
  pool,
  plan,
  origin,
  bizSalesCounts = {},
  cashbackRequests = [],
  onRecordBizSale,
  onSendCashbackRequest,
  onRespondCashbackRequest,
  onMarkIssueFixed,
  onRequestAIInsights,
}) => {
  const [selectedBizId, setSelectedBizId] = useState(PARTNER_BUSINESSES[0].id);

  const selectedBiz =
    PARTNER_BUSINESSES.find((b) => b.id === selectedBizId) || PARTNER_BUSINESSES[0];

  const otherBusinesses = useMemo(
    () => PARTNER_BUSINESSES.filter((b) => b.id !== selectedBizId),
    [selectedBizId]
  );

  const [targetBizId, setTargetBizId] = useState<string>(
    () => otherBusinesses[0]?.id || 'chust_artisans'
  );
  const [offerPercent, setOfferPercent] = useState<number>(10);
  const [minSpendUsd, setMinSpendUsd] = useState<number>(10);
  const [offerNote, setOfferNote] = useState<string>('');

  const resolvedTargetBizId = otherBusinesses.some((b) => b.id === targetBizId)
    ? targetBizId
    : otherBusinesses[0]?.id || '';

  const targetBiz = PARTNER_BUSINESSES.find((b) => b.id === resolvedTargetBizId);
  const isTargetNearby = resolvedTargetBizId
    ? selectedBiz.nearbyBizIds.includes(resolvedTargetBizId)
    : false;

  const salesCount = bizSalesCounts[selectedBizId] ?? 0;
  const isCashbackUnlocked = salesCount >= 3;

  const incomingRequests = useMemo(
    () => cashbackRequests.filter((r) => r.toBizId === selectedBizId),
    [cashbackRequests, selectedBizId]
  );

  const outgoingAndActiveRequests = useMemo(
    () =>
      cashbackRequests.filter(
        (r) =>
          r.fromBizId === selectedBizId ||
          (r.toBizId === selectedBizId && r.status === 'approved')
      ),
    [cashbackRequests, selectedBizId]
  );

  // Build live prospective tourists visiting this specific business/address
  const prospectiveVisitors = useMemo(() => {
    const rows: ProspectiveVisitorRow[] = [];

    if (plan && origin) {
      const flatPlaces = plan.dayPlaces.flat();
      const visitsPlace =
        (selectedBiz.placeId && flatPlaces.includes(selectedBiz.placeId)) ||
        plan.hotelId === selectedBiz.id ||
        (selectedBiz.id === 'namangan_atelier' && plan.tailorOrders.length > 0);

      const plannedOfferingsHere = (plan.addedOfferings || []).filter(
        (off) =>
          (selectedBiz.placeId && off.placeId === selectedBiz.placeId) ||
          (selectedBiz.id === 'namangan_atelier' && off.type === 'tailor')
      );

      if (visitsPlace || plannedOfferingsHere.length > 0) {
        const itemsUz: string[] = [];
        const itemsEn: string[] = [];
        const itemsRu: string[] = [];
        let spendEstimate = 0;

        if (selectedBiz.placeId && flatPlaces.includes(selectedBiz.placeId)) {
          itemsUz.push('Rejalashtirilgan manzil taşrifi');
          itemsEn.push('Scheduled itinerary stop');
          itemsRu.push('Запланированный визит по маршруту');
          spendEstimate += 62500 * plan.people;
        }
        if (plan.hotelId === selectedBiz.id) {
          itemsUz.push('Mehmonxona bron qilish');
          itemsEn.push('Hotel stay booking');
          itemsRu.push('Бронирование проживания');
          spendEstimate += 420000 * Math.max(1, plan.days - 1);
        }
        for (const off of plannedOfferingsHere) {
          itemsUz.push(off.name.uz);
          itemsEn.push(off.name.en);
          itemsRu.push(off.name.ru);
          spendEstimate += off.perPerson ? off.price * plan.people : off.price;
        }
        for (const ord of plan.tailorOrders) {
          if (selectedBiz.id === 'namangan_atelier') {
            itemsUz.push(ord.productName.uz);
            itemsEn.push(ord.productName.en);
            itemsRu.push(ord.productName.ru);
            spendEstimate += ord.price;
          }
        }

        rows.push({
          id: 'pv_live_user',
          isLivePlan: true,
          originText: `${origin.names[lang]} → Namangan`,
          dateText: plan.startDate,
          people: plan.people,
          plannedItems: {
            uz: itemsUz.join(', '),
            en: itemsEn.join(', '),
            ru: itemsRu.join(', '),
          },
          estimatedSpendUZS: Math.max(62500, spendEstimate),
        });
      }
    }

    const baseSamples = SAMPLE_PROSPECTIVE_VISITORS[selectedBizId] || [
      {
        id: `pv_default_${selectedBizId}`,
        originText: 'Farğona / Toşkent → Namangan',
        dateText: '2026-05-19',
        people: 2,
        plannedItems: {
          uz: `${selectedBiz.name} böyiça savdo va xizmatdan foydalaniş`,
          en: `Planned visit & purchase at ${selectedBiz.name}`,
          ru: `Планируемый визит и покупка в ${selectedBiz.name}`,
        },
        estimatedSpendUZS: 250000,
      },
    ];

    return [...rows, ...baseSamples];
  }, [plan, origin, selectedBiz, selectedBizId, lang]);

  const bizFeedbacks = useMemo(
    () => feedbacks.filter((f) => f.bizId === selectedBizId),
    [feedbacks, selectedBizId]
  );

  const bizImpressions = useMemo(
    () =>
      impressions.filter(
        (imp) =>
          imp.bizId === selectedBizId ||
          (selectedBiz.placeId && imp.placeId === selectedBiz.placeId)
      ),
    [impressions, selectedBizId, selectedBiz.placeId]
  );

  const bizValueMetrics = useMemo(() => {
    const count = bizImpressions.length;
    const avgVal =
      count > 0
        ? (bizImpressions.reduce((s, i) => s + i.valueForMoney, 0) / count).toFixed(1)
        : '—';
    const strengths = Array.from(new Set(bizImpressions.flatMap((i) => i.aiStrengths))).slice(0, 4);
    const weaknesses = Array.from(new Set(bizImpressions.flatMap((i) => i.aiWeaknesses))).slice(0, 4);
    return { count, avgVal, strengths, weaknesses };
  }, [bizImpressions]);

  const stats = useMemo(() => {
    const count = bizFeedbacks.length;
    const positiveCount = bizFeedbacks.filter((f) => f.sentiment === 'ijobiy').length;
    const positivePct = count > 0 ? Math.round((positiveCount / count) * 100) : 0;
    const avgRating =
      count > 0
        ? (bizFeedbacks.reduce((sum, f) => sum + f.stars, 0) / count).toFixed(1)
        : '—';

    const poolEntry = pool[selectedBizId] || { given: 0, redeemed: 0 };
    const poolBalance = poolEntry.redeemed - poolEntry.given;

    return { count, positivePct, avgRating, poolBalance };
  }, [bizFeedbacks, pool, selectedBizId]);

  const recurringIssues = useMemo(() => {
    const map = new Map<
      string,
      { category: string; count: number; latestExample: string; allFixed: boolean }
    >();

    for (const fb of bizFeedbacks) {
      if (fb.sentiment === 'ijobiy' && fb.stars >= 4) continue;
      for (const cat of fb.categories) {
        const existing = map.get(cat);
        if (!existing) {
          map.set(cat, {
            category: cat,
            count: 1,
            latestExample: fb.textUz,
            allFixed: fb.fixed,
          });
        } else {
          existing.count += 1;
          existing.latestExample = fb.textUz;
          existing.allFixed = existing.allFixed && fb.fixed;
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [bizFeedbacks]);

  const latestFive = bizFeedbacks.slice(-5).reverse();

  const sentimentLabel = (s: FeedbackItem['sentiment']) => {
    if (s === 'ijobiy') {
      return lang === 'uz' ? 'ijobiy' : lang === 'ru' ? 'позитив' : 'positive';
    }
    if (s === 'neytral') {
      return lang === 'uz' ? 'neytral' : lang === 'ru' ? 'нейтр.' : 'neutral';
    }
    return lang === 'uz' ? 'salbiy' : lang === 'ru' ? 'негатив' : 'negative';
  };

  const handleSubmitCashbackRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCashbackUnlocked || !resolvedTargetBizId || !onSendCashbackRequest) return;
    onSendCashbackRequest({
      fromBizId: selectedBizId,
      toBizId: resolvedTargetBizId,
      percent: offerPercent,
      minSpendUZS: Math.max(1, minSpendUsd) * USD_RATE,
      locationScope: isTargetNearby ? 'nearby' : 'other_address',
      noteText: offerNote.trim(),
    });
    setOfferNote('');
  };

  return (
    <div className="space-y-8">
      {/* Header + Business Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <img
            src={selectedBiz.image}
            alt={selectedBiz.name}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/70 mt-1"
          />
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
              {lang === 'uz'
                ? 'Biznes paneli'
                : lang === 'ru'
                  ? 'Панель бизнеса'
                  : 'Business Panel'}
            </h2>
            <p className="text-xs text-neutral-600 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
              <span>{selectedBiz.address[lang]}</span>
            </p>
          </div>
        </div>

        <div className="w-full md:w-80 space-y-1">
          <label className="block text-xs font-medium text-neutral-600">
            {lang === 'uz'
              ? 'Biznes yoki manzilni tanlang'
              : lang === 'ru'
                ? 'Выберите бизнес или локацию'
                : 'Select business or address'}
          </label>
          <select
            value={selectedBizId}
            onChange={(e) => setSelectedBizId(e.target.value)}
            className="w-full h-11 px-3 text-sm glass-input rounded-lg text-neutral-900"
          >
            {PARTNER_BUSINESSES.map((b) => {
              const pendingForB = cashbackRequests.filter(
                (r) => r.toBizId === b.id && r.status === 'pending'
              ).length;
              return (
                <option key={b.id} value={b.id}>
                  {b.name} {pendingForB > 0 ? `(${pendingForB} sörov)` : ''}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-neutral-500">
            {lang === 'uz'
              ? 'Bajarilgan savdolar (keşbek şarti)'
              : lang === 'ru'
                ? 'Сделок выполнено (порог 3)'
                : 'Completed Sales (3+ Rule)'}
          </div>
          <div className="flex items-center justify-between gap-2 mt-1">
            <span className="font-mono-tabular text-2xl font-bold text-neutral-900">
              {salesCount} / 3{salesCount > 3 ? '+' : ''}
            </span>
            {onRecordBizSale && (
              <button
                type="button"
                onClick={() => onRecordBizSale(selectedBizId)}
                className="h-7 px-2.5 text-[11px] font-semibold bg-neutral-900 hover:bg-neutral-800 text-white rounded-md inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>+1</span>
              </button>
            )}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-neutral-500">
            {lang === 'uz' ? 'Kelayotgan mijozlar' : lang === 'ru' ? 'Ожидаемые туристы' : 'Incoming Tourists'}
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-[#0F766E] mt-1">
            {prospectiveVisitors.reduce((acc, row) => acc + row.people, 0)}{' '}
            <span className="text-sm font-medium text-neutral-600">
              {lang === 'uz' ? 'kişi' : lang === 'ru' ? 'чел.' : 'ppl'}
            </span>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-neutral-500">
            {lang === 'uz' ? 'Örtaça baho / Ijobiy' : lang === 'ru' ? 'Оценка / Позитив' : 'Avg Rating / Positive'}
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-neutral-900 mt-1">
            {stats.avgRating} <span className="text-sm font-medium text-[#0F766E]">({stats.positivePct}%)</span>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-neutral-500">
            {lang === 'uz'
              ? 'Hovuz balansi ($ USD)'
              : lang === 'ru'
                ? 'Баланс пула ($ USD)'
                : 'Pool Balance ($ USD)'}
          </div>
          <div
            className={`font-mono-tabular text-2xl font-bold mt-1 ${
              stats.poolBalance >= 0 ? 'text-[#0F766E]' : 'text-amber-700'
            }`}
          >
            {stats.poolBalance > 0 ? '+' : ''}
            {formatMoney(stats.poolBalance, lang)}
          </div>
        </div>
      </div>

      {/* Incoming Clients & Planned Purchases at this Address */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-200/50 pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#0F766E]" />
            <h3 className="text-base font-semibold text-neutral-900">
              {lang === 'uz'
                ? `${selectedBiz.name}: kelmoqçi bölgan mijozlar va savdo rejasi`
                : lang === 'ru'
                  ? `${selectedBiz.name}: ожидаемые туристы и планируемые покупки`
                  : `${selectedBiz.name}: Incoming Tourists & Planned Purchases`}
            </h3>
          </div>
          <span className="text-xs text-neutral-500">
            {lang === 'uz'
              ? 'Faol sayohat rejalaridan jonli talab'
              : lang === 'ru'
                ? 'Живой спрос из маршрутов туристов'
                : 'Live demand from active itineraries'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prospectiveVisitors.map((pv) => (
            <div
              key={pv.id}
              className={`rounded-xl p-4 space-y-2 border ${
                pv.isLivePlan
                  ? 'bg-blue-50/80 border-blue-200'
                  : 'glass-subtle border-white/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={`font-semibold ${
                    pv.isLivePlan ? 'text-blue-700' : 'text-[#0F766E]'
                  }`}
                >
                  {pv.isLivePlan
                    ? lang === 'uz'
                      ? 'Jonli reja (joriy foydalanuvçi)'
                      : lang === 'ru'
                        ? 'Активный маршрут (текущий)'
                        : 'Live Active Plan'
                    : pv.dateText}
                </span>
                <span className="font-mono-tabular font-semibold text-neutral-700">
                  {pv.people} {lang === 'uz' ? 'kişi' : lang === 'ru' ? 'чел.' : 'ppl'}
                </span>
              </div>

              <div className="text-sm font-semibold text-neutral-900">{pv.originText}</div>

              <div className="text-xs text-neutral-700 flex items-start gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                <span>{pv.plannedItems[lang]}</span>
              </div>

              <div className="pt-2 border-t border-neutral-200/50 flex items-center justify-between text-xs">
                <span className="text-neutral-500">
                  {lang === 'uz'
                    ? 'Kutilayotgan savdo:'
                    : lang === 'ru'
                      ? 'Ожидаемый чек:'
                      : 'Expected spend:'}
                </span>
                <span className="font-mono-tabular font-bold text-neutral-900">
                  {formatMoney(pv.estimatedSpendUZS, lang)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Business Impressions & Value-for-Money Analysis */}
      <div className="glass-card rounded-2xl p-6 space-y-4 border border-[#0F766E]/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200/50 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#0F766E]" />
            <div>
              <h3 className="text-base font-semibold text-neutral-900">
                {lang === 'uz'
                  ? `AI Biznes Taʼsurotlari Tahlili · ${selectedBiz.name}`
                  : lang === 'ru'
                    ? `AI-анализ впечатлений · ${selectedBiz.name}`
                    : `AI Business Impressions Analysis · ${selectedBiz.name}`}
              </h3>
              <p className="text-xs text-neutral-500">
                {lang === 'uz'
                  ? `Xarajatga arzişi: ${bizValueMetrics.avgVal}/5 (${bizValueMetrics.count} ta taʼsurot asosida)`
                  : lang === 'ru'
                    ? `Оценка цена/качество: ${bizValueMetrics.avgVal}/5 (на основе ${bizValueMetrics.count} впечатл.)`
                    : `Value-for-money score: ${bizValueMetrics.avgVal}/5 (${bizValueMetrics.count} impressions)`}
              </p>
            </div>
          </div>
          {onRequestAIInsights && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              disabled={isLoadingAIInsights}
              onClick={() => onRequestAIInsights(selectedBizId)}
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
                    ? 'AI tahlilini yangilaş'
                    : lang === 'ru'
                      ? 'Обновить AI-анализ'
                      : 'Refresh AI Analysis'}
              </span>
            </motion.button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="glass-subtle rounded-xl p-4 space-y-1.5">
            <div className="font-semibold text-emerald-800">
              {lang === 'uz' ? 'Yutuqlar (Sayyohlar eʼtirofi)' : lang === 'ru' ? 'Сильные стороны' : 'Key Strengths'}
            </div>
            {(aiInsights?.strengths.length ? aiInsights.strengths : bizValueMetrics.strengths).length > 0 ? (
              <ul className="space-y-1 text-neutral-700 list-disc pl-4">
                {(aiInsights?.strengths.length ? aiInsights.strengths : bizValueMetrics.strengths).map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            ) : (
              <p className="text-neutral-500">
                {lang === 'uz' ? 'Yangi taʼsurotlar töplanmoqda.' : lang === 'ru' ? 'Собираем впечатления.' : 'Collecting impressions.'}
              </p>
            )}
          </div>

          <div className="glass-subtle rounded-xl p-4 space-y-1.5">
            <div className="font-semibold text-amber-800">
              {lang === 'uz' ? 'Kamçiliklar va tösiqlar' : lang === 'ru' ? 'Зоны роста' : 'Observed Gaps'}
            </div>
            {(aiInsights?.weaknesses.length ? aiInsights.weaknesses : bizValueMetrics.weaknesses).length > 0 ? (
              <ul className="space-y-1 text-neutral-700 list-disc pl-4">
                {(aiInsights?.weaknesses.length ? aiInsights.weaknesses : bizValueMetrics.weaknesses).map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            ) : (
              <p className="text-neutral-600">
                {lang === 'uz'
                  ? 'Jiddiy kamçiliklar qayd etilmagan; xizmat sifati barqaror.'
                  : lang === 'ru'
                    ? 'Критичных замечаний не выявлено; качество стабильное.'
                    : 'No critical gaps noted; satisfaction remains steady.'}
              </p>
            )}
          </div>

          <div className="glass-subtle rounded-xl p-4 space-y-1.5">
            <div className="font-semibold text-[#0F766E]">
              {lang === 'uz' ? '7 kunlik AI tavsiyasi' : lang === 'ru' ? 'AI-рекомендация на 7 дней' : '7-Day AI Recommendation'}
            </div>
            <p className="text-neutral-700 leading-relaxed">
              {aiInsights?.flowAnalysis ||
                (lang === 'uz'
                  ? `Kelayotgan ${prospectiveVisitors.reduce((a, b) => a + b.people, 0)} nafar turist uçun arzon kirish/mini-paket va yaqin hamkorlar bilan kesişgan keşbekni faol saqlang.`
                  : lang === 'ru'
                    ? `Для ${prospectiveVisitors.reduce((a, b) => a + b.people, 0)} ожидаемых туристов поддерживайте прозрачные цены и кросс-кешбэк с партнёрами.`
                    : `Keep transparent $ USD pricing and cross-partner cashback active for ${prospectiveVisitors.reduce((a, b) => a + b.people, 0)} incoming tourists.`)}
            </p>
          </div>
        </div>
      </div>

      {/* 3-Sale Cashback System + Two-Business Approval Workflow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-neutral-200/50 pb-3">
            <div className="flex items-center gap-2">
              <BadgePercent className="w-5 h-5 text-[#0F766E]" />
              <h3 className="text-base font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Keşbek tizimini joriy qiliş (3+ savdo şarti)'
                  : lang === 'ru'
                    ? 'Запуск кешбэк-партнёрства (от 3 сделок)'
                    : 'Cross-Location Cashback Builder (3+ Sales Rule)'}
              </h3>
            </div>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                isCashbackUnlocked
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              {isCashbackUnlocked
                ? lang === 'uz'
                  ? `${salesCount}/3 savdo ✓ Oçiq`
                  : lang === 'ru'
                    ? `${salesCount}/3 сделок ✓ Открыто`
                    : `${salesCount}/3 sales ✓ Unlocked`
                : lang === 'uz'
                  ? `${salesCount}/3 savdo · Yopiq`
                  : lang === 'ru'
                    ? `${salesCount}/3 сделок · Закрыто`
                    : `${salesCount}/3 sales · Locked`}
            </span>
          </div>

          {/* 3-sale progress bar */}
          <div className="space-y-1.5">
            <div className="h-2 bg-neutral-200/70 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isCashbackUnlocked ? 'bg-[#0F766E]' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, Math.round((salesCount / 3) * 100))}%` }}
              />
            </div>
            <p className="text-xs text-neutral-600">
              {isCashbackUnlocked
                ? lang === 'uz'
                  ? '3 ta savdo bajarilgan: yaqin atrofdagi yoki boşqa manzildagi bizneslarga keşbek sörovi jönatişingiz mumkin. Ikkinçi biznes tasdiqlagaç kuçga kiradi.'
                  : lang === 'ru'
                    ? 'Порог в 3 сделки выполнен: отправьте запрос кешбэка соседнему или удалённому партнёру. Активируется после подтверждения во втором кабинете.'
                    : '3-sale requirement met: send a cashback proposal to a nearby or another-address business. Activates once the partner clicks Approve.'
                : lang === 'uz'
                  ? `Keşbek tizimini joriy qiliş uçun kamida 3 ta savdo bölişi kerak (hozir ${salesCount}/3). Yuqoridagi «+1» tugmasi bilan savdoni qayd eting.`
                  : lang === 'ru'
                    ? `Для запуска кешбэка нужно минимум 3 сделки (сейчас ${salesCount}/3). Зафиксируйте продажу кнопкой «+1» выше.`
                    : `At least 3 completed sales are required to propose cashback rules (currently ${salesCount}/3). Use "+1" above to record a sale.`}
            </p>
          </div>

          <form onSubmit={handleSubmitCashbackRequest} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-neutral-600">
                {lang === 'uz'
                  ? 'Hamkor biznes (yaqin atrof yoki boşqa manzil)'
                  : lang === 'ru'
                    ? 'Целевой партнёр (рядом или другой адрес)'
                    : 'Target Partner (Nearby or Other Address)'}
              </label>
              <select
                value={resolvedTargetBizId}
                disabled={!isCashbackUnlocked}
                onChange={(e) => setTargetBizId(e.target.value)}
                className="w-full h-11 px-3 text-sm glass-input rounded-lg text-neutral-900 disabled:opacity-60"
              >
                {otherBusinesses.map((b) => {
                  const nearby = selectedBiz.nearbyBizIds.includes(b.id);
                  const scopeLabel = nearby
                    ? lang === 'uz'
                      ? 'Yaqin atrof'
                      : lang === 'ru'
                        ? 'Рядом'
                        : 'Nearby'
                    : lang === 'uz'
                      ? 'Boşqa manzil'
                      : lang === 'ru'
                        ? 'Другой адрес'
                        : 'Other address';
                  return (
                    <option key={b.id} value={b.id}>
                      {b.name} — [{scopeLabel}]
                    </option>
                  );
                })}
              </select>
              {targetBiz && (
                <div className="text-[11px] text-neutral-500">
                  {targetBiz.address[lang]} ·{' '}
                  <span className="font-semibold text-[#0F766E]">
                    {isTargetNearby
                      ? lang === 'uz'
                        ? 'Yaqin atrofdagi hamkor'
                        : lang === 'ru'
                          ? 'Близлежащий партнёр'
                          : 'Nearby Partner'
                      : lang === 'uz'
                        ? 'Boşqa manzildagi hamkor (2-kabinet tasdiği şart)'
                        : lang === 'ru'
                          ? 'Другой адрес (нужно подтверждение 2-го кабинета)'
                          : 'Cross-address Partner (2nd cabinet approval required)'}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-neutral-600">
                  {lang === 'uz'
                    ? 'Keşbek foizi (%)'
                    : lang === 'ru'
                      ? 'Процент кешбэка (%)'
                      : 'Cashback %'}
                </label>
                <select
                  value={offerPercent}
                  disabled={!isCashbackUnlocked}
                  onChange={(e) => setOfferPercent(Number(e.target.value))}
                  className="w-full h-10 px-3 text-sm glass-input rounded-lg text-neutral-900 disabled:opacity-60 tabular-nums"
                >
                  {[5, 8, 10, 12, 15].map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-neutral-600">
                  {lang === 'uz'
                    ? 'Minimal çek ($ USD)'
                    : lang === 'ru'
                      ? 'Мин. чек ($ USD)'
                      : 'Min check ($ USD)'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  disabled={!isCashbackUnlocked}
                  value={minSpendUsd}
                  onChange={(e) => setMinSpendUsd(Math.max(1, Number(e.target.value) || 5))}
                  className="w-full h-10 px-3 text-sm glass-input rounded-lg text-neutral-900 disabled:opacity-60 tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-neutral-600">
                {lang === 'uz'
                  ? 'Keşbek şarti haqida izoh (AI rejasida körinadi)'
                  : lang === 'ru'
                    ? 'Условие акции (отобразится в AI-плане)'
                    : 'Offer note (shown to tourists in AI Planner)'}
              </label>
              <input
                type="text"
                disabled={!isCashbackUnlocked}
                value={offerNote}
                onChange={(e) => setOfferNote(e.target.value)}
                placeholder={
                  lang === 'uz'
                    ? 'Masalan: Bizda xarid qilgan turistga keyingi joyda 10% keşbek'
                    : lang === 'ru'
                      ? 'Например: 10% кешбэк туристу на следующий визит'
                      : 'e.g. 10% cashback at partner location on next visit'
                }
                className="w-full h-10 px-3 text-sm glass-input rounded-lg text-neutral-900 disabled:opacity-60"
              />
            </div>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              disabled={!isCashbackUnlocked || !resolvedTargetBizId}
              className="w-full h-11 px-4 btn-liquid-primary disabled:opacity-50 text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {isCashbackUnlocked ? <Send className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>
                {lang === 'uz'
                  ? 'Keşbek sörovi jönatiş'
                  : lang === 'ru'
                    ? 'Отправить запрос кешбэка'
                    : 'Send Cashback Request'}
              </span>
            </motion.button>
          </form>
        </div>

        {/* Incoming Approvals + Active Partnerships */}
        <div className="lg:col-span-6 space-y-6">
          {/* Incoming Approval Inbox */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-neutral-200/50 pb-3">
              <h3 className="text-base font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Kelgan keşbek sörovlari (Tasdiqlaş)'
                  : lang === 'ru'
                    ? 'Входящие запросы кешбэка (Подтверждение)'
                    : 'Incoming Cashback Requests (Approve)'}
              </h3>
              <span className="font-mono-tabular text-xs font-semibold text-[#0F766E]">
                {incomingRequests.filter((r) => r.status === 'pending').length}{' '}
                {lang === 'uz' ? 'ta kutilmoqda' : lang === 'ru' ? 'ожидает' : 'pending'}
              </span>
            </div>

            {incomingRequests.length === 0 ? (
              <p className="text-sm text-neutral-500">
                {lang === 'uz'
                  ? 'Hozirça bu biznesga keşbek sörovi kelmagan.'
                  : lang === 'ru'
                    ? 'Входящих запросов кешбэка пока нет.'
                    : 'No incoming cashback requests for this business yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {incomingRequests.map((req) => {
                  const fromBiz = PARTNER_BUSINESSES.find((b) => b.id === req.fromBizId);
                  return (
                    <div
                      key={req.id}
                      className="glass-subtle rounded-xl p-4 space-y-2.5 border border-white/80"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs text-neutral-500">
                            {fromBiz?.name || req.fromBizId} ·{' '}
                            {req.locationScope === 'nearby'
                              ? lang === 'uz'
                                ? 'Yaqin atrof'
                                : lang === 'ru'
                                  ? 'Рядом'
                                  : 'Nearby'
                              : lang === 'uz'
                                ? 'Boşqa manzil'
                                : lang === 'ru'
                                  ? 'Другой адрес'
                                  : 'Other address'}
                          </div>
                          <div className="text-sm font-semibold text-neutral-900 mt-0.5">
                            +{req.percent}% {lang === 'uz' ? 'keşbek' : lang === 'ru' ? 'кешбэк' : 'cashback'}{' '}
                            <span className="text-xs font-normal text-neutral-600 tabular-nums">
                              (min {formatMoney(req.minSpendUZS, lang)})
                            </span>
                          </div>
                        </div>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                            req.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : req.status === 'rejected'
                                ? 'bg-red-50 text-red-800 border border-red-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {req.status === 'approved'
                            ? lang === 'uz'
                              ? 'Faol (Tasdiqlangan)'
                              : lang === 'ru'
                                ? 'Активно'
                                : 'Active'
                            : req.status === 'rejected'
                              ? lang === 'uz'
                                ? 'Rad etilgan'
                                : lang === 'ru'
                                  ? 'Отклонено'
                                  : 'Rejected'
                              : lang === 'uz'
                                ? 'Tasdiq kutilmoqda'
                                : lang === 'ru'
                                  ? 'Ждёт ответа'
                                  : 'Pending'}
                        </span>
                      </div>

                      <p className="text-xs text-neutral-700 leading-relaxed">
                        {req.note[lang]}
                      </p>

                      {req.status === 'pending' && onRespondCashbackRequest && (
                        <div className="flex items-center gap-2 pt-1">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => onRespondCashbackRequest(req.id, 'approved')}
                            className="h-9 px-3.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              {lang === 'uz'
                                ? 'Tasdiqlaş'
                                : lang === 'ru'
                                  ? 'Подтвердить'
                                  : 'Approve'}
                            </span>
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => onRespondCashbackRequest(req.id, 'rejected')}
                            className="h-9 px-3.5 glass-subtle hover:bg-red-50 text-neutral-700 hover:text-red-700 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>
                              {lang === 'uz'
                                ? 'Rad etiş'
                                : lang === 'ru'
                                  ? 'Отклонить'
                                  : 'Reject'}
                            </span>
                          </motion.button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sent & Active Rules */}
          <div className="glass-card rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Yuborilgan va faol keşbek hamkorliklari'
                : lang === 'ru'
                  ? 'Отправленные и активные кешбэк-связи'
                  : 'Sent & Active Cashback Partnerships'}
            </h3>
            {outgoingAndActiveRequests.length === 0 ? (
              <p className="text-xs text-neutral-500">
                {lang === 'uz'
                  ? 'Hali yuborilgan sörovlar yöq.'
                  : lang === 'ru'
                    ? 'Отправленных запросов пока нет.'
                    : 'No sent requests yet.'}
              </p>
            ) : (
              <div className="divide-y divide-neutral-200/40">
                {outgoingAndActiveRequests.map((req) => {
                  const fromBiz = PARTNER_BUSINESSES.find((b) => b.id === req.fromBizId);
                  const toBiz = PARTNER_BUSINESSES.find((b) => b.id === req.toBizId);
                  return (
                    <div key={req.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-neutral-900 truncate">
                          {fromBiz?.name || req.fromBizId} → {toBiz?.name || req.toBizId}
                        </div>
                        <div className="text-neutral-600 truncate">{req.note[lang]}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono-tabular font-bold text-[#0F766E]">
                          +{req.percent}%
                        </span>
                        {req.status === 'approved' ? (
                          <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
                        ) : req.status === 'pending' ? (
                          <Clock className="w-4 h-4 text-amber-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Feedback Quality Monitoring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-neutral-900">
            {lang === 'uz'
              ? 'Takrorlanayotgan kamçiliklar'
              : lang === 'ru'
                ? 'Повторяющиеся замечания'
                : 'Recurring Issues'}
          </h3>

          {recurringIssues.length === 0 ? (
            <p className="text-sm text-neutral-500">
              {lang === 'uz'
                ? 'Uşbu biznes böyiça salbiy yoki neytral kamçiliklar qayd etilmagan.'
                : lang === 'ru'
                  ? 'Негативных или нейтральных замечаний по этому бизнесу нет.'
                  : 'No negative or neutral recurring issues reported for this business.'}
            </p>
          ) : (
            <div className="divide-y divide-neutral-200/40">
              {recurringIssues.map((issue) => (
                <div key={issue.category} className="py-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-neutral-900">
                      {issue.category}
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-neutral-600">
                      {issue.count}{' '}
                      {lang === 'uz' ? 'ta fikr' : lang === 'ru' ? 'отз.' : 'reviews'}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {lang === 'uz'
                      ? `Oxirgi misol: «${issue.latestExample}»`
                      : lang === 'ru'
                        ? `Последний пример: «${issue.latestExample}»`
                        : `Latest note: "${issue.latestExample}"`}
                  </p>
                  <div className="pt-1">
                    {issue.allFixed ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {lang === 'uz'
                            ? 'Tuzatildi · turistlarga xabar berildi'
                            : lang === 'ru'
                              ? 'Исправлено · туристы уведомлены'
                              : 'Fixed · tourists notified'}
                        </span>
                      </span>
                    ) : (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onMarkIssueFixed(selectedBizId, issue.category)}
                        className="h-9 px-3.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        {lang === 'uz'
                          ? 'Tuzatildi'
                          : lang === 'ru'
                            ? 'Отметить исправленным'
                            : 'Mark Fixed'}
                      </motion.button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Oxirgi 5 ta anonim fikr'
                : lang === 'ru'
                  ? 'Последние 5 анонимных отзывов'
                  : 'Latest 5 Anonymous Reviews'}
            </h3>
            <span className="text-xs text-neutral-500">
              {lang === 'uz'
                ? 'Şaxsiy maʼlumotlar yaşirilgan'
                : lang === 'ru'
                  ? 'Личные данные скрыты'
                  : 'Personal data redacted'}
            </span>
          </div>

          {latestFive.length === 0 ? (
            <p className="text-sm text-neutral-500">
              {lang === 'uz'
                ? 'Hali fikrlar yöq.'
                : lang === 'ru'
                  ? 'Отзывов пока нет.'
                  : 'No reviews yet.'}
            </p>
          ) : (
            <div className="divide-y divide-neutral-200/40">
              {latestFive.map((fb) => (
                <div key={fb.id} className="py-3.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= fb.stars ? 'fill-amber-500 text-amber-500' : 'text-neutral-300'
                          }`}
                        />
                      ))}
                      <span className="ml-1.5 font-medium text-neutral-700 capitalize">
                        {sentimentLabel(fb.sentiment)}
                      </span>
                    </div>
                    <span className="text-neutral-500">
                      {fb.categories.join(' · ')}
                    </span>
                  </div>

                  <p className="text-sm text-neutral-900">
                    {lang === 'uz' ? fb.textUz : fb.original || fb.textUz}
                  </p>

                  {lang === 'uz' && fb.original && fb.original !== fb.textUz && (
                    <p className="text-xs text-neutral-500">
                      Asl matn: {fb.original}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
