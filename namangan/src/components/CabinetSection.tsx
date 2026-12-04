import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Briefcase,
  Camera,
  CheckCircle2,
  CloudRain,
  Coins,
  Compass,
  DollarSign,
  Edit3,
  ExternalLink,
  ImagePlus,
  MapPin,
  Mic,
  MicOff,
  Navigation,
  Plus,
  Radio,
  Route,
  Scissors,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AIInsightsResponse,
  AppStats,
  CashbackPartnerRequest,
  ChatMessage,
  DayWeather,
  FeedbackItem,
  ForceMajeureMode,
  LandingHubId,
  Lang,
  LocalTransitMode,
  Origin,
  PassStatus,
  PlaceImpression,
  PlanState,
  PoolMap,
  SectionId,
  ShuttleDeparture,
  WalletState,
} from '../types';
import { HOTELS, PLACES } from '../data/catalog';
import { CURRENCY_LABEL, USD_RATE, formatMoney } from '../data/i18n';
import { PlanCostBreakdown } from '../utils/planner';
import { VoiceState } from '../utils/voice';
import {
  formatDistanceLabel,
  LocationVerifyResult,
  LocationVerifyStatus,
  verifyPlaceVisitByGeolocation,
} from '../utils/location';
import { AdminPanel } from './AdminPanel';
import { BusinessPanel } from './BusinessPanel';
import { HokimlikSection } from './HokimlikSection';

export type CabinetPanelMode = 'overview' | 'admin' | 'biznes' | 'monitoring';

interface CabinetSectionProps {
  lang: Lang;
  agentLang: Lang;
  plan: PlanState;
  origin: Origin;
  breakdown: PlanCostBreakdown;
  weatherDays: DayWeather[];
  wallet: WalletState;
  passStatus: PassStatus;
  stats: AppStats;
  shuttles: ShuttleDeparture[];
  feedbacks: FeedbackItem[];
  impressions: PlaceImpression[];
  touristImpressions?: PlaceImpression[];
  isSubmittingImpression?: boolean;
  aiInsightsByScope?: Partial<Record<'admin' | 'monitoring' | 'business', AIInsightsResponse>>;
  aiInsightsLoadingScope?: 'admin' | 'monitoring' | 'business' | null;
  pool: PoolMap;
  bizSalesCounts: Record<string, number>;
  cashbackRequests: CashbackPartnerRequest[];
  chatMessages: ChatMessage[];
  isChatLoading: boolean;
  voiceAutoSpeak: boolean;
  isSpeakingVoice: boolean;
  isChatRecording: boolean;
  isChatTranscribing: boolean;
  isVoiceMode: boolean;
  voiceState: VoiceState;
  micLevel: number;
  micPermissionBlocked?: boolean;
  panelMode?: CabinetPanelMode;
  onChangePanelMode?: (mode: CabinetPanelMode) => void;
  onNavigate: (section: SectionId) => void;
  onChangePassStatus: (status: PassStatus) => void;
  onMarkIssueFixed: (bizId: string, category: string) => void;
  onRecordBizSale: (bizId: string) => void;
  onSendCashbackRequest: (payload: {
    fromBizId: string;
    toBizId: string;
    percent: number;
    minSpendUZS: number;
    locationScope: 'nearby' | 'other_address';
    noteText: string;
  }) => void;
  onRespondCashbackRequest: (reqId: string, action: 'approved' | 'rejected') => void;
  onSubmitImpression: (payload: {
    placeId: string;
    rating: number;
    valueForMoney: number;
    text: string;
    photoUrl?: string;
    authorName?: string;
    originCountry?: string;
    locationVerified?: boolean;
    verifiedDistanceMeters?: number;
  }) => void;
  onRequestAIInsights: (scope: 'admin' | 'monitoring' | 'business', bizId?: string) => void;
  onUpdatePlanFields: (patch: Partial<PlanState>) => void;
  onAddPlaceToDay: (dayIndex: number, placeId: string) => void;
  onRemovePlaceFromDay: (dayIndex: number, placeId: string) => void;
  onSwapOutdoorToIndoor: () => void;
  onSendChatMessage: (text: string, fromVoice?: boolean) => void;
  onToggleVoiceAutoSpeak: () => void;
  onToggleVoiceRecording: () => void;
  onToggleVoiceMode: () => void;
  onSpeakMessage: (text: string, speakLang: Lang) => void;
  onStopSpeaking: () => void;
  onNotifyToast?: (text: string, tone?: 'success' | 'warning' | 'error' | 'info') => void;
}

