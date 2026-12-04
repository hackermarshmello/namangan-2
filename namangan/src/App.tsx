import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Briefcase, ChevronDown, Menu, ShieldCheck, User, X } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  AIInsightsResponse,
  AIPlanPatch,
  AppStats,
  CashbackPartnerRequest,
  ChatMessage,
  EveningEvent,
  FeedbackItem,
  Hotel,
  HotelWaiverReason,
  LandingHubId,
  Lang,
  NearbyOffering,
  PassStatus,
  Place,
  PlaceImpression,
  PlanState,
  PoolMap,
  SectionId,
  ShuttleDeparture,
  TailorProduct,
  ToastMessage,
  TransportOption,
  TransportWaiverReason,
  WalletState,
} from './types';
import {
  HOTELS,
  INITIAL_BIZ_SALES,
  INITIAL_CASHBACK_REQUESTS,
  INITIAL_FEEDBACKS,
  INITIAL_IMPRESSIONS,
  INITIAL_POOL,
  INITIAL_SHUTTLES,
  PARTNER_BUSINESSES,
  PLACES,
} from './data/catalog';
import { NAV_LABELS, TRANSPORT_NAMES, UI_TEXT, USD_RATE, formatMoney } from './data/i18n';
import { resolveOrigin } from './data/origins';
import { buildRuleBasedPlan, computePlanDetails, computeTripWeather } from './utils/planner';
import { analyzeFeedbackLocally } from './utils/feedbackFallback';
import { useVoiceAssistant } from './utils/voice';
import { HomeSection } from './components/HomeSection';
import { CatalogSection } from './components/CatalogSection';
import { PlannerSection } from './components/PlannerSection';
import { RoadSection } from './components/RoadSection';
import { OrdersSection } from './components/OrdersSection';
import { CashbackSection } from './components/CashbackSection';
import { AgentSection } from './components/AgentSection';
import { HokimlikSection } from './components/HokimlikSection';
import { BrandLogo, FlagIcon } from './components/BrandLogo';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { HistorySection } from './components/HistorySection';
import { CabinetPanelMode, CabinetSection } from './components/CabinetSection';
import {
  ConfirmModal,
  DownloadModal,
  HotelModal,
  PlaceDetailModal,
} from './components/Modals';

const NAV_SECTIONS: SectionId[] = [
  'home',
  'katalog',
  'imkoniyatlar',
  'tarix',
];

const ALL_VALID_SECTIONS: SectionId[] = [
  'home',
  'katalog',
  'imkoniyatlar',
  'tarix',
  'kabinet',
  'plan',
  'yol',
  'buyurtma',
  'keshbek',
  'agent',
  'hokimlik',
];

const LANG_OPTIONS: Array<{ code: Lang; short: string; label: string }> = [
  { code: 'uz', short: 'UZ', label: 'Özbek' },
  { code: 'ru', short: 'RU', label: 'Русский' },
  { code: 'en', short: 'ENG', label: 'English' },
];