export const CabinetSection: React.FC<CabinetSectionProps> = ({
  lang,
  agentLang,
  plan,
  origin,
  breakdown,
  weatherDays,
  wallet,
  passStatus,
  stats,
  shuttles,
  feedbacks,
  impressions,
  touristImpressions = [],
  isSubmittingImpression = false,
  aiInsightsByScope = {},
  aiInsightsLoadingScope = null,
  pool,
  bizSalesCounts,
  cashbackRequests,
  chatMessages,
  isChatLoading,
  voiceAutoSpeak,
  isSpeakingVoice,
  isChatRecording,
  isChatTranscribing,
  isVoiceMode,
  voiceState,
  micLevel,
  micPermissionBlocked = false,
  panelMode: controlledPanelMode,
  onChangePanelMode,
  onNavigate,
  onChangePassStatus,
  onMarkIssueFixed,
  onRecordBizSale,
  onSendCashbackRequest,
  onRespondCashbackRequest,
  onSubmitImpression,
  onRequestAIInsights,
  onUpdatePlanFields,
  onAddPlaceToDay,
  onRemovePlaceFromDay,
  onSwapOutdoorToIndoor,
  onSendChatMessage,
  onToggleVoiceAutoSpeak,
  onToggleVoiceRecording,
  onToggleVoiceMode,
  onSpeakMessage,
  onStopSpeaking,
  onNotifyToast,
}) => {
  const [internalPanelMode, setInternalPanelMode] = useState<CabinetPanelMode>('overview');
  const panelMode = controlledPanelMode ?? internalPanelMode;
  const setPanelMode = onChangePanelMode ?? setInternalPanelMode;

  const [selectedEditDay, setSelectedEditDay] = useState<number>(0);
  const [addPlaceChoice, setAddPlaceChoice] = useState<string>(PLACES[0].id);
  const [inlineChatInput, setInlineChatInput] = useState<string>('');

  const plannedPlacesList = useMemo(() => {
    const uniqueIds = Array.from(new Set(plan.dayPlaces.flat()));
    return uniqueIds
      .map((id) => PLACES.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [plan.dayPlaces]);

  const [impPlaceId, setImpPlaceId] = useState<string>(
    () => plannedPlacesList[0]?.id || ''
  );
  const [impRating, setImpRating] = useState<number>(5);
  const [impValueScore, setImpValueScore] = useState<number>(5);
  const [impAuthor, setImpAuthor] = useState<string>('');
  const [impText, setImpText] = useState<string>('');
  const [impPhotoUrl, setImpPhotoUrl] = useState<string>('');
  const [locStatus, setLocStatus] = useState<LocationVerifyStatus>('idle');
  const [locResult, setLocResult] = useState<LocationVerifyResult | null>(null);
  const [verifiedPlaceId, setVerifiedPlaceId] = useState<string | null>(null);

  const activePlanPlaceIds = useMemo(
    () => new Set(plan.dayPlaces.flat()),
    [plan.dayPlaces]
  );

  const resolvedImpPlaceId = plannedPlacesList.some((p) => p.id === impPlaceId)
    ? impPlaceId
    : plannedPlacesList[0]?.id || '';

  const selectedImpPlace = PLACES.find((p) => p.id === resolvedImpPlaceId) || null;
  const isSelectedPlaceInPlan = Boolean(
    selectedImpPlace && activePlanPlaceIds.has(resolvedImpPlaceId)
  );
  const isLocationVerifiedForPlace =
    isSelectedPlaceInPlan &&
    locStatus === 'verified' &&
    verifiedPlaceId === resolvedImpPlaceId;

  const handleSelectImpPlace = (nextId: string) => {
    setImpPlaceId(nextId);
    if (verifiedPlaceId !== nextId) {
      setLocStatus('idle');
      setLocResult(null);
      setVerifiedPlaceId(null);
    }
  };

  const handleVerifyPlaceLocation = async () => {
    if (!selectedImpPlace || !isSelectedPlaceInPlan) {
      onNotifyToast?.(
        lang === 'uz'
          ? 'Avval AI sayohat rejasiga kiruvchi manzilni tanlang.'
          : lang === 'ru'
            ? 'Сначала выберите место из вашего AI-плана.'
            : 'Please choose a destination included in your AI trip plan.',
        'warning'
      );
      return;
    }

    setLocStatus('checking');
    const result = await verifyPlaceVisitByGeolocation(selectedImpPlace.coords);
    setLocResult(result);
    setLocStatus(result.status);

    if (result.status === 'verified') {
      setVerifiedPlaceId(resolvedImpPlaceId);
      onNotifyToast?.(
        lang === 'uz'
          ? `Joylashuv tasdiqlandi (${formatDistanceLabel(result.distanceMeters || 0, lang)}) — izoh qoldirishingiz mumkin!`
          : lang === 'ru'
            ? `Локация подтверждена (${formatDistanceLabel(result.distanceMeters || 0, lang)}) — можно оставить отзыв!`
            : `Location verified (${formatDistanceLabel(result.distanceMeters || 0, lang)}) — review unlocked!`
      );
    } else if (result.status === 'too_far') {
      setVerifiedPlaceId(null);
      onNotifyToast?.(
        lang === 'uz'
          ? `Siz manzildan ${formatDistanceLabel(result.distanceMeters || 0, lang)} uzoqdasiz.`
          : lang === 'ru'
            ? `Вы находитесь в ${formatDistanceLabel(result.distanceMeters || 0, lang)} от локации.`
            : `You are ${formatDistanceLabel(result.distanceMeters || 0, lang)} away from the destination.`,
        'warning'
      );
    } else {
      setVerifiedPlaceId(null);
      onNotifyToast?.(
        lang === 'uz'
          ? 'Joylashuv ruxsati berilmadi. Havola orqali yangi oynada ochib ruxsat bering.'
          : lang === 'ru'
            ? 'Нет доступа к геолокации. Откройте приложение в новой вкладке.'
            : 'Location permission denied. Open in a new tab to grant location access.',
        'warning'
      );
    }
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImpPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImpressionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedImpPlace || !impText.trim() || isSubmittingImpression) return;
    if (!isLocationVerifiedForPlace) {
      void handleVerifyPlaceLocation();
      return;
    }
    onSubmitImpression({
      placeId: resolvedImpPlaceId,
      rating: impRating,
      valueForMoney: impValueScore,
      text: impText.trim(),
      photoUrl: impPhotoUrl || selectedImpPlace.image,
      authorName: impAuthor.trim() || undefined,
      originCountry: origin.names[lang],
      locationVerified: true,
      verifiedDistanceMeters: locResult?.distanceMeters,
    });
    setImpText('');
    setImpPhotoUrl('');
  };

  const selectedHotel = HOTELS.find((h) => h.id === plan.hotelId) || null;
  const currentTransport =
    origin.transportOptions.find((t) => t.id === plan.transportId) || null;
  const plannedPlacesCount = plan.dayPlaces.flat().length;
  const hasActiveTrip = Boolean(
    plan.hasPlan ||
      plannedPlacesCount > 0 ||
      selectedHotel ||
      currentTransport ||
      plan.tailorOrders.length > 0 ||
      (plan.addedOfferings?.length || 0) > 0
  );
  const totalPoints =
    Object.values(wallet.balancesBySource).reduce((a, b) => a + b, 0) +
    wallet.feedbackBonus;

  const activeDayIndex = Math.min(selectedEditDay, Math.max(0, plan.dayPlaces.length - 1));
  const activeDayStopIds = plan.dayPlaces[activeDayIndex] || [];

  const passText =
    passStatus === 'open'
      ? lang === 'uz'
        ? 'Oçiq'
        : lang === 'ru'
          ? 'Открыт'
          : 'Open'
      : passStatus === 'snow_warning'
        ? lang === 'uz'
          ? 'Qor ogohlantirişi'
          : lang === 'ru'
            ? 'Предупреждение'
            : 'Snow Warning'
        : lang === 'uz'
          ? 'Yopiq'
          : lang === 'ru'
            ? 'Закрыт'
            : 'Closed';

  const rainyOrSnowDays = weatherDays.filter(
    (d) => d.icon === 'rain' || d.icon === 'snow' || d.precipChance >= 35
  );

  const fmMode: ForceMajeureMode = plan.forceMajeureMode || 'none';

  const forceMajeureOptions: Array<{
    id: ForceMajeureMode;
    label: Record<Lang, string>;
  }> = [
    { id: 'none', label: { uz: 'Barqaror', en: 'Normal', ru: 'Штатно' } },
    { id: 'weather_storm', label: { uz: 'Ob-havo buzilşi', en: 'Storm/Rain', ru: 'Непогода' } },
    { id: 'road_closed', label: { uz: 'Yöl/Dovon yopilşi', en: 'Road Closed', ru: 'Закрыта дорога' } },
    { id: 'flight_delay', label: { uz: 'Reys keçiğişi', en: 'Flight Shift', ru: 'Сдвиг рейса' } },
    { id: 'price_surge', label: { uz: 'Narx özgarişi', en: 'Price Change', ru: 'Смена цен' } },
  ];

  // Computed live situational alerts displayed directly in Kabinet
  const situationalAlerts = useMemo(() => {
    const list: Array<{ id: string; title: string; detail: string; tone: 'warning' | 'info' }> = [];

    if (passStatus !== 'open' || fmMode === 'road_closed') {
      list.push({
        id: 'road_alert',
        tone: 'warning',
        title:
          lang === 'uz'
            ? 'Yöl va Qamçiq dovoni forj-majori'
            : lang === 'ru'
              ? 'Форс-мажор на дороге / перевале Камчик'
              : 'Road & Kamchik Pass Force Majeure',
        detail:
          lang === 'uz'
            ? 'Avtomobil yöllarida çeklov yoki qor/tuman xavfi mavjud. Tezyurar poyezdga ötiş va vaqtni qayta rejalashtiriş tavsiya etiladi.'
            : lang === 'ru'
              ? 'Возможны ограничения на трассе. Рекомендуется пересесть на поезд и скорректировать время.'
              : 'Road/pass restrictions active. Switch to express rail and adjust arrival timing.',
      });
    }

    if (rainyOrSnowDays.length > 0 || fmMode === 'weather_storm') {
      list.push({
        id: 'weather_alert',
        tone: 'warning',
        title:
          lang === 'uz'
            ? 'Ob-havo kutilmagan özgarişi'
            : lang === 'ru'
              ? 'Внезапное изменение погоды'
              : 'Unexpected Weather Alert',
        detail:
          lang === 'uz'
            ? `${Math.max(1, rainyOrSnowDays.length)} kun davomida yomğir/şomol ehtimoli bor. Oçiq boğlar örniga yopiq muzey, gul issiqxonasi va ustaxonalarga almaştirişingiz mumkin.`
            : lang === 'ru'
              ? `Ожидаются осадки (${Math.max(1, rainyOrSnowDays.length)} дн.). Рекомендуется заменить открытые парки на крытые музеи и мастерские.`
              : `Precipitation expected (${Math.max(1, rainyOrSnowDays.length)} day(s)). Consider swapping outdoor parks for indoor museums and craft workshops.`,
      });
    }

    if (fmMode === 'flight_delay') {
      list.push({
        id: 'flight_alert',
        tone: 'info',
        title:
          lang === 'uz'
            ? 'Reys yoki poyezd vaqti keçiğişi'
            : lang === 'ru'
              ? 'Задержка авиарейса или поезда'
              : 'Flight or Rail Delay Notice',
        detail:
          lang === 'uz'
            ? 'Keliş soati özgarşi sababli 1-kun başlaniş vaqtini suriş va keça töxtovini qisqartiriş mumkin.'
            : lang === 'ru'
              ? 'Из-за переноса прибытия можно сдвинуть старт 1-го дня и обновить расписание вручную или через Visit AI.'
              : 'Due to arrival delay, shift your Day 1 start hour manually below or ask Visit AI.',
      });
    }

    if (fmMode === 'price_surge' || (plan.manualAdjustmentUZS && plan.manualAdjustmentUZS !== 0)) {
      const deltaText = formatMoney(plan.manualAdjustmentUZS || 0, lang);
      list.push({
        id: 'price_alert',
        tone: 'info',
        title:
          lang === 'uz'
            ? 'Narx va tarif özgarişi qayd etildi'
            : lang === 'ru'
              ? 'Зафиксировано изменение цен'
              : 'Price & Tariff Adjustment Active',
        detail:
          lang === 'uz'
            ? `Mavsumiy tarif yoki kutilmagan xarajatlar (${deltaText}) qölda yoki AI orqali rejaga kiritilişi mumkin.`
            : lang === 'ru'
              ? `Сезонные изменения или доп. расходы (${deltaText}) можно редактировать вручную или через Visit AI.`
              : `Seasonal tariff shifts or extra costs (${deltaText}) can be edited manually or via Visit AI.`,
      });
    }

    return list;
  }, [fmMode, lang, passStatus, plan.manualAdjustmentUZS, rainyOrSnowDays.length]);

  const panelButtons: Array<{
    id: Exclude<CabinetPanelMode, 'overview'>;
    icon: React.ReactNode;
    label: Record<Lang, string>;
  }> = [
    {
      id: 'admin',
      icon: <ShieldCheck className="w-4 h-4" />,
      label: { uz: 'Admin paneli', en: 'Admin Panel', ru: 'Админ-панель' },
    },
    {
      id: 'biznes',
      icon: <Briefcase className="w-4 h-4" />,
      label: { uz: 'Biznes paneli', en: 'Business Panel', ru: 'Панель бизнеса' },
    },
    {
      id: 'monitoring',
      icon: <Activity className="w-4 h-4" />,
      label: { uz: 'Monitoring paneli', en: 'Monitoring Panel', ru: 'Панель мониторинга' },
    },
  ];

  // User requested order: Visit AI hamrohi -> Sayohat rejasi -> Kesişgan Keşbek -> Yöl va Shuttle -> Atelye va Keçki
  const orderedQuickCards: Array<{
    sec: SectionId;
    icon: React.ReactNode;
    label: Record<Lang, string>;
  }> = [
    {
      sec: 'agent',
      icon: <Bot className="w-5 h-5 text-[#0F766E]" />,
      label: { uz: 'Visit AI hamrohi', en: 'Visit AI Companion', ru: 'Помощник Visit AI' },
    },
    {
      sec: 'plan',
      icon: <Compass className="w-5 h-5 text-[#0F766E]" />,
      label: { uz: 'Sayohat rejasi', en: 'Trip Planner', ru: 'План поездки' },
    },
    {
      sec: 'keshbek',
      icon: <Coins className="w-5 h-5 text-[#0F766E]" />,
      label: { uz: 'Kesişgan Keşbek', en: 'Cashback QR', ru: 'Кешбэк QR' },
    },
    {
      sec: 'yol',
      icon: <Route className="w-5 h-5 text-[#0F766E]" />,
      label: { uz: 'Yöl va Shuttle', en: 'Road & Shuttle', ru: 'Маршрут и шаттл' },
    },
    {
      sec: 'buyurtma',
      icon: <Scissors className="w-5 h-5 text-[#0F766E]" />,
      label: { uz: 'Atelye va Keçki', en: 'Atelier & Evening', ru: 'Ателье и вечер' },
    },
  ];

  const effectiveTransportUSD = Math.round(
    (plan.transportPriceOverrideUZS != null
      ? plan.transportPriceOverrideUZS
      : currentTransport?.priceRoundTrip || 0) / USD_RATE
  );
  const effectiveHotelNightUSD = Math.round(
    (plan.hotelNightOverrideUZS != null
      ? plan.hotelNightOverrideUZS
      : selectedHotel?.pricePerNight || 0) / USD_RATE
  );
  const manualAdjustmentUSD = Math.round((plan.manualAdjustmentUZS || 0) / USD_RATE);

  const handleInlineChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineChatInput.trim() || isChatLoading) return;
    onSendChatMessage(inlineChatInput.trim());
    setInlineChatInput('');
  };

  return (
    <section className="space-y-8 pb-16">
      {/* Top Kabinet Header + Admin / Biznes / Monitoring Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-neutral-200/60 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
            <UserCheck className="w-4 h-4" />
            <span>
              {lang === 'uz'
                ? 'Şaxsiy kabinet va boşqaruv tizimi'
                : lang === 'ru'
                  ? 'Личный кабинет и управление'
                  : 'Cabinet & Management Workspace'}
            </span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-neutral-900 tracking-tight">
            {lang === 'uz' ? 'Kabinet' : lang === 'ru' ? 'Кабинет' : 'Cabinet'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {panelMode !== 'overview' && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setPanelMode('overview')}
              className="h-10 px-4 glass-subtle hover:bg-white/90 text-xs font-semibold text-neutral-700 rounded-lg cursor-pointer whitespace-nowrap"
            >
              {lang === 'uz'
                ? 'Turist kabineti'
                : lang === 'ru'
                  ? 'Кабинет туриста'
                  : 'Traveler Overview'}
            </motion.button>
          )}

          {panelButtons.map((btn) => {
            const active = panelMode === btn.id;
            return (
              <motion.button
                key={btn.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setPanelMode(active ? 'overview' : btn.id)}
                className={`h-10 px-4 text-xs font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-all ${
                  active
                    ? 'btn-liquid-primary ring-2 ring-[#0F766E]/25'
                    : 'glass-card hover:bg-white/90 text-neutral-800'
                }`}
              >
                {btn.icon}
                <span>{btn.label[lang]}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Panel Content */}
      <AnimatePresence mode="wait">
        {panelMode === 'admin' && (
          <motion.div
            key="panel-admin"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <AdminPanel
              lang={lang}
              passStatus={passStatus}
              shuttles={shuttles}
              feedbacks={feedbacks}
              impressions={impressions}
              aiInsights={aiInsightsByScope.admin}
              isLoadingAIInsights={aiInsightsLoadingScope === 'admin'}
              pool={pool}
              stats={stats}
              onChangePassStatus={onChangePassStatus}
              onMarkIssueFixed={onMarkIssueFixed}
              onRequestAIInsights={() => onRequestAIInsights('admin')}
            />
          </motion.div>
        )}

        {panelMode === 'biznes' && (
          <motion.div
            key="panel-biznes"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <BusinessPanel
              lang={lang}
              feedbacks={feedbacks}
              impressions={impressions}
              aiInsights={aiInsightsByScope.business}
              isLoadingAIInsights={aiInsightsLoadingScope === 'business'}
              pool={pool}
              plan={plan}
              origin={origin}
              bizSalesCounts={bizSalesCounts}
              cashbackRequests={cashbackRequests}
              onRecordBizSale={onRecordBizSale}
              onSendCashbackRequest={onSendCashbackRequest}
              onRespondCashbackRequest={onRespondCashbackRequest}
              onMarkIssueFixed={onMarkIssueFixed}
              onRequestAIInsights={(bizId) => onRequestAIInsights('business', bizId)}
            />
          </motion.div>
        )}

        {panelMode === 'monitoring' && (
          <motion.div
            key="panel-monitoring"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <HokimlikSection
              lang={lang}
              initialTab="hokimlik"
              hideTabs
              stats={stats}
              passStatus={passStatus}
              feedbacks={feedbacks}
              impressions={impressions}
              aiInsights={aiInsightsByScope.monitoring}
              isLoadingAIInsights={aiInsightsLoadingScope === 'monitoring'}
              pool={pool}
              plan={plan}
              origin={origin}
              bizSalesCounts={bizSalesCounts}
              cashbackRequests={cashbackRequests}
              onRecordBizSale={onRecordBizSale}
              onSendCashbackRequest={onSendCashbackRequest}
              onRespondCashbackRequest={onRespondCashbackRequest}
              onMarkIssueFixed={onMarkIssueFixed}
              onRequestAIInsights={() => onRequestAIInsights('monitoring')}
            />
          </motion.div>
        )}

        {panelMode === 'overview' && (
          <motion.div
            key="panel-overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            {/* 1. Ordered Quick Action Modules: Visit AI hamrohi -> Sayohat rejasi -> Kesişgan Keşbek -> Yöl va Shuttle -> Atelye va Keçki */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {orderedQuickCards.map((card) => (
                <motion.button
                  key={card.sec}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigate(card.sec)}
                  className="glass-card rounded-2xl p-5 text-left flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform cursor-pointer"
                >
                  {card.icon}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-neutral-900">
                      {card.label[lang]}
                    </span>
                    <ArrowRight className="w-4 h-4 text-neutral-400" />
                  </div>
                </motion.button>
              ))}
            </div>

            {/* 2. Live Summary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="glass-card rounded-2xl p-5 space-y-1">
                <div className="text-xs text-neutral-500">
                  {lang === 'uz'
                    ? 'Joriy sayohat rejasi'
                    : lang === 'ru'
                      ? 'Текущий план'
                      : 'Active Trip'}
                </div>
                <div className="text-lg font-semibold text-neutral-900">
                  {hasActiveTrip
                    ? `${origin.names[lang]} → Namangan`
                    : lang === 'uz'
                      ? 'Belgilanmagan (0)'
                      : lang === 'ru'
                        ? 'Не задан (0)'
                        : 'Not planned (0)'}
                </div>
                <div className="text-xs text-neutral-600 tabular-nums">
                  {hasActiveTrip ? (
                    <>
                      {plan.startDate} · {plan.days === 0.5 ? '0.5' : plan.days}{' '}
                      {lang === 'uz' ? 'kun' : lang === 'ru' ? 'дн.' : 'days'} ·{' '}
                      {plannedPlacesCount}{' '}
                      {lang === 'uz' ? 'manzil' : lang === 'ru' ? 'мест' : 'stops'} ·{' '}
                      {formatMoney(breakdown.totalCost, lang)}
                    </>
                  ) : (
                    <>
                      0 {lang === 'uz' ? 'kun' : lang === 'ru' ? 'дн.' : 'days'} · 0{' '}
                      {lang === 'uz' ? 'manzil' : lang === 'ru' ? 'мест' : 'stops'} ·{' '}
                      {formatMoney(0, lang)}
                    </>
                  )}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 space-y-1">
                <div className="text-xs text-neutral-500">
                  {lang === 'uz'
                    ? 'Keşbek hamyoni'
                    : lang === 'ru'
                      ? 'Кошелёк кешбэка'
                      : 'Cashback Wallet'}
                </div>
                <div className="font-mono-tabular text-2xl font-bold text-[#0F766E]">
                  {formatMoney(totalPoints, lang)}
                </div>
                <div className="text-xs text-neutral-600">
                  {wallet.history.length}{' '}
                  {lang === 'uz' ? 'ta operatsiya' : lang === 'ru' ? 'операций' : 'transactions'}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 space-y-1">
                <div className="text-xs text-neutral-500">
                  {lang === 'uz'
                    ? 'Mehmonxona va atelye'
                    : lang === 'ru'
                      ? 'Отель и ателье'
                      : 'Hotel & Atelier'}
                </div>
                <div className="text-base font-semibold text-neutral-900 truncate">
                  {selectedHotel
                    ? selectedHotel.name[lang]
                    : lang === 'uz'
                      ? 'Tanlanmagan'
                      : lang === 'ru'
                        ? 'Не выбрано'
                        : 'Not selected'}
                </div>
                <div className="text-xs text-neutral-600 tabular-nums">
                  {lang === 'uz'
                    ? `Atelye buyurtmalari: ${plan.tailorOrders.length}`
                    : lang === 'ru'
                      ? `Заказов в ателье: ${plan.tailorOrders.length}`
                      : `Atelier orders: ${plan.tailorOrders.length}`}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 space-y-1">
                <div className="text-xs text-neutral-500">
                  {lang === 'uz'
                    ? 'Qamçiq dovoni'
                    : lang === 'ru'
                      ? 'Перевал Камчик'
                      : 'Kamchik Pass'}
                </div>
                <div className="text-lg font-semibold text-neutral-900">{passText}</div>
                <div className="text-xs text-neutral-600 tabular-nums">
                  {lang === 'uz'
                    ? `Taʼsurotlar: ${touristImpressions.length}`
                    : lang === 'ru'
                      ? `Впечатлений: ${touristImpressions.length}`
                      : `Impressions: ${touristImpressions.length}`}
                </div>
              </div>
            </div>

            {/* 3. Force Majeure, Weather, Road & Unexpected Price Change Alerts */}
            <div className="glass-card rounded-2xl p-6 space-y-4 border border-amber-200/70">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-neutral-200/50 pb-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-base font-semibold text-neutral-900">
                      {lang === 'uz'
                        ? 'Ob-havo, yöl, forj-major va kutilmagan özgarişlar nazorati'
                        : lang === 'ru'
                          ? 'Оповещения о погоде, дорогах, форс-мажорах и ценах'
                          : 'Weather, Road, Force Majeure & Unexpected Change Alerts'}
                    </h2>
                    <p className="text-xs text-neutral-600 mt-0.5">
                      {lang === 'uz'
                        ? 'Kutilmagan vaziyatda ogohlantirişlar şu yerda körinadi — özingiz qölda yoki Visit AI bilan tahrirlaşingiz mumkin.'
                        : lang === 'ru'
                          ? 'Все срочные изменения отображаются здесь — вы можете править маршрут и цены вручную или через Visit AI.'
                          : 'Unexpected disruptions appear here — edit schedule and prices manually below or via Visit AI.'}
                    </p>
                  </div>
                </div>

                {/* Quick Situational Test Switcher */}
                <div className="flex flex-wrap items-center gap-1 p-1 glass-well rounded-xl">
                  {forceMajeureOptions.map((opt) => {
                    const active = fmMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdatePlanFields({ forceMajeureMode: opt.id })}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white text-neutral-900 shadow-xs'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        {opt.label[lang]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {situationalAlerts.length === 0 ? (
                <div className="glass-subtle rounded-xl p-4 flex items-center justify-between gap-3 text-xs text-emerald-900">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                    <span>
                      {lang === 'uz'
                        ? 'Hozirça ob-havo, Qamçiq dovoni va narxlar barqaror. Yuqoridan forj-major ssenariylarini sinab körişingiz ham mumkin.'
                        : lang === 'ru'
                          ? 'Погода, перевал Камчик и тарифы стабильны. Вы можете протестировать форс-мажорные сценарии выше.'
                          : 'Weather, Kamchik Pass, and rates are currently normal. Test force-majeure scenarios above anytime.'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {situationalAlerts.map((al) => (
                    <div
                      key={al.id}
                      className={`rounded-xl p-4 text-xs space-y-1.5 border ${
                        al.tone === 'warning'
                          ? 'bg-amber-50/90 border-amber-200 text-amber-950'
                          : 'glass-subtle border-white/80 text-neutral-900'
                      }`}
                    >
                      <div className="font-semibold flex items-center gap-1.5">
                        {al.tone === 'warning' ? (
                          <CloudRain className="w-4 h-4 text-amber-700 shrink-0" />
                        ) : (
                          <DollarSign className="w-4 h-4 text-[#0F766E] shrink-0" />
                        )}
                        <span>{al.title}</span>
                      </div>
                      <p className="leading-relaxed opacity-90">{al.detail}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* 1-click force-majeure recovery buttons */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                {origin.transportOptions.some((t) => t.id.includes('rail')) && (
                  <button
                    type="button"
                    onClick={() => {
                      const rail = origin.transportOptions.find((t) => t.id.includes('rail'));
                      if (rail) {
                        onUpdatePlanFields({ transportId: rail.id });
                        onNotifyToast?.(
                          lang === 'uz'
                            ? 'Transport poyezdga ötkazildi.'
                            : lang === 'ru'
                              ? 'Транспорт переключён на поезд.'
                              : 'Switched transport to rail.',
                          'success'
                        );
                      }
                    }}
                    className="h-9 px-3.5 glass-subtle hover:bg-white/90 rounded-lg text-xs font-semibold text-neutral-800 cursor-pointer"
                  >
                    {lang === 'uz'
                      ? 'Yöl forj-majorida poyezdga ötiş'
                      : lang === 'ru'
                        ? 'Переключиться на поезд'
                        : 'Switch to Rail (Safe Route)'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onSwapOutdoorToIndoor}
                  className="h-9 px-3.5 glass-subtle hover:bg-white/90 rounded-lg text-xs font-semibold text-neutral-800 cursor-pointer"
                >
                  {lang === 'uz'
                    ? 'Ob-havo uçun yopiq joylarga almaştiriş'
                    : lang === 'ru'
                      ? 'Заменить на крытые места (погода)'
                      : 'Swap Outdoor Spots to Indoor'}
                </button>
              </div>
            </div>

            {/* 4. Split Workspace: Manual Itinerary & Price Editor + Visit AI Plan-Editor & Voice Chat */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT: Manual Plan & Price Change Editor */}
              <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/50 pb-3">
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-5 h-5 text-[#0F766E]" />
                    <h2 className="text-base font-semibold text-neutral-900">
                      {lang === 'uz'
                        ? 'Sayohat rejasi va narx özgarişlarini qölda tahrirlaş'
                        : lang === 'ru'
                          ? 'Ручное редактирование плана и цен'
                          : 'Manual Itinerary & Price Editor'}
                    </h2>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-[#0F766E]">
                    {lang === 'uz' ? 'Jami:' : lang === 'ru' ? 'Итого:' : 'Total:'}{' '}
                    {formatMoney(breakdown.totalCost, lang)}
                  </span>
                </div>

                {/* Core Trip Parameters */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-neutral-600">
                      {lang === 'uz' ? 'Davomiyligi' : lang === 'ru' ? 'Дни' : 'Duration'}
                    </label>
                    <select
                      value={plan.days}
                      onChange={(e) => onUpdatePlanFields({ days: Number(e.target.value) })}
                      className="w-full h-10 px-3 text-xs glass-input rounded-lg text-neutral-900"
                    >
                      <option value={0.5}>
                        {lang === 'uz' ? '0.5 kun (5 soat)' : lang === 'ru' ? '0.5 дня (5 ч)' : '0.5 day (5h)'}
                      </option>
                      {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                        <option key={d} value={d}>
                          {d} {lang === 'uz' ? 'kun' : lang === 'ru' ? 'дн.' : 'days'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-neutral-600">
                      {lang === 'uz' ? 'Keliş soati' : lang === 'ru' ? 'Прибытие' : 'Arrival'}
                    </label>
                    <select
                      value={plan.arrivalTime || '10:00'}
                      onChange={(e) => onUpdatePlanFields({ arrivalTime: e.target.value })}
                      className="w-full h-10 px-3 text-xs glass-input rounded-lg text-neutral-900"
                    >
                      {['07:00', '08:30', '10:00', '12:00', '14:00', '16:30'].map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-neutral-600">
                      {lang === 'uz' ? `Byudjet (${CURRENCY_LABEL[lang]})` : lang === 'ru' ? `Бюджет (${CURRENCY_LABEL[lang]})` : `Budget (${CURRENCY_LABEL[lang]})`}
                    </label>
                    <input
                      type="number"
                      min={20}
                      step={10}
                      value={Math.round(plan.budget / USD_RATE)}
                      onChange={(e) =>
                        onUpdatePlanFields({
                          budget: Math.max(20, Number(e.target.value) || 20) * USD_RATE,
                        })
                      }
                      className="w-full h-10 px-3 text-xs glass-input rounded-lg text-neutral-900 font-mono-tabular"
                    />
                  </div>
                </div>

                {/* Transport, Landing & Hotel selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-neutral-600">
                      {lang === 'uz' ? 'Kelish transporti' : lang === 'ru' ? 'Транспорт' : 'Travel Mode'}
                    </label>
                    <select
                      value={plan.transportId}
                      onChange={(e) => onUpdatePlanFields({ transportId: e.target.value })}
                      className="w-full h-10 px-3 text-xs glass-input rounded-lg text-neutral-900"
                    >
                      <option value="">
                        {lang === 'uz'
                          ? 'Tanlanmagan ($0)'
                          : lang === 'ru'
                            ? 'Не выбрано ($0)'
                            : 'Not selected ($0)'}
                      </option>
                      {origin.transportOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.providerLabel}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-neutral-600">
                      {lang === 'uz' ? 'Qöniş va şahar' : lang === 'ru' ? 'Прибытие / город' : 'Landing & Transit'}
                    </label>
                    <select
                      value={plan.landingHub}
                      onChange={(e) =>
                        onUpdatePlanFields({ landingHub: e.target.value as LandingHubId })
                      }
                      className="w-full h-10 px-3 text-xs glass-input rounded-lg text-neutral-900"
                    >
                      <option value="namangan_rail">
                        {lang === 'uz' ? 'Namangan vokzali' : lang === 'ru' ? 'Вокзал Наманган' : 'Namangan Rail'}
                      </option>
                      <option value="namangan_airport">
                        {lang === 'uz' ? 'Namangan aeroporti' : lang === 'ru' ? 'Аэропорт Наманган' : 'Namangan Airport'}
                      </option>
                      <option value="tashkent_transfer">
                        {lang === 'uz' ? 'Toşkent transfer' : lang === 'ru' ? 'Трансфер Ташкент' : 'Tashkent Transfer'}
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-neutral-600">
                      {lang === 'uz' ? 'Şahar içi yurış' : lang === 'ru' ? 'По городу' : 'City Transit'}
                    </label>
                    <select
                      value={plan.localTransitMode}
                      onChange={(e) =>
                        onUpdatePlanFields({ localTransitMode: e.target.value as LocalTransitMode })
                      }
                      className="w-full h-10 px-3 text-xs glass-input rounded-lg text-neutral-900"
                    >
                      <option value="bus">
                        {lang === 'uz' ? 'Şahar avtobusi' : lang === 'ru' ? 'Автобус' : 'City Bus'}
                      </option>
                      <option value="taxi">
                        {lang === 'uz' ? 'Taksi / Yandex' : lang === 'ru' ? 'Такси' : 'Taxi'}
                      </option>
                      <option value="walk">
                        {lang === 'uz' ? 'Piyoda' : lang === 'ru' ? 'Пешком' : 'Walking'}
                      </option>
                    </select>
                  </div>
                </div>

                {/* Price Change Controls ($ USD) */}
                <div className="glass-subtle rounded-xl p-4 space-y-3 border border-white/80">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-neutral-900">
                    <span className="inline-flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-[#0F766E]" />
                      {lang === 'uz'
                        ? 'Narx özgarişlarini kiritiş ($ USD)'
                        : lang === 'ru'
                          ? 'Ручная корректировка цен ($ USD)'
                          : 'Manual Price Adjustments ($ USD)'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePlanFields({
                          transportPriceOverrideUZS: null,
                          hotelNightOverrideUZS: null,
                          manualAdjustmentUZS: 0,
                          manualAdjustmentNote: '',
                        })
                      }
                      className="text-[11px] font-medium text-[#0F766E] hover:underline cursor-pointer"
                    >
                      {lang === 'uz' ? 'Asl narxga qaytariş' : lang === 'ru' ? 'Сбросить цены' : 'Reset prices'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[11px] text-neutral-600">
                        {lang === 'uz' ? 'Bilet narxi / kişı ($)' : lang === 'ru' ? 'Билет / чел ($)' : 'Ticket / person ($)'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={effectiveTransportUSD}
                        onChange={(e) =>
                          onUpdatePlanFields({
                            hasPlan: true,
                            transportPriceOverrideUZS: Math.max(0, Number(e.target.value) || 0) * USD_RATE,
                          })
                        }
                        className="w-full h-9 px-2.5 text-xs glass-input rounded-lg font-mono-tabular text-neutral-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] text-neutral-600">
                        {lang === 'uz' ? 'Mehmonxona / keça ($)' : lang === 'ru' ? 'Отель / ночь ($)' : 'Hotel / night ($)'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={effectiveHotelNightUSD}
                        onChange={(e) =>
                          onUpdatePlanFields({
                            hasPlan: true,
                            hotelNightOverrideUZS: Math.max(0, Number(e.target.value) || 0) * USD_RATE,
                          })
                        }
                        className="w-full h-9 px-2.5 text-xs glass-input rounded-lg font-mono-tabular text-neutral-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] text-neutral-600">
                        {lang === 'uz' ? 'Forj-major / qöşimça (+/- $)' : lang === 'ru' ? 'Доплата / скидка (+/- $)' : 'Extra / Surge (+/- $)'}
                      </label>
                      <input
                        type="number"
                        step={5}
                        value={manualAdjustmentUSD}
                        onChange={(e) =>
                          onUpdatePlanFields({
                            hasPlan: true,
                            manualAdjustmentUZS: (Number(e.target.value) || 0) * USD_RATE,
                          })
                        }
                        className="w-full h-9 px-2.5 text-xs glass-input rounded-lg font-mono-tabular text-neutral-900"
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    value={plan.manualAdjustmentNote || ''}
                    onChange={(e) => onUpdatePlanFields({ manualAdjustmentNote: e.target.value })}
                    placeholder={
                      lang === 'uz'
                        ? 'Narx özgarişi sababi (masalan: bayram tarifi, reys almashuvi, zaxira)...'
                        : lang === 'ru'
                          ? 'Причина изменения цены (например: праздничный тариф, смена рейса)...'
                          : 'Price change reason (e.g. holiday tariff, flight rebooking, buffer)...'
                    }
                    className="w-full h-9 px-3 text-xs glass-input rounded-lg text-neutral-900"
                  />
                </div>

                {/* Day-by-Day Stops Manual Editor */}
                <div className="space-y-3 border-t border-neutral-200/50 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-900">
                      {lang === 'uz'
                        ? 'Kunlik manzillarni qölda tahrirlaş:'
                        : lang === 'ru'
                          ? 'Ручное редактирование мест по дням:'
                          : 'Edit Places per Day:'}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {plan.dayPlaces.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedEditDay(idx)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                            activeDayIndex === idx
                              ? 'btn-liquid-primary'
                              : 'glass-subtle text-neutral-700 hover:bg-white/90'
                          }`}
                        >
                          {idx + 1}-{lang === 'uz' ? 'kun' : lang === 'ru' ? 'дн.' : 'Day'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {activeDayStopIds.length === 0 ? (
                      <span className="text-xs text-neutral-500">
                        {lang === 'uz' ? 'Bu kunga manzil tanlanmagan.' : lang === 'ru' ? 'Места не выбраны.' : 'No stops yet.'}
                      </span>
                    ) : (
                      activeDayStopIds.map((pid) => {
                        const pl = PLACES.find((p) => p.id === pid);
                        if (!pl) return null;
                        return (
                          <div
                            key={pid}
                            className="inline-flex items-center gap-1.5 text-xs bg-white/85 border border-neutral-200 rounded-lg px-2.5 py-1.5 text-neutral-800"
                          >
                            <span className="font-medium">{pl.name[lang]}</span>
                            <button
                              type="button"
                              onClick={() => onRemovePlaceFromDay(activeDayIndex, pid)}
                              className="text-neutral-400 hover:text-red-600 cursor-pointer"
                              aria-label="Remove stop"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap gap-2">
                    <select
                      value={addPlaceChoice}
                      onChange={(e) => setAddPlaceChoice(e.target.value)}
                      className="flex-1 h-9 px-3 text-xs glass-input rounded-lg text-neutral-900"
                    >
                      {PLACES.map((pl) => (
                        <option key={pl.id} value={pl.id}>
                          {pl.name[lang]} ({formatMoney(pl.price, lang)})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onAddPlaceToDay(activeDayIndex, addPlaceChoice)}
                      className="h-9 px-3.5 btn-liquid-primary text-xs font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{lang === 'uz' ? 'Qöşiş' : lang === 'ru' ? 'Добавить' : 'Add Stop'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT: Visit AI Plan-Editor Chat & Two-Way Voice Conversation */}
              <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4 flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/50 pb-3">
                  <div className="flex items-center gap-2">
                    <Bot className="w-5 h-5 text-[#0F766E]" />
                    <h2 className="text-base font-semibold text-neutral-900">
                      {lang === 'uz'
                        ? 'Visit AI: suhbat va ovozli tahrir'
                        : lang === 'ru'
                          ? 'Visit AI: чат и голосовая правка'
                          : 'Visit AI: Chat & Voice Editor'}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onToggleVoiceMode}
                      className={`h-8 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        isVoiceMode
                          ? 'bg-[#0F766E] text-white shadow-xs'
                          : 'glass-subtle text-[#0F766E] border border-[#0F766E]/25 hover:bg-white/90'
                      }`}
                    >
                      <Radio className={`w-3.5 h-3.5 ${isVoiceMode ? 'animate-pulse' : ''}`} />
                      <span>
                        {isVoiceMode
                          ? lang === 'uz'
                            ? 'Jonli suhbat: Yoqiq'
                            : lang === 'ru'
                              ? 'Голос. диалог: Вкл'
                              : 'Live Voice: On'
                          : lang === 'uz'
                            ? 'Jonli suhbat'
                            : lang === 'ru'
                              ? 'Голос. диалог'
                              : 'Live Voice'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (isSpeakingVoice) {
                          onStopSpeaking();
                        } else {
                          onToggleVoiceAutoSpeak();
                        }
                      }}
                      className={`h-8 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        voiceAutoSpeak
                          ? 'bg-emerald-50 text-[#0F766E] border border-emerald-200'
                          : 'glass-subtle text-neutral-600'
                      }`}
                    >
                      {voiceAutoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                      <span className="hidden sm:inline">
                        {voiceAutoSpeak
                          ? lang === 'uz'
                            ? 'Ovozli javob: Yoqiq'
                            : lang === 'ru'
                              ? 'Озвучка: Вкл'
                              : 'Voice Reply: On'
                          : lang === 'uz'
                            ? 'Ovozli javob: Öçiq'
                            : lang === 'ru'
                              ? 'Озвучка: Выкл'
                              : 'Voice Reply: Off'}
                      </span>
                    </button>
                  </div>
                </div>

                {voiceState !== 'idle' && (
                  <div className="rounded-xl px-3 py-2 bg-emerald-50/80 border border-emerald-200/70 flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          voiceState === 'hearing'
                            ? 'bg-red-500 animate-ping'
                            : voiceState === 'speaking'
                              ? 'bg-teal-600 animate-pulse'
                              : voiceState === 'thinking'
                                ? 'bg-amber-500 animate-pulse'
                                : 'bg-emerald-600 animate-pulse'
                        }`}
                      />
                      <span className="font-semibold text-neutral-800 truncate">
                        {voiceState === 'listening'
                          ? lang === 'uz'
                            ? 'Tinglamoqda... Gapiravering'
                            : lang === 'ru'
                              ? 'Слушаю... Говорите'
                              : 'Listening... Speak now'
                          : voiceState === 'hearing'
                            ? lang === 'uz'
                              ? 'Sizni eşitmoqdaman...'
                              : lang === 'ru'
                                ? 'Слышу вас...'
                                : 'Hearing you...'
                            : voiceState === 'thinking'
                              ? lang === 'uz'
                                ? 'Tahlil qilinmoqda...'
                                : lang === 'ru'
                                  ? 'Обрабатываю...'
                                  : 'Processing...'
                              : isVoiceMode
                                ? lang === 'uz'
                                  ? 'AI gapirmoqda — gapirsangiz töxtaydi'
                                  : lang === 'ru'
                                    ? 'ИИ говорит — перебейте голосом'
                                    : 'AI speaking — speak to interrupt'
                                : lang === 'uz'
                                  ? 'AI gapirmoqda...'
                                  : lang === 'ru'
                                    ? 'ИИ говорит...'
                                    : 'AI speaking...'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isVoiceMode && (
                        <div className="w-12 h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0F766E] transition-all duration-75"
                            style={{ width: `${Math.max(8, micLevel)}%` }}
                          />
                        </div>
                      )}
                      {isSpeakingVoice && (
                        <button
                          type="button"
                          onClick={onStopSpeaking}
                          className="px-2 py-0.5 rounded bg-white border border-neutral-200 text-[10px] font-semibold text-neutral-800 cursor-pointer"
                        >
                          {lang === 'uz' ? 'Töxtatiş' : lang === 'ru' ? 'Стоп' : 'Stop'}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {micPermissionBlocked && (
                  <div className="rounded-xl px-3 py-2 bg-amber-50/90 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-950">
                    <span>
                      {lang === 'uz'
                        ? 'Mikrofon ruxsati ushbu oynada bloklangan. Ruxsat beriş uçun alohida oynada oçing:'
                        : lang === 'ru'
                          ? 'Микрофон заблокирован во фрейме. Откройте в новой вкладке для разрешения:'
                          : 'Microphone permission is blocked in this frame. Open in a new tab:'}
                    </span>
                    <a
                      href={typeof window !== 'undefined' ? window.location.href : '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#0F766E] underline"
                    >
                      <span>
                        {lang === 'uz'
                          ? 'Ruxsat beriş uçun oçiş'
                          : lang === 'ru'
                            ? 'Открыть и разрешить'
                            : 'Open to allow mic'}
                      </span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                {/* Quick AI Edit Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    {
                      uz: 'Ob-havo yomon — yopiq joylarga almaştir',
                      en: 'Bad weather — swap to indoor places',
                      ru: 'Плохая погода — замени на крытые места',
                    },
                    {
                      uz: 'Dovon xavfi bor — poyezdga öt va +$20 qöş',
                      en: 'Pass alert — switch to rail and add +$20 buffer',
                      ru: 'Перевал закрыт — перейди на поезд и добавь +$20',
                    },
                    {
                      uz: 'Çust piçoq ustalarini rejaga qöş',
                      en: 'Add Chust knife forge to my plan',
                      ru: 'Добавь в план кузницу Чуста',
                    },
                  ].map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={isChatLoading}
                      onClick={() => onSendChatMessage(prompt[agentLang])}
                      className="text-[11px] px-2.5 py-1 rounded-lg glass-subtle hover:bg-white/90 text-neutral-800 font-medium cursor-pointer disabled:opacity-50"
                    >
                      {prompt[lang]}
                    </button>
                  ))}
                </div>

                {/* Messages feed */}
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {chatMessages.slice(-6).map((msg) => {
                    const isUser = msg.sender === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
                      >
                        <div
                          className={`max-w-[92%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                            isUser
                              ? 'btn-liquid-primary'
                              : msg.error
                                ? 'bg-red-50 text-red-900 border border-red-200'
                                : 'glass-subtle text-neutral-900'
                          }`}
                        >
                          <div>{msg.text}</div>
                          {msg.appliedPlanSummary && (
                            <div className="mt-1.5 pt-1.5 border-t border-neutral-200/60 text-[11px] font-semibold text-[#0F766E]">
                              ✓ {msg.appliedPlanSummary}
                            </div>
                          )}
                        </div>
                        {!isUser && !msg.error && (
                          <button
                            type="button"
                            onClick={() => onSpeakMessage(msg.text, agentLang)}
                            className="text-[11px] text-[#0F766E] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>
                              {lang === 'uz' ? 'Tinglaş' : lang === 'ru' ? 'Озвучить' : 'Listen'}
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {isChatLoading && (
                    <div className="text-xs text-neutral-500">
                      {lang === 'uz'
                        ? 'Visit AI rejani yangilamoqda...'
                        : lang === 'ru'
                          ? 'Visit AI обновляет план...'
                          : 'Visit AI is updating plan...'}
                    </div>
                  )}
                </div>

                {/* Voice & Text Composer */}
                <form onSubmit={handleInlineChatSubmit} className="space-y-2 pt-2 border-t border-neutral-200/50">
                  <div className="flex items-center gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={onToggleVoiceRecording}
                      disabled={isChatTranscribing || isChatLoading}
                      className={`h-10 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                        isChatRecording || voiceState === 'hearing'
                          ? 'bg-red-600 text-white animate-pulse'
                          : isVoiceMode
                            ? 'bg-emerald-600 text-white'
                            : 'glass-subtle hover:bg-white/90 text-[#0F766E] border border-[#0F766E]/25'
                      }`}
                    >
                      {isChatRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      <span>
                        {isChatRecording
                          ? lang === 'uz'
                            ? 'Töxtatiş'
                            : lang === 'ru'
                              ? 'Стоп'
                              : 'Stop'
                          : isChatTranscribing
                            ? lang === 'uz'
                              ? 'Eşitilmoqda...'
                              : lang === 'ru'
                                ? 'Распознавание...'
                                : 'Listening...'
                            : voiceState === 'listening'
                              ? lang === 'uz'
                                ? 'Tinglamoqda...'
                                : lang === 'ru'
                                  ? 'Слушаю...'
                                  : 'Listening...'
                              : lang === 'uz'
                                ? 'Ovoz bilan'
                                : lang === 'ru'
                                  ? 'Голосом'
                                  : 'Speak'}
                      </span>
                    </motion.button>

                    <input
                      type="text"
                      value={inlineChatInput}
                      onChange={(e) => setInlineChatInput(e.target.value)}
                      placeholder={
                        lang === 'uz'
                          ? 'Rejani özgartirişni yozing yoki ayting...'
                          : lang === 'ru'
                            ? 'Напишите или скажите правку к плану...'
                            : 'Type or speak a plan edit...'
                      }
                      className="flex-1 h-10 px-3 text-xs glass-input rounded-lg text-neutral-900"
                    />

                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.95 }}
                      disabled={isChatLoading || !inlineChatInput.trim()}
                      className="h-10 px-3.5 btn-liquid-primary disabled:opacity-50 rounded-lg inline-flex items-center justify-center cursor-pointer shrink-0"
                      aria-label="Send"
                    >
                      <Send className="w-4 h-4" />
                    </motion.button>
                  </div>
                </form>
              </div>
            </div>

            {/* 5. Tourist Impressions Uploader for Planned Itinerary Places */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleImpressionSubmit}
                className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 border-b border-neutral-200/50 pb-3">
                  <div className="flex items-center gap-2">
                    <Camera className="w-5 h-5 text-[#0F766E]" />
                    <h2 className="text-base font-semibold text-neutral-900">
                      {lang === 'uz'
                        ? 'Rejadagi joylar böyiça taʼsurot yuklaş'
                        : lang === 'ru'
                          ? 'Загрузить впечатление по местам плана'
                          : 'Upload Impression for Planned Places'}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-[#0F766E]">+$0.40 bonus</span>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-medium text-neutral-600">
                    {lang === 'uz'
                      ? 'Rejangizdagi manzillar:'
                      : lang === 'ru'
                        ? 'Места из вашего плана:'
                        : 'Your itinerary places:'}
                  </div>
                  {plannedPlacesList.length === 0 ? (
                    <div className="rounded-xl p-4 border border-dashed border-neutral-300/80 bg-white/60 space-y-2.5">
                      <p className="text-xs text-neutral-600 leading-relaxed">
                        {lang === 'uz'
                          ? 'Hali sayohat rejangizda belgilangan manzil yöq (0 ta). Avval sayohat rejasini tuzing yoki katalogdan manzillarni belgilang — şundan söng GPS orqali tasdiqlab taʼsurot qoldirişingiz mumkin.'
                          : lang === 'ru'
                            ? 'В вашем плане ещё нет выбранных мест (0). Сначала составьте план или отметьте места в каталоге.'
                            : 'No destinations in your plan yet (0). Generate a trip plan or add places from the catalog first.'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigate('plan')}
                          className="h-8 px-3 rounded-lg text-xs font-semibold btn-liquid-primary cursor-pointer"
                        >
                          {lang === 'uz'
                            ? 'Sayohat rejasini tuziş'
                            : lang === 'ru'
                              ? 'Составить план'
                              : 'Build Trip Plan'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('katalog')}
                          className="h-8 px-3 rounded-lg text-xs font-semibold glass-subtle text-neutral-800 hover:bg-white/90 cursor-pointer"
                        >
                          {lang === 'uz'
                            ? 'Katalogdan tanlaş'
                            : lang === 'ru'
                              ? 'Выбрать в каталоге'
                              : 'Pick from Catalog'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        {plannedPlacesList.map((pl) => {
                          const active = resolvedImpPlaceId === pl.id;
                          return (
                            <button
                              key={pl.id}
                              type="button"
                              onClick={() => handleSelectImpPlace(pl.id)}
                              className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'btn-liquid-primary'
                                  : 'glass-subtle text-neutral-700 hover:bg-white/90'
                              }`}
                            >
                              {pl.name[lang]}
                            </button>
                          );
                        })}
                      </div>
                      <select
                        value={resolvedImpPlaceId}
                        onChange={(e) => handleSelectImpPlace(e.target.value)}
                        className="w-full h-10 px-3 text-xs glass-input rounded-lg text-neutral-900"
                      >
                        {plannedPlacesList.map((pl) => (
                          <option key={pl.id} value={pl.id}>
                            ✓ {pl.name[lang]} ({pl.area[lang]}) — {lang === 'uz' ? 'AI rejasida' : lang === 'ru' ? 'В AI-плане' : 'In AI Plan'}
                          </option>
                        ))}
                      </select>
                    </>
                  )}

                  {/* GPS Location Permission & Visit Verification Card */}
                  <div className="rounded-xl p-3.5 border border-neutral-200/70 bg-white/70 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-neutral-900">
                        <MapPin className="w-4 h-4 text-[#0F766E] shrink-0" />
                        <span>
                          {lang === 'uz'
                            ? 'AI reja böyiça joylashuv tasdiqlovi (GPS)'
                            : lang === 'ru'
                              ? 'Подтверждение посещения по геолокации (GPS)'
                              : 'AI Plan Visit Verification via GPS'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleVerifyPlaceLocation()}
                        disabled={locStatus === 'checking' || !isSelectedPlaceInPlan}
                        className="h-8 px-3 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 bg-[#0F766E] text-white hover:bg-[#0D625B] disabled:opacity-50 cursor-pointer"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>
                          {locStatus === 'checking'
                            ? lang === 'uz'
                              ? 'Tekshirilmoqda...'
                              : lang === 'ru'
                                ? 'Проверка...'
                                : 'Checking...'
                            : isLocationVerifiedForPlace
                              ? lang === 'uz'
                                ? 'Qayta tekshiriş'
                                : lang === 'ru'
                                  ? 'Проверить снова'
                                  : 'Re-verify GPS'
                              : lang === 'uz'
                                ? 'Joylashuvga ruxsat beriş'
                                : lang === 'ru'
                                  ? 'Разрешить геолокацию'
                                  : 'Verify My Location'}
                        </span>
                      </button>
                    </div>

                    <div className="text-[11px] leading-relaxed">
                      {!isSelectedPlaceInPlan || !selectedImpPlace ? (
                        <span className="text-amber-800">
                          {lang === 'uz'
                            ? 'Faqat AI sayohat rejangizga kiritilgan manzilga borganda izoh qoldiriş mumkin.'
                            : lang === 'ru'
                              ? 'Отзыв доступен только после посещения мест из вашего AI-плана.'
                              : 'Reviews are unlocked only for places in your active AI trip plan.'}
                        </span>
                      ) : isLocationVerifiedForPlace ? (
                        <span className="text-emerald-800 font-medium">
                          ✓{' '}
                          {lang === 'uz'
                            ? `Tashrif tasdiqlandi (${formatDistanceLabel(locResult?.distanceMeters || 0, lang)} masofada). Endi izoh qoldirişingiz mumkin.`
                            : lang === 'ru'
                              ? `Посещение подтверждено (в ${formatDistanceLabel(locResult?.distanceMeters || 0, lang)}). Теперь можно оставить отзыв.`
                              : `Visit verified (${formatDistanceLabel(locResult?.distanceMeters || 0, lang)} away). You can now submit your review.`}
                        </span>
                      ) : locStatus === 'too_far' ? (
                        <span className="text-amber-900">
                          {lang === 'uz'
                            ? `Siz manzildan ${formatDistanceLabel(locResult?.distanceMeters || 0, lang)} uzoqdasiz. Izoh qoldiriş uçun «${selectedImpPlace.name.uz}» hududiga (3 km içida) borgan bölişingiz kerak.`
                            : lang === 'ru'
                              ? `Вы в ${formatDistanceLabel(locResult?.distanceMeters || 0, lang)} от цели. Для отзыва нужно находиться в радиусе 3 км от «${selectedImpPlace.name.ru}».`
                              : `You are ${formatDistanceLabel(locResult?.distanceMeters || 0, lang)} away. Visit within 3 km of "${selectedImpPlace.name.en}" to unlock reviews.`}
                        </span>
                      ) : locStatus === 'permission_denied' || locStatus === 'unavailable' ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 text-amber-950">
                          <span>
                            {lang === 'uz'
                              ? 'Joylashuv ruxsati berilmadi yoki bloklangan. Ruxsat beriş uçun alohida oynada oçing:'
                              : lang === 'ru'
                                ? 'Доступ к геолокации отклонён. Откройте в отдельной вкладке:'
                                : 'Location permission denied or blocked. Open in a new tab to grant access:'}
                          </span>
                          <a
                            href={typeof window !== 'undefined' ? window.location.href : '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#0F766E] underline"
                          >
                            <span>
                              {lang === 'uz'
                                ? 'Joylashuvga ruxsat beriş'
                                : lang === 'ru'
                                  ? 'Открыть и разрешить'
                                  : 'Open to allow GPS'}
                            </span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ) : (
                        <span className="text-neutral-600">
                          {lang === 'uz'
                            ? `AI «${selectedImpPlace.name.uz}» manziliga borganingizni GPS joylashuv ruxsati orqali tasdiqlagandan söng izoh yuboriş oçiladi.`
                            : lang === 'ru'
                              ? `После подтверждения вашего визита в «${selectedImpPlace.name.ru}» по GPS откроется отправка отзыва.`
                              : `Grant GPS location permission so AI verifies you visited "${selectedImpPlace.name.en}" before submitting.`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-neutral-600">
                      {lang === 'uz'
                        ? 'Umumiy baho (1–5)'
                        : lang === 'ru'
                          ? 'Общая оценка (1–5)'
                          : 'Rating (1–5)'}
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setImpRating(n)}
                          className="p-1 cursor-pointer"
                          aria-label={`Rate ${n}`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              n <= impRating ? 'fill-amber-500 text-amber-500' : 'text-neutral-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-neutral-600">
                      {lang === 'uz'
                        ? 'Xarajatga arzidimi? (1–5)'
                        : lang === 'ru'
                          ? 'Оправдало затраты? (1–5)'
                          : 'Value for Money (1–5)'}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setImpValueScore(n)}
                          className={`w-8 h-8 rounded-lg text-xs font-mono-tabular font-semibold cursor-pointer ${
                            impValueScore === n
                              ? 'bg-[#0F766E] text-white'
                              : 'glass-subtle text-neutral-700 hover:bg-white/90'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={impAuthor}
                    onChange={(e) => setImpAuthor(e.target.value)}
                    placeholder={
                      lang === 'uz'
                        ? 'Ismingiz (ixtiyoriy)'
                        : lang === 'ru'
                          ? 'Ваше имя (необязательно)'
                          : 'Your name (optional)'
                    }
                    className="h-10 px-3 text-xs glass-input rounded-lg text-neutral-900"
                  />
                  <label className="h-10 px-3 glass-subtle hover:bg-white/90 rounded-lg text-xs font-medium text-neutral-700 inline-flex items-center justify-center gap-2 cursor-pointer">
                    <ImagePlus className="w-4 h-4 text-[#0F766E]" />
                    <span className="truncate">
                      {impPhotoUrl
                        ? lang === 'uz'
                          ? 'Rasm tanlandi ✓'
                          : lang === 'ru'
                            ? 'Фото выбрано ✓'
                            : 'Photo attached ✓'
                        : lang === 'uz'
                          ? 'Sayohat rasmini yuklaş'
                          : lang === 'ru'
                            ? 'Загрузить фото'
                            : 'Upload trip photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <textarea
                  rows={3}
                  value={impText}
                  onChange={(e) => setImpText(e.target.value)}
                  placeholder={
                    lang === 'uz'
                      ? 'Taʼsurotingizni yozing: nima yoqdi, narxi va sifati qanday böldi, qanday kamçilik kördingiz?'
                      : lang === 'ru'
                        ? 'Опишите впечатления: что понравилось, оправдала ли цена ожидания, какие есть замечания?'
                        : 'Share your impression: what stood out, value for money, and any improvements...'
                  }
                  className="w-full p-3 text-xs glass-input rounded-xl text-neutral-900 resize-none"
                />

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  disabled={
                    isSubmittingImpression ||
                    !impText.trim() ||
                    !isLocationVerifiedForPlace
                  }
                  className="w-full h-11 px-4 btn-liquid-primary disabled:opacity-55 text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isSubmittingImpression
                      ? lang === 'uz'
                        ? 'AI tahlil qilmoqda...'
                        : lang === 'ru'
                          ? 'AI анализирует...'
                          : 'Analyzing with AI...'
                      : !isLocationVerifiedForPlace
                        ? lang === 'uz'
                          ? 'Avval joylashuvni GPS orqali tasdiqlang'
                          : lang === 'ru'
                            ? 'Сначала подтвердите локацию по GPS'
                            : 'Verify GPS Location First to Submit'
                        : lang === 'uz'
                          ? 'Taʼsurotni yuklaş va AI tahlili'
                          : lang === 'ru'
                            ? 'Опубликовать впечатление и AI-анализ'
                            : 'Upload Impression & AI Analysis'}
                  </span>
                </motion.button>
              </form>

              {/* Recent Impressions & AI Verdict Feed */}
              <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-neutral-200/50 pb-3">
                  <h2 className="text-base font-semibold text-neutral-900">
                    {lang === 'uz'
                      ? 'Yuklangan taʼsurotlar va AI xulosasi'
                      : lang === 'ru'
                        ? 'Загруженные впечатления и вывод AI'
                        : 'Uploaded Impressions & AI Verdict'}
                  </h2>
                  <span className="font-mono-tabular text-xs text-neutral-500">
                    {touristImpressions.length}{' '}
                    {lang === 'uz' ? 'ta taʼsurot' : lang === 'ru' ? 'впечатл.' : 'entries'}
                  </span>
                </div>

                {touristImpressions.length === 0 ? (
                  <div className="glass-subtle rounded-xl p-5 text-center space-y-2 text-xs text-neutral-600">
                    <div className="font-semibold text-neutral-900">
                      {lang === 'uz'
                        ? 'Hali taʼsurot yuklanmagan (0)'
                        : lang === 'ru'
                          ? 'Впечатлений пока нет (0)'
                          : 'No impressions uploaded yet (0)'}
                    </div>
                    <p className="leading-relaxed">
                      {lang === 'uz'
                        ? 'Sayohat rejangizdagi manzillarga borganingizni GPS orqali tasdiqlab taʼsurot yozsangiz, şu yerda paydo böladi va +$0.40 bonus qöşiladi.'
                        : lang === 'ru'
                          ? 'Посетите места из вашего плана, подтвердите локацию по GPS и оставьте отзыв — он появится здесь с бонусом +$0.40.'
                          : 'Verify your GPS visit at a planned destination and submit an impression to see it appear here with a +$0.40 bonus.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
                    {touristImpressions.slice(0, 6).map((imp) => {
                      const place = PLACES.find((p) => p.id === imp.placeId);
                      return (
                        <div key={imp.id} className="glass-subtle rounded-xl p-3.5 space-y-1.5">
                          <div className="flex items-start gap-3">
                            {imp.photoUrl && (
                              <img
                                src={imp.photoUrl}
                                alt={place?.name[lang] || imp.placeId}
                                referrerPolicy="no-referrer"
                                className="w-14 h-14 rounded-lg object-cover shrink-0 border border-white/80"
                              />
                            )}
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-semibold text-neutral-900 truncate">
                                  {place?.name[lang] || imp.placeId}
                                </span>
                                <span className="font-mono-tabular text-[#0F766E] font-semibold">
                                  ★ {imp.rating} · {imp.valueForMoney}/5
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-500">
                                <span>
                                  {imp.authorName} · {imp.originCountry} · {imp.createdAt}
                                </span>
                                {imp.locationVerified && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                                    ✓ {lang === 'uz' ? 'GPS tasdiqlangan' : lang === 'ru' ? 'GPS подтверждён' : 'GPS verified'}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-neutral-800 leading-relaxed">{imp.text}</p>
                              <div className="text-[11px] text-[#0F766E]">AI: {imp.aiSummaryUz}</div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