function parseHashToSection(hash: string): { section: SectionId; hokimlikTab: 'hokimlik' | 'biznes' } {
  const clean = hash.replace(/^#/, '').toLowerCase();
  if (clean === 'biznes') return { section: 'hokimlik', hokimlikTab: 'biznes' };
  if ((ALL_VALID_SECTIONS as string[]).includes(clean)) {
    return { section: clean as SectionId, hokimlikTab: 'hokimlik' };
  }
  return { section: 'home', hokimlikTab: 'hokimlik' };
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem('visit_namangan_lang');
      if (saved === 'uz' || saved === 'en' || saved === 'ru') return saved;
    } catch {
      // ignore
    }
    return 'uz';
  });

  const [agentLang, setAgentLang] = useState<Lang>(lang);

  useEffect(() => {
    try {
      window.localStorage.setItem('visit_namangan_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const initialRoute = parseHashToSection(typeof window !== 'undefined' ? window.location.hash : '');
  const [activeSection, setActiveSection] = useState<SectionId>(initialRoute.section);
  const [hokimlikInitialTab, setHokimlikInitialTab] = useState<'hokimlik' | 'biznes'>(
    initialRoute.hokimlikTab
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [kabinetMenuOpen, setKabinetMenuOpen] = useState(false);
  const [kabinetPanelMode, setKabinetPanelMode] = useState<CabinetPanelMode>('overview');
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const kabinetMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langMenuRef.current && !langMenuRef.current.contains(target)) {
        setLangMenuOpen(false);
      }
      if (kabinetMenuRef.current && !kabinetMenuRef.current.contains(target)) {
        setKabinetMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setKabinetMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashToSection(window.location.hash);
      setActiveSection(parsed.section);
      setHokimlikInitialTab(parsed.hokimlikTab);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((section: SectionId) => {
    setActiveSection(section);
    if (section === 'hokimlik') {
      setHokimlikInitialTab('hokimlik');
    }
    setMobileNavOpen(false);
    setLangMenuOpen(false);
    setKabinetMenuOpen(false);
    const nextHash = section === 'home' ? '#home' : `#${section}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openKabinetPanel = useCallback(
    (mode: CabinetPanelMode) => {
      setKabinetPanelMode(mode);
      setKabinetMenuOpen(false);
      navigateTo('kabinet');
    },
    [navigateTo]
  );

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const [passStatus, setPassStatus] = useState<PassStatus>('open');
  const [shuttles, setShuttles] = useState<ShuttleDeparture[]>(INITIAL_SHUTTLES);
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [isPlanningAI, setIsPlanningAI] = useState(false);

  const [plan, setPlan] = useState<PlanState>(() => {
    const initialOrigin = resolveOrigin('Toshkent');
    return {
      hasPlan: false,
      originId: initialOrigin.id,
      originCustomName: initialOrigin.names.uz,
      startDate: '2026-05-15',
      arrivalTime: '10:00',
      days: 2,
      people: 2,
      budget: 2500000,
      travelStyle: 'tarixiy',
      interests: ['tarix', 'tabiat'],
      pace: 'balanced',
      dayPlaces: [],
      hotelId: '',
      transportId: '',
      landingHub: 'namangan_rail',
      excludeLandingTransfer: false,
      localTransitMode: 'bus',
      excludeHotelCost: false,
      hotelWaiverReason: 'none',
      breakfastIncluded: true,
      aiNote: '',
      usedFallbackPlanner: false,
      tailorOrders: [],
      addedOfferings: [],
      excludeTransportTicket: false,
      transportWaiverReason: 'none',
      excludedPlaceTicketIds: [],
    };
  });

  const resolvedOrigin = useMemo(
    () => resolveOrigin(plan.originCustomName, plan.originId),
    [plan.originCustomName, plan.originId]
  );

  const breakdown = useMemo(
    () => computePlanDetails(plan, resolvedOrigin),
    [plan, resolvedOrigin]
  );

  const weatherDays = useMemo(
    () => computeTripWeather(plan.startDate, Math.max(1, Math.ceil(plan.days))),
    [plan.startDate, plan.days]
  );

  const [bizSalesCounts, setBizSalesCounts] = useState<Record<string, number>>(INITIAL_BIZ_SALES);
  const [cashbackRequests, setCashbackRequests] = useState<CashbackPartnerRequest[]>(
    INITIAL_CASHBACK_REQUESTS
  );

  const approvedCashbackRules = useMemo(
    () => cashbackRequests.filter((r) => r.status === 'approved'),
    [cashbackRequests]
  );

  const addedPlaceIds = useMemo(
    () => Array.from(new Set(plan.dayPlaces.flat())),
    [plan.dayPlaces]
  );

  const addedOfferingIds = useMemo(
    () => (plan.addedOfferings || []).map((o) => o.id),
    [plan.addedOfferings]
  );

  const [wallet, setWallet] = useState<WalletState>({
    balancesBySource: {},
    feedbackBonus: 0,
    history: [],
  });

  const [pool, setPool] = useState<PoolMap>(INITIAL_POOL);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>(INITIAL_FEEDBACKS);
  const [impressions, setImpressions] = useState<PlaceImpression[]>(INITIAL_IMPRESSIONS);
  const [touristImpressionIds, setTouristImpressionIds] = useState<string[]>([]);
  const touristImpressions = useMemo(
    () => impressions.filter((imp) => touristImpressionIds.includes(imp.id)),
    [impressions, touristImpressionIds]
  );
  const [isSubmittingImpression, setIsSubmittingImpression] = useState(false);
  const [aiInsightsByScope, setAiInsightsByScope] = useState<
    Partial<Record<'admin' | 'monitoring' | 'business', AIInsightsResponse>>
  >({});
  const [aiInsightsLoadingScope, setAiInsightsLoadingScope] = useState<
    'admin' | 'monitoring' | 'business' | null
  >(null);
  const [stats, setStats] = useState<AppStats>({
    plans: 0,
    shuttleSeats: 0,
    tailorOrders: 0,
    eveningEvents: 0,
    feedbacks: 0,
  });

  const getWelcomeText = (l: Lang) =>
    l === 'uz'
      ? 'Assalomu alaykum! Men Visit AI — Namangan böyiça şaxsiy yöl körsatuvçi, gid, tarjimon, rejalashtiruvçi va tahlilçingizman. Şahar böylab keşbek, valyuta almaşinuvi, reys/ob-havo/yöl holati yoki bayram aksiyalari haqida istalgan tilda sörang.'
      : l === 'ru'
        ? 'Здравствуйте! Я Visit AI — ваш навигатор, гид, переводчик, планировщик и аналитик по Намангану. Спрашивайте о городском кешбэке, обмене валют, рейсах, погоде, дорогах и праздниках.'
        : 'Hello! I am Visit AI — your Namangan navigator, guide, translator, planner, and analyst. Ask about city-wide cashback, currency exchange, flights, weather, roads, or holiday offers.';

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'msg_welcome',
      sender: 'agent',
      text: getWelcomeText(lang),
      textUz: getWelcomeText('uz'),
      timestamp: new Date().toISOString(),
    },
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [voiceAutoSpeak, setVoiceAutoSpeak] = useState(false);

  const voiceTranscriptHandlerRef = useRef<(spoken: string) => void>(() => {});
  const voiceLiveTurnHandlerRef = useRef<(ev: { sender: 'user' | 'agent'; text: string }) => void>(() => {});
  const voiceErrorHandlerRef = useRef<(msg: string) => void>(() => {});
  const liveContextSummary = useMemo(() => {
    const daySummary =
      plan.dayPlaces.length > 0
        ? plan.dayPlaces
            .map((ids, idx) => {
              const names = ids
                .map((id) => PLACES.find((p) => p.id === id)?.name.uz || id)
                .join(', ');
              return `Kun ${idx + 1}: ${names}`;
            })
            .join(' | ')
        : 'Hali reja tuzilmagan';
    const hotelName = HOTELS.find((h) => h.id === plan.hotelId)?.name.uz || 'Tanlanmagan';
    const rules = approvedCashbackRules
      .map((r) => `${r.fromBizId} -> ${r.toBizId} (+${r.percent}%)`)
      .join('; ');
    return [
      `Origin: ${resolvedOrigin.names.uz}, Days: ${plan.days}, People: ${plan.people}, Budget: $${Math.round(plan.budget / USD_RATE)} USD, Hotel: ${hotelName}`,
      `Itinerary: ${daySummary}`,
      rules ? `Approved cashback rules: ${rules}` : '',
      `Catalog places: ${PLACES.map((p) => `${p.name.uz} (${p.area.uz}, $${(p.price / USD_RATE).toFixed(2)}, ${p.hours[0]}:00-${p.hours[1]}:00)`).join('; ')}`,
    ]
      .filter(Boolean)
      .join('\n');
  }, [approvedCashbackRules, plan, resolvedOrigin]);

  const {
    isRecording: isChatRecording,
    isTranscribing: isChatTranscribing,
    isSpeaking: isSpeakingVoice,
    isVoiceMode,
    voiceState,
    micLevel,
    micPermissionBlocked,
    toggleRecording: toggleChatVoiceRecording,
    toggleVoiceMode: rawToggleVoiceMode,
    speakText: speakVoiceText,
    stopSpeaking: stopVoiceSpeaking,
  } = useVoiceAssistant({
    agentLang,
    contextSummary: liveContextSummary,
    isExternalBusy: isChatLoading,
    onTranscript: (spoken) => {
      voiceTranscriptHandlerRef.current(spoken);
    },
    onLiveTranscript: (ev) => {
      if (ev.isFinal && ev.text.trim()) {
        voiceLiveTurnHandlerRef.current({ sender: ev.sender, text: ev.text.trim() });
      }
    },
    onError: (msg) => {
      voiceErrorHandlerRef.current(msg);
    },
  });

  const handleToggleVoiceMode = useCallback(() => {
    if (!isVoiceMode) {
      setVoiceAutoSpeak(true);
    }
    rawToggleVoiceMode();
  }, [isVoiceMode, rawToggleVoiceMode]);

  const [detailPlace, setDetailPlace] = useState<Place | null>(null);
  const [hotelModalOpen, setHotelModalOpen] = useState(false);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    body: string;
    priceText?: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    body: '',
    onConfirm: () => {},
  });

  const handleUpdatePlanInputs = useCallback((patch: Partial<PlanState>) => {
    setPlan((prev) => {
      const next = { ...prev, ...patch };
      if (patch.originCustomName !== undefined) {
        const nextOrigin = resolveOrigin(patch.originCustomName, prev.originId);
        next.originId = nextOrigin.id;
        if (prev.transportId && !nextOrigin.transportOptions.some((t) => t.id === prev.transportId)) {
          next.transportId = nextOrigin.transportOptions[0].id;
        }
      }
      if (patch.days !== undefined && patch.days !== prev.days) {
        if (prev.dayPlaces.length > 0 || prev.hasPlan) {
          const daysCount =
            patch.days === 0.5 ? 1 : Math.max(1, Math.min(7, Math.round(patch.days)));
          const adjusted = prev.dayPlaces.map((d) => [...d]);
          while (adjusted.length < daysCount) adjusted.push([]);
          next.dayPlaces = adjusted.slice(0, daysCount);
        }
      }
      if (
        (patch.hotelId && patch.hotelId !== '') ||
        (patch.transportId && patch.transportId !== '') ||
        (typeof patch.manualAdjustmentUZS === 'number' && patch.manualAdjustmentUZS !== 0)
      ) {
        next.hasPlan = true;
      }
      return next;
    });
  }, []);

  const handleAddPlaceToDay = useCallback((dayIndex: number, placeId: string) => {
    setPlan((prev) => {
      const daysCount =
        prev.days === 0.5 ? 1 : Math.max(1, Math.min(7, Math.round(prev.days)));
      const nextDays = prev.dayPlaces.map((d) => [...d]);
      while (nextDays.length < daysCount) {
        nextDays.push([]);
      }
      const idx = Math.max(0, Math.min(dayIndex, nextDays.length - 1));
      const target = nextDays[idx] || [];
      if (!target.includes(placeId)) {
        target.push(placeId);
      }
      nextDays[idx] = target;
      return { ...prev, hasPlan: true, dayPlaces: nextDays };
    });
  }, []);

  const handleRemovePlaceFromDay = useCallback((dayIndex: number, placeId: string) => {
    setPlan((prev) => {
      const nextDays = prev.dayPlaces.map((d, idx) =>
        idx === dayIndex ? d.filter((id) => id !== placeId) : d
      );
      const anyLeft = nextDays.some((d) => d.length > 0);
      const noOtherSelections =
        !prev.hotelId &&
        !prev.transportId &&
        prev.tailorOrders.length === 0 &&
        (prev.addedOfferings?.length || 0) === 0;
      return {
        ...prev,
        hasPlan: anyLeft ? prev.hasPlan : !noOtherSelections && prev.hasPlan,
        dayPlaces: anyLeft ? nextDays : noOtherSelections ? [] : nextDays,
      };
    });
  }, []);

  const handleSwapOutdoorToIndoor = useCallback(() => {
    const outdoorToIndoorMap: Record<string, string> = {
      bobur_park: 'namangan_rose_greenhouse',
      axikent: 'namangan_museum_theater',
      nanay_eco_gorge: 'chust_knife_forge',
      sulton_uvays: 'khoja_amin',
      night_flower_show: 'maqom_evening',
    };
    setPlan((prev) => ({
      ...prev,
      dayPlaces: prev.dayPlaces.map((day) => {
        const nextDay: string[] = [];
        for (const id of day) {
          const replacement = outdoorToIndoorMap[id] || id;
          if (!nextDay.includes(replacement)) {
            nextDay.push(replacement);
          }
        }
        return nextDay;
      }),
    }));
    pushToast(
      lang === 'uz'
        ? 'Oçiq osmon ostidagi manzillar ob-havoga mos yopiq joylarga almaştirildi.'
        : lang === 'ru'
          ? 'Открытые локации заменены на крытые из-за погоды.'
          : 'Outdoor spots swapped to weather-safe indoor venues.'
    );
  }, [lang, pushToast]);

  const applyAIPlanPatch = useCallback(
    (patch: AIPlanPatch) => {
      const validPlaceIds = new Set(PLACES.map((p) => p.id));
      const validHotelIds = new Set(HOTELS.map((h) => h.id));
      const outdoorMap: Record<string, string> = {
        bobur_park: 'namangan_rose_greenhouse',
        axikent: 'namangan_museum_theater',
        nanay_eco_gorge: 'chust_knife_forge',
        sulton_uvays: 'khoja_amin',
        night_flower_show: 'maqom_evening',
      };

      setPlan((prev) => {
        const next: PlanState = { ...prev, hasPlan: true };

        if (typeof patch.days === 'number' && patch.days >= 0.5 && patch.days <= 7) {
          const normalizedDays = patch.days < 1 ? 0.5 : Math.round(patch.days);
          next.days = normalizedDays;
          const count = normalizedDays === 0.5 ? 1 : normalizedDays;
          const adjusted = prev.dayPlaces.map((d) => [...d]);
          while (adjusted.length < count) adjusted.push([]);
          next.dayPlaces = adjusted.slice(0, count);
        } else {
          next.dayPlaces = prev.dayPlaces.map((d) => [...d]);
        }

        if (typeof patch.budgetUSD === 'number' && patch.budgetUSD >= 20) {
          next.budget = Math.round(patch.budgetUSD) * USD_RATE;
        }
        if (typeof patch.arrivalTime === 'string' && /^\d{2}:\d{2}$/.test(patch.arrivalTime)) {
          next.arrivalTime = patch.arrivalTime;
        }
        if (
          patch.landingHub === 'namangan_rail' ||
          patch.landingHub === 'namangan_airport' ||
          patch.landingHub === 'tashkent_transfer'
        ) {
          next.landingHub = patch.landingHub;
        }
        if (
          patch.localTransitMode === 'bus' ||
          patch.localTransitMode === 'taxi' ||
          patch.localTransitMode === 'walk'
        ) {
          next.localTransitMode = patch.localTransitMode;
        }
        if (
          patch.transportId &&
          resolvedOrigin.transportOptions.some((t) => t.id === patch.transportId)
        ) {
          next.transportId = patch.transportId;
        }
        if (patch.hotelId && validHotelIds.has(patch.hotelId)) {
          next.hotelId = patch.hotelId;
        }
        if (typeof patch.excludeTransportTicket === 'boolean') {
          next.excludeTransportTicket = patch.excludeTransportTicket;
        }
        if (typeof patch.excludeHotelCost === 'boolean') {
          next.excludeHotelCost = patch.excludeHotelCost;
        }
        if (typeof patch.excludeLandingTransfer === 'boolean') {
          next.excludeLandingTransfer = patch.excludeLandingTransfer;
        }
        if (typeof patch.manualAdjustmentUSD === 'number') {
          next.manualAdjustmentUZS = Math.round(patch.manualAdjustmentUSD) * USD_RATE;
        }
        if (typeof patch.manualAdjustmentNote === 'string' && patch.manualAdjustmentNote.trim()) {
          next.manualAdjustmentNote = patch.manualAdjustmentNote.trim();
        }
        if (patch.swapOutdoorToIndoor) {
          next.dayPlaces = next.dayPlaces.map((day) => {
            const out: string[] = [];
            for (const id of day) {
              const rep = outdoorMap[id] || id;
              if (!out.includes(rep)) out.push(rep);
            }
            return out;
          });
        }
        if (Array.isArray(patch.removePlaceIds) && patch.removePlaceIds.length > 0) {
          const rmSet = new Set(patch.removePlaceIds);
          next.dayPlaces = next.dayPlaces.map((day) => day.filter((id) => !rmSet.has(id)));
        }
        if (Array.isArray(patch.addPlaceIds) && patch.addPlaceIds.length > 0) {
          const minDays = next.days === 0.5 ? 1 : Math.max(1, Math.round(next.days));
          while (next.dayPlaces.length < minDays) {
            next.dayPlaces.push([]);
          }
          const targetIdx = Math.min(activeDayIndex, Math.max(0, next.dayPlaces.length - 1));
          const targetDay = [...(next.dayPlaces[targetIdx] || [])];
          for (const id of patch.addPlaceIds) {
            if (validPlaceIds.has(id) && !targetDay.includes(id)) {
              targetDay.push(id);
            }
          }
          next.dayPlaces[targetIdx] = targetDay;
        }

        return next;
      });
    },
    [activeDayIndex, resolvedOrigin.transportOptions]
  );

  const handleGeneratePlan = useCallback(
    async (modificationPrompt?: string, overridePlan?: PlanState) => {
      const targetPlan = overridePlan || plan;
      const originObj = resolveOrigin(targetPlan.originCustomName, targetPlan.originId);
      const selectedTransport =
        originObj.transportOptions.find((t) => t.id === targetPlan.transportId) ||
        originObj.transportOptions[0];

      setIsPlanningAI(true);
      try {
        const res = await fetch('/api/ai/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lang,
            days: targetPlan.days,
            people: targetPlan.people,
            budget: targetPlan.budget,
            originName: originObj.names[lang],
            travelStyle: targetPlan.travelStyle || 'tarixiy',
            startDate: targetPlan.startDate,
            arrivalTime: targetPlan.arrivalTime,
            pace: targetPlan.pace,
            landingHub: targetPlan.landingHub,
            localTransitMode: targetPlan.localTransitMode,
            interests: targetPlan.interests,
            modificationPrompt: modificationPrompt || '',
            currentPlan: {
              days: targetPlan.dayPlaces,
              hotel: targetPlan.hotelId,
              addedOfferings: targetPlan.addedOfferings,
            },
            activeCashbackRules: approvedCashbackRules.map((r) => ({
              from: PARTNER_BUSINESSES.find((b) => b.id === r.fromBizId)?.name || r.fromBizId,
              to: PARTNER_BUSINESSES.find((b) => b.id === r.toBizId)?.name || r.toBizId,
              percent: r.percent,
              note: r.note[lang],
            })),
            ticketExclusions: {
              excludeTransportTicket: targetPlan.excludeTransportTicket,
              waiverReason: targetPlan.transportWaiverReason,
              excludedPlaceTicketIds: targetPlan.excludedPlaceTicketIds,
            },
            places: PLACES.map((p) => ({
              id: p.id,
              name: p.name[lang],
              area: p.area[lang],
              hours: p.hours,
              price: p.price,
              duration: p.duration,
              tags: p.tags,
              category: p.category,
              nearbyOfferings: p.nearbyOfferings?.map((o) => ({
                name: o.name[lang],
                type: o.type,
                price: o.price,
              })),
            })),
            hotels: HOTELS.map((h) => ({
              id: h.id,
              name: h.name[lang],
              area: h.area[lang],
              pricePerNight: h.pricePerNight,
              rating: h.rating,
            })),
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = (await res.json()) as {
          days?: string[][];
          hotel?: string;
          note?: string;
        };

        if (!Array.isArray(data.days) || data.days.length === 0) {
          throw new Error('Invalid AI response');
        }

        setPlan((prev) => ({
          ...prev,
          hasPlan: true,
          dayPlaces: data.days!,
          hotelId: data.hotel || prev.hotelId || HOTELS[0].id,
          transportId:
            prev.transportId ||
            originObj.transportOptions[1]?.id ||
            originObj.transportOptions[0]?.id ||
            '',
          aiNote: data.note || '',
          usedFallbackPlanner: false,
        }));
        setStats((s) => ({ ...s, plans: s.plans + 1 }));
        pushToast(
          lang === 'uz'
            ? 'AI reja muvaffaqiyatli yangilandi.'
            : lang === 'ru'
              ? 'AI-план успешно обновлён.'
              : 'AI trip plan updated.'
        );
      } catch {
        const rule = buildRuleBasedPlan({
          days: targetPlan.days,
          budget: targetPlan.budget,
          people: targetPlan.people,
          interests: targetPlan.interests,
          pace: targetPlan.pace,
          transportCostTotal: (selectedTransport?.priceRoundTrip || 0) * targetPlan.people,
        });

        let fallbackHotelId = rule.hotelId;
        if (modificationPrompt && modificationPrompt.toLowerCase().includes('cheap')) {
          const cheapest = [...HOTELS].sort((a, b) => a.pricePerNight - b.pricePerNight)[0];
          fallbackHotelId = cheapest.id;
        }

        setPlan((prev) => ({
          ...prev,
          hasPlan: true,
          dayPlaces: rule.dayPlaces,
          hotelId: fallbackHotelId,
          transportId:
            prev.transportId ||
            originObj.transportOptions[1]?.id ||
            originObj.transportOptions[0]?.id ||
            '',
          aiNote: '',
          usedFallbackPlanner: true,
        }));
        setStats((s) => ({ ...s, plans: s.plans + 1 }));
        pushToast(
          lang === 'uz'
            ? 'Reja katalog qoidalari asosida tuzildi.'
            : lang === 'ru'
              ? 'План составлен по правилам каталога.'
              : 'Trip plan generated via catalog rules.',
          'info'
        );
      } finally {
        setIsPlanningAI(false);
      }
    },
    [plan, lang, pushToast, approvedCashbackRules]
  );

  const handleHomeSearchSubmit = () => {
    navigateTo('plan');
    handleGeneratePlan();
  };

  const handleAddPlaceToPlan = (place: Place) => {
    const isCurrentlyInPlan = plan.dayPlaces.some((d) => d.includes(place.id));
    const nights = Math.max(0, plan.days - 1);
    const effectivePlacePrice = place.category === 'kechki' && nights >= 1 ? 0 : place.price;
    const deltaCost = effectivePlacePrice * plan.people;

    if (isCurrentlyInPlan) {
      setPlan((prev) => {
        const nextDays = prev.dayPlaces.map((d) => d.filter((id) => id !== place.id));
        const anyLeft = nextDays.some((d) => d.length > 0);
        const noOtherSelections =
          !prev.hotelId &&
          !prev.transportId &&
          prev.tailorOrders.length === 0 &&
          (prev.addedOfferings?.length || 0) === 0;
        return {
          ...prev,
          hasPlan: anyLeft ? prev.hasPlan : !noOtherSelections && prev.hasPlan,
          dayPlaces: anyLeft ? nextDays : noOtherSelections ? [] : nextDays,
          budget: Math.max(250000, prev.budget - deltaCost),
        };
      });
      pushToast(
        lang === 'uz'
          ? `«${place.name[lang]}» rejadan çiqarildi.`
          : lang === 'ru'
            ? `«${place.name[lang]}» убрано из плана.`
            : `"${place.name[lang]}" removed from plan.`,
        'info'
      );
      return;
    }

    setPlan((prev) => {
      const daysCount =
        prev.days === 0.5 ? 1 : Math.max(1, Math.min(7, Math.round(prev.days)));
      const nextDays = prev.dayPlaces.map((d) => [...d]);
      while (nextDays.length < daysCount) {
        nextDays.push([]);
      }
      if (place.category === 'kechki') {
        const d0 = nextDays[0] || [];
        if (!d0.includes(place.id)) {
          d0.push(place.id);
        }
        nextDays[0] = d0;
      } else {
        const idx = Math.max(0, Math.min(activeDayIndex, nextDays.length - 1));
        const target = nextDays[idx] || [];
        if (!target.includes(place.id)) {
          target.push(place.id);
        }
        nextDays[idx] = target;
      }
      return {
        ...prev,
        hasPlan: true,
        dayPlaces: nextDays,
        budget: prev.budget + deltaCost,
      };
    });

    if (place.category === 'kechki') {
      setStats((s) => ({ ...s, eveningEvents: s.eveningEvents + 1 }));
    }

    pushToast(
      lang === 'uz'
        ? `«${place.name[lang]}» rejaga qöşildi${deltaCost > 0 ? ` (+${formatMoney(deltaCost, lang)})` : ''}.`
        : lang === 'ru'
          ? `«${place.name[lang]}» добавлено в план${deltaCost > 0 ? ` (+${formatMoney(deltaCost, lang)})` : ''}.`
          : `"${place.name[lang]}" added to plan${deltaCost > 0 ? ` (+${formatMoney(deltaCost, lang)})` : ''}.`
    );
  };

  const handleAddNearbyOffering = (offering: NearbyOffering) => {
    const exists = (plan.addedOfferings || []).some((o) => o.id === offering.id);
    const deltaCost = offering.perPerson ? offering.price * plan.people : offering.price;

    if (exists) {
      setPlan((prev) => ({
        ...prev,
        addedOfferings: (prev.addedOfferings || []).filter((o) => o.id !== offering.id),
        budget: Math.max(250000, prev.budget - deltaCost),
      }));
      pushToast(
        lang === 'uz'
          ? `«${offering.name[lang]}» rejadan çiqarildi.`
          : lang === 'ru'
            ? `«${offering.name[lang]}» удалено из плана.`
            : `"${offering.name[lang]}" removed from plan.`,
        'info'
      );
      return;
    }

    setPlan((prev) => ({
      ...prev,
      hasPlan: true,
      addedOfferings: [
        ...(prev.addedOfferings || []),
        {
          id: offering.id,
          placeId: offering.placeId,
          name: offering.name,
          price: offering.price,
          perPerson: offering.perPerson,
          type: offering.type,
        },
      ],
      budget: prev.budget + deltaCost,
    }));

    pushToast(
      lang === 'uz'
        ? `«${offering.name[lang]}» rejaga va byudjetga qöşildi (+${formatMoney(deltaCost, lang)}).`
        : lang === 'ru'
          ? `«${offering.name[lang]}» добавлено в план (+${formatMoney(deltaCost, lang)}).`
          : `"${offering.name[lang]}" added to plan & budget (+${formatMoney(deltaCost, lang)}).`
    );
  };

  const handleRemoveOffering = (offeringId: string) => {
    const target = (plan.addedOfferings || []).find((o) => o.id === offeringId);
    if (!target) return;
    const deltaCost = target.perPerson ? target.price * plan.people : target.price;
    setPlan((prev) => ({
      ...prev,
      addedOfferings: (prev.addedOfferings || []).filter((o) => o.id !== offeringId),
      budget: Math.max(250000, prev.budget - deltaCost),
    }));
  };

  const handleToggleTransportTicketExclusion = (reason: TransportWaiverReason) => {
    const nextExclude = reason !== 'none';
    setPlan((prev) => ({
      ...prev,
      excludeTransportTicket: nextExclude,
      transportWaiverReason: reason,
    }));
    pushToast(
      nextExclude
        ? lang === 'uz'
          ? 'Yöl bileti xarajati rejadan ayirildi.'
          : lang === 'ru'
            ? 'Стоимость билета на дорогу вычтена из плана.'
            : 'Round-trip travel ticket deducted from plan.'
        : lang === 'uz'
          ? 'Yöl bileti rejaga qayta kiritildi.'
          : lang === 'ru'
            ? 'Билет на дорогу снова включён в план.'
            : 'Travel ticket restored to plan.',
      'info'
    );
  };

  const handleTogglePlaceTicketExclusion = (placeId: string) => {
    setPlan((prev) => {
      const current = prev.excludedPlaceTicketIds || [];
      const exists = current.includes(placeId);
      const next = exists ? current.filter((id) => id !== placeId) : [...current, placeId];
      return { ...prev, excludedPlaceTicketIds: next };
    });
  };

  const handleToggleLandingExclusion = () => {
    setPlan((prev) => ({
      ...prev,
      excludeLandingTransfer: !prev.excludeLandingTransfer,
    }));
  };

  const handleToggleHotelExclusion = (reason: HotelWaiverReason) => {
    setPlan((prev) => ({
      ...prev,
      excludeHotelCost: reason !== 'none',
      hotelWaiverReason: reason,
    }));
  };

  const handleConfirmSelectHotel = (hotel: Hotel) => {
    setConfirmState({
      isOpen: true,
      title:
        lang === 'uz'
          ? 'Mehmonxonani tasdiqlaş'
          : lang === 'ru'
            ? 'Подтвердить отель'
            : 'Confirm Hotel Selection',
      body: `${hotel.name[lang]} (${hotel.area[lang]})`,
      priceText: `${formatMoney(hotel.pricePerNight, lang)} ${UI_TEXT.common.perNight[lang]}`,
      onConfirm: () => {
        setPlan((prev) => ({ ...prev, hasPlan: true, hotelId: hotel.id }));
        pushToast(
          lang === 'uz'
            ? `Mehmonxona tanlandi: ${hotel.name[lang]}`
            : lang === 'ru'
              ? `Выбран отель: ${hotel.name[lang]}`
              : `Hotel selected: ${hotel.name[lang]}`
        );
      },
    });
  };

  const handleChangePassStatus = (nextStatus: PassStatus) => {
    setPassStatus(nextStatus);

    if (nextStatus === 'snow_warning') {
      const alertText =
        lang === 'uz'
          ? 'Qamçiq dovoni böyiça qor ogohlantirişi faollaşdi. Yöl xavfsizligi uçun poyezdga ötişingiz mumkin.'
          : lang === 'ru'
            ? 'Активировано предупреждение о снеге на перевале Камчик. Рекомендуем перейти на поезд.'
            : 'Snow warning active for Kamchik Pass. Switching to rail is recommended.';

      setChatMessages((prev) => [
        ...prev,
        {
          id: `pro_${Date.now()}`,
          sender: 'agent',
          text: alertText,
          textUz:
            'Qamçiq dovoni böyiça qor ogohlantirişi faollaşdi. Yöl xavfsizligi uçun poyezdga ötişingiz mumkin.',
          timestamp: new Date().toISOString(),
          isProactive: true,
        },
      ]);
      pushToast(alertText, 'warning');
    } else if (nextStatus === 'closed') {
      const trainOpt =
        resolvedOrigin.transportOptions.find((t) => t.id.includes('train')) ||
        resolvedOrigin.transportOptions.find((t) => !t.passRisk);
      if (trainOpt) {
        setPlan((prev) =>
          prev.transportId || prev.hasPlan ? { ...prev, transportId: trainOpt.id } : prev
        );
      }
      pushToast(
        lang === 'uz'
          ? 'Dovon yopildi: reja avtomatik poyezdga ötkazildi.'
          : lang === 'ru'
            ? 'Перевал закрыт: план автоматически переведён на поезд.'
            : 'Pass closed: trip automatically switched to rail.',
        'warning'
      );
    } else {
      pushToast(
        lang === 'uz'
          ? 'Qamçiq dovoni oçiq holatga ötkazildi.'
          : lang === 'ru'
            ? 'Перевал Камчик открыт.'
            : 'Kamchik Pass marked open.'
      );
    }
  };

  const handleSwitchToTrain = () => {
    const trainOpt = resolvedOrigin.transportOptions.find((t) => t.id.includes('train'));
    if (!trainOpt) return;
    setPlan((prev) => ({ ...prev, hasPlan: true, transportId: trainOpt.id }));
    pushToast(
      lang === 'uz'
        ? 'Transport tezyurar poyezdga ötkazildi.'
        : lang === 'ru'
          ? 'Транспорт переключён на поезд.'
          : 'Switched transport to train.'
    );
  };

  const handleRequestBookShuttle = (shuttle: ShuttleDeparture) => {
    if (shuttle.seatsLeft < plan.people) {
      pushToast(
        lang === 'uz'
          ? `Bu reysda ${plan.people} kişi uçun böş joy yetarli emas.`
          : lang === 'ru'
            ? `На этом рейсе недостаточно мест для ${plan.people} чел.`
            : `Not enough seats left on this shuttle for ${plan.people} travelers.`,
        'error'
      );
      return;
    }

    setConfirmState({
      isOpen: true,
      title:
        lang === 'uz'
          ? 'Namangan Shuttle band qiliş'
          : lang === 'ru'
            ? 'Бронирование Namangan Shuttle'
            : 'Reserve Namangan Shuttle',
      body: `${shuttle.time} · ${shuttle.route} (${plan.people} ${
        lang === 'uz' ? 'kişi' : lang === 'ru' ? 'чел.' : 'travelers'
      })`,
      priceText: formatMoney(shuttle.priceRoundTrip * plan.people, lang),
      onConfirm: () => {
        setShuttles((prev) =>
          prev.map((s) =>
            s.id === shuttle.id
              ? { ...s, seatsLeft: Math.max(0, s.seatsLeft - plan.people) }
              : s
          )
        );
        setPlan((prev) => ({ ...prev, hasPlan: true, transportId: 'tash_shuttle' }));
        setStats((s) => ({ ...s, shuttleSeats: s.shuttleSeats + plan.people }));
        pushToast(
          lang === 'uz'
            ? `Shuttle (${shuttle.time}) band qilindi!`
            : lang === 'ru'
              ? `Шаттл (${shuttle.time}) забронирован!`
              : `Shuttle (${shuttle.time}) reserved!`
        );
      },
    });
  };

  const handleRequestTailorOrder = (product: TailorProduct) => {
    setConfirmState({
      isOpen: true,
      title:
        lang === 'uz'
          ? 'Atelye buyurtmasini tasdiqlaş'
          : lang === 'ru'
            ? 'Подтвердить заказ в ателье'
            : 'Confirm Atelier Order',
      body: `${product.name[lang]} — ${product.description[lang]}`,
      priceText: formatMoney(product.price, lang),
      onConfirm: () => {
        setPlan((prev) => {
          const nextDays = Math.max(2, prev.days);
          const daysArr = prev.dayPlaces.map((d) => [...d]);
          while (daysArr.length < 2) {
            daysArr.push([]);
          }
          if (!daysArr[0].includes('namangan_atelier')) {
            daysArr[0].push('namangan_atelier');
          }
          if (!daysArr[1].includes('namangan_atelier')) {
            daysArr[1].unshift('namangan_atelier');
          }
          return {
            ...prev,
            hasPlan: true,
            days: nextDays,
            dayPlaces: daysArr,
            budget: prev.budget + product.price,
            tailorOrders: [
              ...prev.tailorOrders,
              {
                id: `to_${Date.now()}`,
                productId: product.id,
                productName: product.name,
                price: product.price,
                createdAt: new Date().toISOString().slice(0, 10),
              },
            ],
          };
        });
        setStats((s) => ({ ...s, tailorOrders: s.tailorOrders + 1 }));
        pushToast(
          lang === 'uz'
            ? 'Buyurtma tasdiqlandi! Ölçov 1-kunga, oliş 2-kunga qöşildi.'
            : lang === 'ru'
              ? 'Заказ подтверждён! Мерки в 1-й день и выдача во 2-й добавлены в план.'
              : 'Order confirmed! Day 1 fitting & Day 2 pickup added to your plan.'
        );
      },
    });
  };

  const handleAddEveningEvent = (ev: EveningEvent) => {
    const place = PLACES.find((p) => p.id === ev.placeId);
    if (place) {
      handleAddPlaceToPlan(place);
    }
  };

  const handleScanReceipt = (bizId: string, bizName: string, amount: number) => {
    const earned = Math.round(amount * 0.05);
    const earnedUsdText = formatMoney(earned, lang);
    setWallet((prev) => ({
      ...prev,
      balancesBySource: {
        ...prev.balancesBySource,
        [bizId]: (prev.balancesBySource[bizId] || 0) + earned,
      },
      history: [
        {
          id: `wh_${Date.now()}`,
          type: 'earn',
          bizId,
          bizName,
          purchaseAmount: amount,
          pointsDelta: earned,
          note: 'QR-çek (+5%)',
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
        ...prev.history,
      ],
    }));

    setPool((prev) => {
      const cur = prev[bizId] || { given: 0, redeemed: 0 };
      return {
        ...prev,
        [bizId]: { ...cur, given: cur.given + earned },
      };
    });

    const promptMsg =
      lang === 'uz'
        ? `Siz hozirgina «${bizName}» da xarid qildingiz va +${earnedUsdText} keşbek oldingiz. Xizmat qanday böldi? Visit AI bölimida fikr qoldirib yana +$0.40 USD oling!`
        : lang === 'ru'
          ? `Вы только что оплатили в «${bizName}» и получили +${earnedUsdText} кешбэка. Как прошёл визит? Оставьте отзыв в Visit AI и получите ещё +$0.40 USD!`
          : `You just scanned a receipt at "${bizName}" (+${earnedUsdText} cashback). How was your experience? Leave a review in Visit AI for +$0.40 USD bonus!`;

    setChatMessages((prev) => [
      ...prev,
      {
        id: `pro_fb_${Date.now()}`,
        sender: 'agent',
        text: promptMsg,
        textUz: `Siz hozirgina «${bizName}» da xarid qildingiz va +${earnedUsdText} keşbek oldingiz. Xizmat qanday böldi?`,
        timestamp: new Date().toISOString(),
        isProactive: true,
      },
    ]);

    pushToast(
      lang === 'uz'
        ? `+${earnedUsdText} keşbek qöşildi.`
        : lang === 'ru'
          ? `+${earnedUsdText} кешбэка начислено.`
          : `+${earnedUsdText} cashback added.`
    );
  };

  const handleRedeemPoints = (
    bizId: string,
    bizName: string,
    amount: number
  ): { ok: boolean; reason?: string } => {
    const otherSources = Object.entries(wallet.balancesBySource).filter(
      ([id, val]) => id !== bizId && val > 0
    );
    const otherTotal = otherSources.reduce((acc, [, v]) => acc + v, 0);
    const totalEligible = otherTotal + wallet.feedbackBonus;

    if (totalEligible <= 0) {
      const sameBizOnly = (wallet.balancesBySource[bizId] || 0) > 0;
      const reason = sameBizOnly
        ? lang === 'uz'
          ? `Rad etildi: «${bizName}» da olingan keşbekni şu biznesning özida işlatib bölmaydi. Faqat boşqa hamkorlar keşbegi yoki Visit AI bonusi işlaydi.`
          : lang === 'ru'
            ? `Отклонено: кешбэк, полученный в «${bizName}», нельзя списать в этом же заведении. Используйте кешбэк других партнёров или бонус Visit AI.`
            : `Declined: cashback earned at "${bizName}" cannot be redeemed at the same business. Only cashback from other partners or Visit AI bonus applies.`
        : lang === 'uz'
          ? 'Hamyonda işlatiş uçun mos keşbek mavjud emas.'
          : lang === 'ru'
            ? 'Нет доступного кешбэка для списания.'
            : 'No eligible cashback available to redeem.';

      pushToast(reason, 'error');
      return { ok: false, reason };
    }

    const maxAllowed = Math.floor(amount * 0.3);
    const toRedeem = Math.min(totalEligible, maxAllowed);

    let remaining = toRedeem;
    const nextBalances = { ...wallet.balancesBySource };
    for (const [srcId, val] of otherSources) {
      if (remaining <= 0) break;
      const take = Math.min(val, remaining);
      nextBalances[srcId] = val - take;
      remaining -= take;
    }
    const bonusTake = Math.min(wallet.feedbackBonus, remaining);
    const nextFeedbackBonus = wallet.feedbackBonus - bonusTake;

    setWallet((prev) => ({
      balancesBySource: nextBalances,
      feedbackBonus: nextFeedbackBonus,
      history: [
        {
          id: `wh_red_${Date.now()}`,
          type: 'redeem',
          bizId,
          bizName,
          purchaseAmount: amount,
          pointsDelta: -toRedeem,
          note: 'Kesişgan çegirma (≤30%)',
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
        ...prev.history,
      ],
    }));

    setPool((prev) => {
      const cur = prev[bizId] || { given: 0, redeemed: 0 };
      return {
        ...prev,
        [bizId]: { ...cur, redeemed: cur.redeemed + toRedeem },
      };
    });

    pushToast(
      lang === 'uz'
        ? `${formatMoney(toRedeem, lang)} çegirma qöllandi!`
        : lang === 'ru'
          ? `Списана скидка ${formatMoney(toRedeem, lang)}!`
          : `${formatMoney(toRedeem, lang)} discount applied!`
    );
    return { ok: true };
  };

  const handleSendChatMessage = async (text: string, fromVoice?: boolean) => {
    const userMsgId = `u_${Date.now()}`;
    setChatMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: 'user',
        text,
        timestamp: new Date().toISOString(),
      },
    ]);

    setIsChatLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          agentLang,
          history: chatMessages.slice(-6).map((m) => ({
            sender: m.sender,
            text: m.text,
          })),
          context: {
            passStatus,
            origin: resolvedOrigin.names.uz,
            activePlan: {
              days: plan.days,
              budgetUSD: Math.round(plan.budget / USD_RATE),
              arrivalTime: plan.arrivalTime,
              landingHub: plan.landingHub,
              localTransitMode: plan.localTransitMode,
              transportId: plan.transportId,
              hotelId: plan.hotelId,
              dayPlaces: plan.dayPlaces,
              forceMajeureMode: plan.forceMajeureMode || 'none',
              manualAdjustmentUSD: Math.round((plan.manualAdjustmentUZS || 0) / USD_RATE),
              manualAdjustmentNote: plan.manualAdjustmentNote || '',
            },
            availableTransports: resolvedOrigin.transportOptions.map((t) => ({
              id: t.id,
              label: t.providerLabel,
              passRisk: t.passRisk,
              priceUSD: Math.round(t.priceRoundTrip / USD_RATE),
            })),
            ticketDeductions: {
              excludeTransportTicket: plan.excludeTransportTicket,
              waiverReason: plan.transportWaiverReason,
              savedUZS: breakdown.totalTicketSavings,
            },
            addedNearbyOfferings: (plan.addedOfferings || []).map((o) => o.name[lang]),
            activeCashbackRules: approvedCashbackRules.map((r) => ({
              from: PARTNER_BUSINESSES.find((b) => b.id === r.fromBizId)?.name || r.fromBizId,
              to: PARTNER_BUSINESSES.find((b) => b.id === r.toBizId)?.name || r.toBizId,
              percent: r.percent,
              note: r.note[lang],
            })),
            catalogPlaces: PLACES.map((p) => ({
              id: p.id,
              name: p.name,
              area: p.area.uz,
              hours: `${p.hours[0]}:00-${p.hours[1]}:00`,
              priceUZS: p.price,
              nearbyOfferings: p.nearbyOfferings?.map((o) => ({
                name: o.name[lang],
                type: o.type,
                priceUZS: o.price,
              })),
            })),
            hotels: HOTELS.map((h) => ({
              id: h.id,
              name: h.name.uz,
              pricePerNightUZS: h.pricePerNight,
            })),
          },
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        reply_uz?: string;
        user_uz?: string;
        planPatch?: AIPlanPatch;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      if (data.planPatch) {
        applyAIPlanPatch(data.planPatch);
        pushToast(
          data.planPatch.summaryUz ||
            (lang === 'uz'
              ? 'Visit AI sayohat rejasini yangiladi.'
              : lang === 'ru'
                ? 'Visit AI обновил ваш план.'
                : 'Visit AI updated your trip plan.')
        );
      }

      const replyText = data.reply || '';
      setChatMessages((prev) =>
        prev
          .map((m) =>
            m.id === userMsgId ? { ...m, textUz: data.user_uz || m.text } : m
          )
          .concat({
            id: `a_${Date.now()}`,
            sender: 'agent',
            text: replyText,
            textUz: data.reply_uz || replyText,
            timestamp: new Date().toISOString(),
            appliedPlanSummary: data.planPatch?.summaryUz,
          })
      );

      if ((voiceAutoSpeak || fromVoice || isVoiceMode) && replyText) {
        void speakVoiceText(replyText, agentLang);
      }
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : 'AI service unavailable';
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          sender: 'agent',
          text:
            lang === 'uz'
              ? `Visit AI xatosi: ${errMsg}. API kalitini Settings > Secrets panelida tekshiring.`
              : lang === 'ru'
                ? `Ошибка Visit AI: ${errMsg}. Проверьте API-ключ в Settings > Secrets.`
                : `Visit AI error: ${errMsg}. Please check your API key in Settings > Secrets.`,
          timestamp: new Date().toISOString(),
          error: true,
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  voiceTranscriptHandlerRef.current = (spoken: string) => {
    void handleSendChatMessage(spoken, true);
  };
  voiceLiveTurnHandlerRef.current = ({ sender, text }) => {
    setChatMessages((prev) => [
      ...prev,
      {
        id: `live_${sender}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        sender,
        text,
        timestamp: new Date().toISOString(),
      },
    ]);
  };
  voiceErrorHandlerRef.current = (msg: string) => {
    pushToast(msg, 'warning');
  };

  const handleSubmitFeedback = async (bizId: string, stars: number, text: string) => {
    const biz = PARTNER_BUSINESSES.find((b) => b.id === bizId);
    const bizName = biz?.name || bizId;

    setIsSubmittingFeedback(true);
    let analysis: {
      q_uz: string;
      k: FeedbackItem['sentiment'];
      c: string[];
      thanks: string;
    };

    try {
      const res = await fetch('/api/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bizName,
          stars,
          text,
          lang: agentLang,
        }),
      });
      if (!res.ok) throw new Error('AI feedback unavailable');
      analysis = await res.json();
    } catch {
      analysis = analyzeFeedbackLocally(text, stars);
    } finally {
      setIsSubmittingFeedback(false);
    }

    const newFb: FeedbackItem = {
      id: `fb_${Date.now()}`,
      bizId,
      stars,
      textUz: analysis.q_uz,
      original: text,
      sentiment: analysis.k,
      categories: analysis.c,
      fixed: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setFeedbacks((prev) => [...prev, newFb]);
    setStats((s) => ({ ...s, feedbacks: s.feedbacks + 1 }));

    setWallet((prev) => ({
      ...prev,
      feedbackBonus: prev.feedbackBonus + 5000,
      history: [
        {
          id: `wh_fb_${Date.now()}`,
          type: 'feedback_bonus',
          bizId,
          bizName: `${bizName} (Visit AI)`,
          purchaseAmount: 0,
          pointsDelta: 5000,
          note: 'Fikr bonusi (+$0.40)',
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
        ...prev.history,
      ],
    }));

    setChatMessages((prev) => [
      ...prev,
      {
        id: `thanks_${Date.now()}`,
        sender: 'agent',
        text: `${analysis.thanks} (+$0.40 USD)`,
        textUz: `${analysis.q_uz} — fikringiz anonim tarzda biznes paneliga yuborildi (+$0.40 USD).`,
        timestamp: new Date().toISOString(),
      },
    ]);

    pushToast(`${analysis.thanks} (+$0.40 USD)`);
  };

  const handleSubmitImpression = async (payload: {
    placeId: string;
    rating: number;
    valueForMoney: number;
    text: string;
    photoUrl?: string;
    authorName?: string;
    originCountry?: string;
    locationVerified?: boolean;
    verifiedDistanceMeters?: number;
  }) => {
    const place = PLACES.find((p) => p.id === payload.placeId);
    const matchedBiz = PARTNER_BUSINESSES.find((b) => b.placeId === payload.placeId);
    setIsSubmittingImpression(true);

    let aiResult: {
      aiSentiment: PlaceImpression['aiSentiment'];
      aiValueVerdict: PlaceImpression['aiValueVerdict'];
      aiSummaryUz: string;
      aiStrengths: string[];
      aiWeaknesses: string[];
    };

    try {
      const res = await fetch('/api/ai/impression', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          placeName: place?.name.uz || payload.placeId,
          areaName: place?.area.uz || 'Namangan',
          priceUZS: place?.price || 0,
          rating: payload.rating,
          valueForMoney: payload.valueForMoney,
          text: payload.text,
          lang,
        }),
      });
      if (!res.ok) throw new Error('AI impression unavailable');
      aiResult = await res.json();
    } catch {
      const localFb = analyzeFeedbackLocally(payload.text, payload.rating);
      aiResult = {
        aiSentiment: localFb.k,
        aiValueVerdict:
          payload.valueForMoney >= 4
            ? 'high_value'
            : payload.valueForMoney === 3
              ? 'fair_value'
              : 'overpriced',
        aiSummaryUz: localFb.q_uz,
        aiStrengths:
          payload.valueForMoney >= 4
            ? ['Xarajatga arziydigan tajriba', 'Ijobiy sayyoh taʼsuroti']
            : ['Mahalliy muhit'],
        aiWeaknesses:
          payload.rating < 4 || payload.valueForMoney < 4
            ? ['Narx va xizmat tezligini yaxşilaş tavsiya etiladi']
            : [],
      };
    } finally {
      setIsSubmittingImpression(false);
    }

    const newImp: PlaceImpression = {
      id: `imp_${Date.now()}`,
      placeId: payload.placeId,
      bizId: matchedBiz?.id,
      authorName: payload.authorName || (lang === 'uz' ? 'Sayyoh' : 'Traveler'),
      originCountry: payload.originCountry || resolvedOrigin.names[lang],
      rating: payload.rating,
      valueForMoney: payload.valueForMoney,
      text: payload.text,
      photoUrl: payload.photoUrl || place?.image,
      createdAt: new Date().toISOString().slice(0, 10),
      aiSentiment: aiResult.aiSentiment,
      aiValueVerdict: aiResult.aiValueVerdict,
      aiSummaryUz: aiResult.aiSummaryUz,
      aiStrengths: aiResult.aiStrengths,
      aiWeaknesses: aiResult.aiWeaknesses,
      locationVerified: payload.locationVerified,
      verifiedDistanceMeters: payload.verifiedDistanceMeters,
    };

    setImpressions((prev) => [newImp, ...prev]);
    setTouristImpressionIds((prev) => [newImp.id, ...prev]);
    setStats((s) => ({ ...s, feedbacks: s.feedbacks + 1 }));
    setWallet((prev) => ({
      ...prev,
      feedbackBonus: prev.feedbackBonus + 5000,
      history: [
        {
          id: `wh_imp_${Date.now()}`,
          type: 'feedback_bonus',
          bizId: matchedBiz?.id || payload.placeId,
          bizName: `${place?.name[lang] || payload.placeId} (Taʼsurot)`,
          purchaseAmount: 0,
          pointsDelta: 5000,
          note: 'Taʼsurot bonusi (+$0.40)',
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
        ...prev.history,
      ],
    }));

    pushToast(
      lang === 'uz'
        ? `Taʼsurotingiz yuklandi va AI tahlil qilindi (+$0.40 USD)!`
        : lang === 'ru'
          ? `Впечатление опубликовано и проанализировано AI (+$0.40 USD)!`
          : `Impression uploaded & AI-analyzed (+$0.40 USD)!`
    );
  };

  const handleRequestAIInsights = async (
    scope: 'admin' | 'monitoring' | 'business',
    bizId?: string
  ) => {
    setAiInsightsLoadingScope(scope);
    const biz = bizId ? PARTNER_BUSINESSES.find((b) => b.id === bizId) : undefined;
    const scopedImpressions = biz
      ? impressions.filter((i) => i.bizId === biz.id || (biz.placeId && i.placeId === biz.placeId))
      : impressions;
    const scopedFeedbacks = biz ? feedbacks.filter((f) => f.bizId === biz.id) : feedbacks;

    try {
      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope,
          lang,
          bizName: biz?.name || '',
          stats,
          impressions: scopedImpressions.map((i) => ({
            placeId: i.placeId,
            rating: i.rating,
            valueForMoney: i.valueForMoney,
            verdict: i.aiValueVerdict,
            text: i.text,
            strengths: i.aiStrengths,
            weaknesses: i.aiWeaknesses,
          })),
          feedbacks: scopedFeedbacks.map((f) => ({
            bizId: f.bizId,
            stars: f.stars,
            sentiment: f.sentiment,
            categories: f.categories,
            text: f.textUz,
          })),
        }),
      });
      if (!res.ok) throw new Error('AI insights unavailable');
      const data = (await res.json()) as AIInsightsResponse;
      setAiInsightsByScope((prev) => ({ ...prev, [scope]: data }));
      pushToast(
        lang === 'uz'
          ? 'AI tahlili jonli maʼlumotlar asosida yangilandi.'
          : lang === 'ru'
            ? 'AI-аналитика обновлена по живым данным.'
            : 'AI insights refreshed from live data.'
      );
    } catch {
      const avgVal =
        scopedImpressions.length > 0
          ? (
              scopedImpressions.reduce((s, i) => s + i.valueForMoney, 0) /
              scopedImpressions.length
            ).toFixed(1)
          : '4.7';
      const strengths = Array.from(
        new Set(scopedImpressions.flatMap((i) => i.aiStrengths))
      ).slice(0, 3);
      const weaknesses = Array.from(
        new Set(scopedImpressions.flatMap((i) => i.aiWeaknesses))
      ).slice(0, 3);

      const fallbackInsights: AIInsightsResponse = {
        scope,
        headline:
          lang === 'uz'
            ? `${biz ? biz.name : 'Namangan'}: örtaça qiymat bahosi ${avgVal}/5 — minimal xarajatga yuqori taʼsurot.`
            : lang === 'ru'
              ? `${biz ? biz.name : 'Наманган'}: средняя ценность ${avgVal}/5 — высокий эффект при малых затратах.`
              : `${biz ? biz.name : 'Namangan'}: ${avgVal}/5 average value-for-money score.`,
        flowAnalysis:
          lang === 'uz'
            ? `${scopedImpressions.length} ta sayyoh taʼsuroti va ${stats.plans} ta faol reja tahliliga köra, $0–$3 kirish narxli gulçilik, tarix va temirçilik nuqtalari eng köp mijoz oqimini tortmoqda.`
            : lang === 'ru'
              ? `По данным ${scopedImpressions.length} впечатлений и ${stats.plans} планов, объекты с входом $0–$3 привлекают основной поток.`
              : `Based on ${scopedImpressions.length} impressions and ${stats.plans} active plans, $0–$3 entry floral, heritage, and craft sites lead visitor flow.`,
        strengths:
          strengths.length > 0
            ? strengths
            : ['Arzon kiriş ($0–$2)', 'Jonli hunarmandçilik şoulari', 'Kesişgan keşbek'],
        weaknesses:
          weaknesses.length > 0
            ? weaknesses
            : ['Inglizça menyu va yöriqnomalar', 'Tuşlik vaqtida xizmat tezligi'],
        recommendations: [
          lang === 'uz'
            ? 'Bepul yoki $1–$2 lik mini-degustatsiya / şou paketlarini kengaytiriş'
            : 'Expand $1–$2 mini-tasting & live craft demo entry offers',
          lang === 'uz'
            ? 'Hamkor bizneslar örnasida QR kesişgan keşbekni faol taşviq qiliş'
            : 'Promote QR cross-partner cashback across nearby addresses',
          lang === 'uz'
            ? 'Ingliz va rus tillarida QR-menyu hamda ölçam jadvalini joylaştiriş'
            : 'Add multilingual QR menus and clear sizing guides',
        ],
        generatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        usedGemini: false,
      };
      setAiInsightsByScope((prev) => ({ ...prev, [scope]: fallbackInsights }));
      pushToast(
        lang === 'uz'
          ? 'Tahlil joriy taʼsurotlar asosida yangilandi.'
          : lang === 'ru'
            ? 'Анализ обновлён по текущим впечатлениям.'
            : 'Insights updated from current impressions.',
        'info'
      );
    } finally {
      setAiInsightsLoadingScope(null);
    }
  };

  const handleRecordBizSale = (bizId: string) => {
    const nextVal = (bizSalesCounts[bizId] ?? 0) + 1;
    setBizSalesCounts((prev) => ({ ...prev, [bizId]: nextVal }));
    const biz = PARTNER_BUSINESSES.find((b) => b.id === bizId);
    pushToast(
      nextVal === 3
        ? lang === 'uz'
          ? `${biz?.name || bizId}: 3 ta savdo bajarildi! Keşbek joriy qiliş oçildi.`
          : lang === 'ru'
            ? `${biz?.name || bizId}: 3 сделки выполнены! Кешбэк разблокирован.`
            : `${biz?.name || bizId}: 3 sales reached! Cashback creation unlocked.`
        : lang === 'uz'
          ? `${biz?.name || bizId}: yangi savdo qayd etildi (${nextVal}).`
          : lang === 'ru'
            ? `${biz?.name || bizId}: сделка записана (${nextVal}).`
            : `${biz?.name || bizId}: sale recorded (${nextVal}).`
    );
  };

  const handleSendCashbackRequest = (payload: {
    fromBizId: string;
    toBizId: string;
    percent: number;
    minSpendUZS: number;
    locationScope: 'nearby' | 'other_address';
    noteText: string;
  }) => {
    const fromBiz = PARTNER_BUSINESSES.find((b) => b.id === payload.fromBizId);
    const toBiz = PARTNER_BUSINESSES.find((b) => b.id === payload.toBizId);
    const defaultNote = {
      uz:
        payload.noteText ||
        `${fromBiz?.name || payload.fromBizId} da xarid qilgan mijoz ${toBiz?.name || payload.toBizId} da ${payload.percent}% keşbek oladi.`,
      en:
        payload.noteText ||
        `Customers at ${fromBiz?.name || payload.fromBizId} earn ${payload.percent}% cashback at ${toBiz?.name || payload.toBizId}.`,
      ru:
        payload.noteText ||
        `Клиенты ${fromBiz?.name || payload.fromBizId} получают ${payload.percent}% кешбэк в ${toBiz?.name || payload.toBizId}.`,
    };

    const newReq: CashbackPartnerRequest = {
      id: `cbr_${Date.now()}`,
      fromBizId: payload.fromBizId,
      toBizId: payload.toBizId,
      percent: payload.percent,
      minSpendUZS: payload.minSpendUZS,
      locationScope: payload.locationScope,
      note: defaultNote,
      status: 'pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setCashbackRequests((prev) => [newReq, ...prev]);
    pushToast(
      lang === 'uz'
        ? `Keşbek sörovi «${toBiz?.name || payload.toBizId}» kabinetiga yuborildi. Tasdiq kutilmoqda.`
        : lang === 'ru'
          ? `Запрос кешбэка отправлен в кабинет «${toBiz?.name || payload.toBizId}». Ожидает подтверждения.`
          : `Cashback request sent to "${toBiz?.name || payload.toBizId}" cabinet for approval.`
    );
  };

  const handleRespondCashbackRequest = (reqId: string, action: 'approved' | 'rejected') => {
    const target = cashbackRequests.find((r) => r.id === reqId);
    if (!target) return;
    setCashbackRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: action } : r))
    );
    const fromBiz = PARTNER_BUSINESSES.find((b) => b.id === target.fromBizId);
    const toBiz = PARTNER_BUSINESSES.find((b) => b.id === target.toBizId);

    if (action === 'approved') {
      const msg =
        lang === 'uz'
          ? `Yangi keşbek kuçga kirdi! «${fromBiz?.name || target.fromBizId}» → «${toBiz?.name || target.toBizId}» (+${target.percent}%) ikkinçi biznes kabinetidan tasdiqlandi.`
          : lang === 'ru'
            ? `Новый кешбэк активирован! «${fromBiz?.name || target.fromBizId}» → «${toBiz?.name || target.toBizId}» (+${target.percent}%) подтверждён вторым бизнесом.`
            : `New cashback activated! "${fromBiz?.name || target.fromBizId}" → "${toBiz?.name || target.toBizId}" (+${target.percent}%) approved by partner.`;

      setChatMessages((prev) => [
        ...prev,
        {
          id: `cb_act_${Date.now()}`,
          sender: 'agent',
          text: msg,
          textUz: `Yangi keşbek kuçga kirdi! «${fromBiz?.name || target.fromBizId}» → «${toBiz?.name || target.toBizId}» (+${target.percent}%) tasdiqlandi.`,
          timestamp: new Date().toISOString(),
          isProactive: true,
        },
      ]);
      pushToast(msg);
    } else {
      pushToast(
        lang === 'uz'
          ? 'Keşbek sörovi rad etildi.'
          : lang === 'ru'
            ? 'Запрос кешбэка отклонён.'
            : 'Cashback request rejected.',
        'info'
      );
    }
  };

  const handleMarkIssueFixed = (bizId: string, category: string) => {
    setFeedbacks((prev) =>
      prev.map((fb) =>
        fb.bizId === bizId && fb.categories.includes(category)
          ? { ...fb, fixed: true, notifiedTourists: true }
          : fb
      )
    );
    const biz = PARTNER_BUSINESSES.find((b) => b.id === bizId);
    const fixedText =
      lang === 'uz'
        ? `Hamkor «${biz?.name || bizId}» "${category}" böyiça kamçilikni tuzatganini maʼlum qildi.`
        : lang === 'ru'
          ? `Партнёр «${biz?.name || bizId}» сообщил об устранении проблемы в категории «${category}».`
          : `Partner "${biz?.name || bizId}" reported resolving the issue under "${category}".`;
    setChatMessages((prev) => [
      ...prev,
      {
        id: `fixed_${Date.now()}`,
        sender: 'agent',
        text: fixedText,
        textUz: `Hamkor «${biz?.name || bizId}» "${category}" böyiça kamçilikni tuzatganini maʼlum qildi.`,
        timestamp: new Date().toISOString(),
        isProactive: true,
      },
    ]);
    pushToast(
      lang === 'uz'
        ? `«${category}» tuzatildi — turistlarga xabar berildi.`
        : lang === 'ru'
          ? `«${category}» исправлено — туристы уведомлены.`
          : `"${category}" resolved — travelers notified.`
    );
  };

  const handleLanguageSwitch = (nextLang: Lang) => {
    setLang(nextLang);
    setAgentLang(nextLang);
    setChatMessages((prev) =>
      prev.map((m) =>
        m.id === 'msg_welcome' ? { ...m, text: getWelcomeText(nextLang) } : m
      )
    );
  };

  const currentLangOpt = LANG_OPTIONS.find((o) => o.code === lang) || LANG_OPTIONS[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col text-[#111827]">
        {/* Liquid Glass Top Navigation Bar */}
        <header className="sticky top-0 z-40 glass-header">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('home');
              }}
              className="shrink-0"
              aria-label={UI_TEXT.brand}
            >
              <BrandLogo />
            </a>

            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-neutral-600">
              {NAV_SECTIONS.map((sec) => {
                const active = activeSection === sec;
                return (
                  <a
                    key={sec}
                    href={`#${sec}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo(sec);
                    }}
                    className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-[#0F766E] font-semibold'
                        : 'hover:text-neutral-900'
                    }`}
                  >
                    {NAV_LABELS[sec][lang]}
                    {active && (
                      <motion.span
                        layoutId="nav-active-underline"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#0F766E] rounded-full"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              {/* Single Collapsible Liquid Glass Language Selector with Flag */}
              <div className="relative" ref={langMenuRef}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setLangMenuOpen((open) => !open);
                    setKabinetMenuOpen(false);
                  }}
                  aria-expanded={langMenuOpen}
                  aria-haspopup="listbox"
                  aria-label="Language switcher"
                  className="h-9 px-2.5 glass-well rounded-lg inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-800 hover:bg-white/90 transition-colors cursor-pointer"
                >
                  <FlagIcon lang={currentLangOpt.code} />
                  <span>{currentLangOpt.short}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-neutral-500 transition-transform duration-200 ${
                      langMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </motion.button>

                <AnimatePresence>
                  {langMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.96 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      role="listbox"
                      aria-label="Select language"
                      className="absolute right-0 mt-2 w-36 rounded-xl bg-white/95 backdrop-blur-xl border border-white/85 shadow-lg p-1.5 z-50 space-y-0.5"
                    >
                      {LANG_OPTIONS.map((opt) => {
                        const isSelected = lang === opt.code;
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              handleLanguageSwitch(opt.code);
                              setLangMenuOpen(false);
                            }}
                            className={`w-full h-9 px-2.5 rounded-lg flex items-center justify-between text-xs font-semibold transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#0F766E]/12 text-[#0F766E]'
                                : 'text-neutral-700 hover:bg-neutral-100/80 hover:text-neutral-900'
                            }`}
                          >
                            <span className="inline-flex items-center gap-2">
                              <FlagIcon lang={opt.code} />
                              <span>{opt.short}</span>
                            </span>
                            <span className="text-[11px] font-normal text-neutral-500">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Kabinet Dropdown Menu Button (Admin / Biznes / Monitoring) */}
              <div className="relative hidden sm:block" ref={kabinetMenuRef}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setKabinetMenuOpen((open) => !open);
                    setLangMenuOpen(false);
                  }}
                  aria-expanded={kabinetMenuOpen}
                  aria-haspopup="menu"
                  className={`h-9 px-3.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeSection === 'kabinet'
                      ? 'btn-liquid-primary ring-2 ring-[#0F766E]/30'
                      : 'btn-liquid-primary'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{NAV_LABELS.kabinet[lang]}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 opacity-85 transition-transform duration-200 ${
                      kabinetMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </motion.button>

                <AnimatePresence>
                  {kabinetMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.96 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      role="menu"
                      aria-label={NAV_LABELS.kabinet[lang]}
                      className="absolute right-0 mt-2 w-52 rounded-xl bg-white/95 backdrop-blur-xl border border-white/85 shadow-lg p-1.5 z-50 space-y-0.5"
                    >
                      {(
                        [
                          {
                            mode: 'admin' as CabinetPanelMode,
                            icon: <ShieldCheck className="w-4 h-4 text-[#0F766E]" />,
                            label: { uz: 'Admin paneli', en: 'Admin Panel', ru: 'Админ-панель' },
                          },
                          {
                            mode: 'biznes' as CabinetPanelMode,
                            icon: <Briefcase className="w-4 h-4 text-[#0F766E]" />,
                            label: { uz: 'Biznes paneli', en: 'Business Panel', ru: 'Панель бизнеса' },
                          },
                          {
                            mode: 'monitoring' as CabinetPanelMode,
                            icon: <Activity className="w-4 h-4 text-[#0F766E]" />,
                            label: {
                              uz: 'Monitoring paneli',
                              en: 'Monitoring Panel',
                              ru: 'Панель мониторинга',
                            },
                          },
                        ] as const
                      ).map((item) => {
                        const isSelected =
                          activeSection === 'kabinet' && kabinetPanelMode === item.mode;
                        return (
                          <button
                            key={item.mode}
                            type="button"
                            role="menuitem"
                            onClick={() => openKabinetPanel(item.mode)}
                            className={`w-full h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#0F766E]/12 text-[#0F766E]'
                                : 'text-neutral-700 hover:bg-neutral-100/80 hover:text-neutral-900'
                            }`}
                          >
                            {item.icon}
                            <span>{item.label[lang]}</span>
                          </button>
                        );
                      })}
                      <div className="my-1 border-t border-neutral-200/70" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => openKabinetPanel('overview')}
                        className={`w-full h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                          activeSection === 'kabinet' && kabinetPanelMode === 'overview'
                            ? 'bg-[#0F766E]/12 text-[#0F766E]'
                            : 'text-neutral-600 hover:bg-neutral-100/80 hover:text-neutral-900'
                        }`}
                      >
                        <User className="w-4 h-4 text-neutral-500" />
                        <span>
                          {lang === 'uz'
                            ? 'Turist kabineti'
                            : lang === 'ru'
                              ? 'Кабинет туриста'
                              : 'Traveler Overview'}
                        </span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setMobileNavOpen((o) => !o)}
                aria-label="Toggle navigation"
                className="lg:hidden w-10 h-10 rounded-lg glass-subtle flex items-center justify-center text-neutral-700 hover:bg-white/80 cursor-pointer"
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </motion.button>
            </div>
          </div>

          <AnimatePresence>
            {mobileNavOpen && (
              <motion.nav
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="lg:hidden border-t border-white/60 bg-white/90 backdrop-blur-xl px-4 py-3 space-y-2"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {NAV_SECTIONS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => navigateTo(sec)}
                      className={`h-10 px-3 text-left text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        activeSection === sec
                          ? 'bg-[#0F766E]/12 text-[#0F766E] font-semibold'
                          : 'text-neutral-700 hover:bg-white/80'
                      }`}
                    >
                      {NAV_LABELS[sec][lang]}
                    </button>
                  ))}
                </div>
                <div className="pt-2 border-t border-neutral-200/60 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => openKabinetPanel('admin')}
                    className="h-9 px-3 text-left text-xs font-semibold rounded-lg glass-subtle text-neutral-800 hover:bg-white/90 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
                    <span>
                      {lang === 'uz' ? 'Admin paneli' : lang === 'ru' ? 'Админ-панель' : 'Admin Panel'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openKabinetPanel('biznes')}
                    className="h-9 px-3 text-left text-xs font-semibold rounded-lg glass-subtle text-neutral-800 hover:bg-white/90 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Briefcase className="w-4 h-4 text-[#0F766E]" />
                    <span>
                      {lang === 'uz'
                        ? 'Biznes paneli'
                        : lang === 'ru'
                          ? 'Панель бизнеса'
                          : 'Business Panel'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openKabinetPanel('monitoring')}
                    className="h-9 px-3 text-left text-xs font-semibold rounded-lg glass-subtle text-neutral-800 hover:bg-white/90 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Activity className="w-4 h-4 text-[#0F766E]" />
                    <span>
                      {lang === 'uz'
                        ? 'Monitoring paneli'
                        : lang === 'ru'
                          ? 'Панель мониторинга'
                          : 'Monitoring Panel'}
                    </span>
                  </button>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        {/* Main Content Viewport with Liquid Crossfade Transition */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeSection === 'home' && (
                <HomeSection
                  lang={lang}
                  searchOrigin={plan.originCustomName}
                  searchDate={plan.startDate}
                  searchDays={plan.days}
                  searchPeople={plan.people}
                  searchBudget={plan.budget}
                  searchTravelStyle={plan.travelStyle || 'tarixiy'}
                  addedPlaceIds={addedPlaceIds}
                  onChangeOrigin={(val) => handleUpdatePlanInputs({ originCustomName: val })}
                  onChangeDate={(val) => handleUpdatePlanInputs({ startDate: val })}
                  onChangeDays={(val) => handleUpdatePlanInputs({ days: val })}
                  onChangePeople={(val) => handleUpdatePlanInputs({ people: val })}
                  onChangeBudget={(val) => handleUpdatePlanInputs({ budget: val })}
                  onChangeTravelStyle={(val) => handleUpdatePlanInputs({ travelStyle: val })}
                  onSubmitSearch={handleHomeSearchSubmit}
                  onNavigate={navigateTo}
                  onOpenPlaceDetail={setDetailPlace}
                  onAddPlaceToPlan={handleAddPlaceToPlan}
                  onOpenDownloadModal={() => setDownloadModalOpen(true)}
                />
              )}

              {activeSection === 'katalog' && (
                <CatalogSection
                  lang={lang}
                  selectedHotelId={plan.hotelId}
                  addedPlaceIds={addedPlaceIds}
                  onAddPlaceToPlan={handleAddPlaceToPlan}
                  onSelectHotel={handleConfirmSelectHotel}
                  onOpenPlaceDetail={setDetailPlace}
                />
              )}

              {activeSection === 'plan' && (
                <PlannerSection
                  lang={lang}
                  plan={plan}
                  origin={resolvedOrigin}
                  breakdown={breakdown}
                  activeDayIndex={activeDayIndex}
                  isPlanningAI={isPlanningAI}
                  approvedCashbackRules={approvedCashbackRules}
                  onChangeDayIndex={setActiveDayIndex}
                  onUpdatePlanInputs={handleUpdatePlanInputs}
                  onGenerateAIPlan={(prompt) => handleGeneratePlan(prompt)}
                  onRemovePlaceFromDay={(dayIdx, placeIdx) => {
                    const removedId = plan.dayPlaces[dayIdx]?.[placeIdx];
                    const removedPlace = PLACES.find((p) => p.id === removedId);
                    const nights = Math.max(0, plan.days - 1);
                    const effectivePrice =
                      removedPlace && removedPlace.category === 'kechki' && nights >= 1
                        ? 0
                        : removedPlace?.price || 0;
                    const delta = effectivePrice * plan.people;

                    setPlan((prev) => {
                      const nextDays = prev.dayPlaces.map((d) => [...d]);
                      if (nextDays[dayIdx]) {
                        nextDays[dayIdx].splice(placeIdx, 1);
                      }
                      const anyLeft = nextDays.some((d) => d.length > 0);
                      const noOtherSelections =
                        !prev.hotelId &&
                        !prev.transportId &&
                        prev.tailorOrders.length === 0 &&
                        (prev.addedOfferings?.length || 0) === 0;
                      return {
                        ...prev,
                        hasPlan: anyLeft ? prev.hasPlan : !noOtherSelections && prev.hasPlan,
                        dayPlaces: anyLeft ? nextDays : noOtherSelections ? [] : nextDays,
                        budget: Math.max(250000, prev.budget - delta),
                      };
                    });
                  }}
                  onAddPlaceToDay={(dayIdx, placeId) => {
                    const p = PLACES.find((item) => item.id === placeId);
                    if (p) {
                      setActiveDayIndex(dayIdx);
                      handleAddPlaceToPlan(p);
                    }
                  }}
                  onRemoveOffering={handleRemoveOffering}
                  onToggleTransportTicketExclusion={handleToggleTransportTicketExclusion}
                  onToggleLandingExclusion={handleToggleLandingExclusion}
                  onToggleHotelExclusion={handleToggleHotelExclusion}
                  onTogglePlaceTicketExclusion={handleTogglePlaceTicketExclusion}
                  onOpenHotelModal={() => setHotelModalOpen(true)}
                  onNavigate={navigateTo}
                />
              )}

              {activeSection === 'yol' && (
                <RoadSection
                  lang={lang}
                  origin={resolvedOrigin}
                  originInputValue={plan.originCustomName}
                  selectedTransportId={plan.transportId}
                  landingHub={plan.landingHub}
                  passStatus={passStatus}
                  shuttles={shuttles}
                  peopleCount={plan.people}
                  onChangeOriginText={(val) => handleUpdatePlanInputs({ originCustomName: val })}
                  onSelectTransport={(opt: TransportOption) => {
                    setPlan((prev) => ({ ...prev, hasPlan: true, transportId: opt.id }));
                    pushToast(`${TRANSPORT_NAMES[opt.nameKey]?.[lang] || opt.nameKey}`);
                  }}
                  onChangeLandingHub={(hub: LandingHubId) => {
                    setPlan((prev) => ({ ...prev, landingHub: hub }));
                  }}
                  onChangePassStatus={handleChangePassStatus}
                  onSwitchToTrain={handleSwitchToTrain}
                  onRequestBookShuttle={handleRequestBookShuttle}
                />
              )}

              {activeSection === 'buyurtma' && (
                <OrdersSection
                  lang={lang}
                  daysCount={plan.days}
                  tailorOrders={plan.tailorOrders}
                  day1PlaceIds={plan.dayPlaces[0] || []}
                  onRequestTailorOrder={handleRequestTailorOrder}
                  onAddEveningEvent={handleAddEveningEvent}
                />
              )}

              {activeSection === 'keshbek' && (
                <CashbackSection
                  lang={lang}
                  wallet={wallet}
                  pool={pool}
                  approvedCashbackRules={approvedCashbackRules}
                  onScanReceipt={handleScanReceipt}
                  onRedeemPoints={handleRedeemPoints}
                />
              )}

              {activeSection === 'agent' && (
                <AgentSection
                  lang={lang}
                  agentLang={agentLang}
                  messages={chatMessages}
                  isChatLoading={isChatLoading}
                  isSubmittingFeedback={isSubmittingFeedback}
                  approvedCashbackRules={approvedCashbackRules}
                  voiceAutoSpeak={voiceAutoSpeak}
                  isSpeakingVoice={isSpeakingVoice}
                  isChatRecording={isChatRecording}
                  isChatTranscribing={isChatTranscribing}
                  isVoiceMode={isVoiceMode}
                  voiceState={voiceState}
                  micLevel={micLevel}
                  micPermissionBlocked={micPermissionBlocked}
                  onChangeAgentLang={setAgentLang}
                  onSendMessage={handleSendChatMessage}
                  onSubmitFeedback={handleSubmitFeedback}
                  onOpenDownloadModal={() => setDownloadModalOpen(true)}
                  onToggleVoiceAutoSpeak={() => setVoiceAutoSpeak((v) => !v)}
                  onToggleVoiceRecording={toggleChatVoiceRecording}
                  onToggleVoiceMode={handleToggleVoiceMode}
                  onSpeakMessage={(txt, l) => void speakVoiceText(txt, l)}
                  onStopSpeaking={stopVoiceSpeaking}
                  onNotifyToast={pushToast}
                />
              )}

              {activeSection === 'imkoniyatlar' && (
                <CapabilitiesSection
                  lang={lang}
                  passStatus={passStatus}
                  approvedCashbackRules={approvedCashbackRules}
                  wallet={wallet}
                  onNavigate={navigateTo}
                />
              )}

              {activeSection === 'tarix' && (
                <HistorySection lang={lang} onNavigate={navigateTo} />
              )}

              {activeSection === 'kabinet' && (
                <CabinetSection
                  lang={lang}
                  agentLang={agentLang}
                  plan={plan}
                  origin={resolvedOrigin}
                  breakdown={breakdown}
                  weatherDays={weatherDays}
                  wallet={wallet}
                  passStatus={passStatus}
                  stats={stats}
                  shuttles={shuttles}
                  feedbacks={feedbacks}
                  impressions={impressions}
                  touristImpressions={touristImpressions}
                  isSubmittingImpression={isSubmittingImpression}
                  aiInsightsByScope={aiInsightsByScope}
                  aiInsightsLoadingScope={aiInsightsLoadingScope}
                  pool={pool}
                  bizSalesCounts={bizSalesCounts}
                  cashbackRequests={cashbackRequests}
                  chatMessages={chatMessages}
                  isChatLoading={isChatLoading}
                  voiceAutoSpeak={voiceAutoSpeak}
                  isSpeakingVoice={isSpeakingVoice}
                  isChatRecording={isChatRecording}
                  isChatTranscribing={isChatTranscribing}
                  isVoiceMode={isVoiceMode}
                  voiceState={voiceState}
                  micLevel={micLevel}
                  micPermissionBlocked={micPermissionBlocked}
                  panelMode={kabinetPanelMode}
                  onChangePanelMode={setKabinetPanelMode}
                  onNavigate={navigateTo}
                  onChangePassStatus={handleChangePassStatus}
                  onMarkIssueFixed={handleMarkIssueFixed}
                  onRecordBizSale={handleRecordBizSale}
                  onSendCashbackRequest={handleSendCashbackRequest}
                  onRespondCashbackRequest={handleRespondCashbackRequest}
                  onSubmitImpression={handleSubmitImpression}
                  onRequestAIInsights={handleRequestAIInsights}
                  onUpdatePlanFields={handleUpdatePlanInputs}
                  onAddPlaceToDay={handleAddPlaceToDay}
                  onRemovePlaceFromDay={handleRemovePlaceFromDay}
                  onSwapOutdoorToIndoor={handleSwapOutdoorToIndoor}
                  onSendChatMessage={handleSendChatMessage}
                  onToggleVoiceAutoSpeak={() => setVoiceAutoSpeak((v) => !v)}
                  onToggleVoiceRecording={toggleChatVoiceRecording}
                  onToggleVoiceMode={handleToggleVoiceMode}
                  onSpeakMessage={(txt, l) => void speakVoiceText(txt, l)}
                  onStopSpeaking={stopVoiceSpeaking}
                  onNotifyToast={pushToast}
                />
              )}

              {activeSection === 'hokimlik' && (
                <HokimlikSection
                  lang={lang}
                  initialTab={hokimlikInitialTab}
                  stats={stats}
                  passStatus={passStatus}
                  feedbacks={feedbacks}
                  impressions={impressions}
                  aiInsights={aiInsightsByScope.monitoring}
                  isLoadingAIInsights={aiInsightsLoadingScope === 'monitoring'}
                  pool={pool}
                  plan={plan}
                  origin={resolvedOrigin}
                  bizSalesCounts={bizSalesCounts}
                  cashbackRequests={cashbackRequests}
                  onRecordBizSale={handleRecordBizSale}
                  onSendCashbackRequest={handleSendCashbackRequest}
                  onRespondCashbackRequest={handleRespondCashbackRequest}
                  onMarkIssueFixed={handleMarkIssueFixed}
                  onRequestAIInsights={(bizId) =>
                    handleRequestAIInsights(bizId ? 'business' : 'monitoring', bizId)
                  }
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Quiet Frosted Footer */}
        <footer className="border-t border-white/75 bg-white/65 backdrop-blur-xl mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-neutral-500">
            <div className="flex flex-wrap items-center gap-3">
              <BrandLogo />
              <span aria-hidden="true">·</span>
              <span>
                {lang === 'uz'
                  ? 'Namangan viloyati turistik platformasi'
                  : lang === 'ru'
                    ? 'Туристическая платформа Наманганской области'
                    : 'Namangan Regional Tourism Platform'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigateTo('katalog')}
                className="hover:text-neutral-900 cursor-pointer"
              >
                {NAV_LABELS.katalog[lang]}
              </button>
              <button
                type="button"
                onClick={() => navigateTo('imkoniyatlar')}
                className="hover:text-neutral-900 cursor-pointer"
              >
                {NAV_LABELS.imkoniyatlar[lang]}
              </button>
              <button
                type="button"
                onClick={() => navigateTo('tarix')}
                className="hover:text-neutral-900 cursor-pointer"
              >
                {NAV_LABELS.tarix[lang]}
              </button>
              <button
                type="button"
                onClick={() => navigateTo('kabinet')}
                className="hover:text-neutral-900 cursor-pointer"
              >
                {NAV_LABELS.kabinet[lang]}
              </button>
            </div>
          </div>
        </footer>

        {/* Animated Modals */}
        <PlaceDetailModal
          place={detailPlace}
          lang={lang}
          addedPlaceIds={addedPlaceIds}
          addedOfferingIds={addedOfferingIds}
          impressions={impressions}
          onClose={() => setDetailPlace(null)}
          onAddToPlan={handleAddPlaceToPlan}
          onAddOffering={handleAddNearbyOffering}
          onViewPlan={() => navigateTo('plan')}
        />

        <HotelModal
          isOpen={hotelModalOpen}
          lang={lang}
          currentHotelId={plan.hotelId}
          nights={breakdown.nights}
          rooms={breakdown.rooms}
          onSelectHotel={(hotel) => {
            setPlan((prev) => ({ ...prev, hasPlan: true, hotelId: hotel.id }));
            pushToast(`${hotel.name[lang]}`);
          }}
          onClose={() => setHotelModalOpen(false)}
        />

        <ConfirmModal
          isOpen={confirmState.isOpen}
          lang={lang}
          title={confirmState.title}
          body={confirmState.body}
          priceText={confirmState.priceText}
          onConfirm={confirmState.onConfirm}
          onClose={() => setConfirmState((s) => ({ ...s, isOpen: false }))}
        />

        <DownloadModal
          isOpen={downloadModalOpen}
          lang={lang}
          onSelectLanguage={handleLanguageSwitch}
          onClose={() => setDownloadModalOpen(false)}
        />

        {/* Animated Frosted Toast Notifications */}
        <div
          className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] sm:w-auto pointer-events-none"
          aria-live="polite"
        >
          <AnimatePresence>
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={`pointer-events-auto rounded-xl border px-4 py-3 text-xs font-medium backdrop-blur-xl shadow-lg ${
                  toast.tone === 'error'
                    ? 'bg-red-900/90 border-red-400/30 text-white'
                    : toast.tone === 'warning'
                      ? 'bg-amber-900/90 border-amber-400/30 text-white'
                      : 'bg-neutral-900/88 border-white/15 text-white'
                }`}
              >
                {toast.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
