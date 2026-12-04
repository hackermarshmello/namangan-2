export type Lang = 'uz' | 'en' | 'ru';

export type SectionId =
  | 'home'
  | 'katalog'
  | 'imkoniyatlar'
  | 'tarix'
  | 'kabinet'
  | 'plan'
  | 'yol'
  | 'buyurtma'
  | 'keshbek'
  | 'agent'
  | 'hokimlik';

export type PassStatus = 'open' | 'snow_warning' | 'closed';

export type PlaceCategory =
  | 'tarix'
  | 'ziyorat'
  | 'tabiat'
  | 'hunarmand'
  | 'taom'
  | 'xarid'
  | 'kechki'
  | 'mehmonxona';

export type InterestKey =
  | 'tarix'
  | 'ziyorat'
  | 'tabiat'
  | 'hunar'
  | 'xarid'
  | 'biznes'
  | 'sanat'
  | 'pichoq'
  | 'festival';

export type LandingHubId = 'namangan_airport' | 'namangan_rail' | 'tashkent_transfer';
export type LocalTransitMode = 'bus' | 'taxi' | 'walk';
export type TripPace = 'relaxed' | 'balanced' | 'active';
export type HotelWaiverReason = 'none' | 'company' | 'voucher';
export type ForceMajeureMode =
  | 'none'
  | 'weather_storm'
  | 'road_closed'
  | 'flight_delay'
  | 'price_surge';

export interface AIPlanPatch {
  days?: number;
  budgetUSD?: number;
  arrivalTime?: string;
  landingHub?: LandingHubId;
  localTransitMode?: LocalTransitMode;
  transportId?: string;
  hotelId?: string;
  excludeTransportTicket?: boolean;
  excludeHotelCost?: boolean;
  excludeLandingTransfer?: boolean;
  addPlaceIds?: string[];
  removePlaceIds?: string[];
  swapOutdoorToIndoor?: boolean;
  manualAdjustmentUSD?: number;
  manualAdjustmentNote?: string;
  summaryUz?: string;
}

export interface TrilingualText {
  uz: string;
  en: string;
  ru: string;
}

export type NearbyOfferingType = 'tailor' | 'souvenir' | 'historical' | 'attraction' | 'dining';

export interface NearbyOffering {
  id: string;
  placeId: string;
  type: NearbyOfferingType;
  name: TrilingualText;
  description: TrilingualText;
  distanceMeters: number;
  price: number; // UZS equivalent
  perPerson: boolean;
  partnerBizId?: string;
}

export interface AddedOfferingItem {
  id: string;
  placeId: string;
  name: TrilingualText;
  price: number;
  perPerson: boolean;
  type: NearbyOfferingType;
}

export type TransportWaiverReason =
  | 'none'
  | 'company'
  | 'prepaid'
  | 'private'
  | 'voucher';

export interface CashbackPartnerRequest {
  id: string;
  fromBizId: string;
  toBizId: string;
  percent: number;
  minSpendUZS: number;
  locationScope: 'nearby' | 'other_address';
  note: TrilingualText;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface PartnerBusiness {
  id: string;
  name: string;
  address: TrilingualText;
  areaKey: string;
  placeId?: string;
  nearbyBizIds: string[];
  image: string;
}

export interface Place {
  id: string;
  name: TrilingualText;
  description: TrilingualText;
  area: TrilingualText;
  areaKey: string;
  coords: [number, number]; // [lat, lng]
  hours: [number, number]; // [openHour, closeHour] e.g. [9, 18] or [18, 23]
  price: number; // UZS per person
  duration: number; // minutes
  tags: string[];
  category: Exclude<PlaceCategory, 'mehmonxona'>;
  rating: number;
  partner: boolean;
  image?: string;
  nearbyOfferings?: NearbyOffering[];
}

export interface Hotel {
  id: string;
  name: TrilingualText;
  area: TrilingualText;
  areaKey: string;
  coords: [number, number];
  pricePerNight: number;
  rating: number;
  description: TrilingualText;
  partner: boolean;
  image?: string;
}

export interface TransportOption {
  id: string;
  nameKey: string;
  hours: number;
  priceRoundTrip: number;
  passRisk: boolean;
  ticketUrl: string;
  providerLabel: string;
}

export interface Origin {
  id: string;
  names: TrilingualText;
  aliases: string[];
  passRoute: boolean;
  estimated?: boolean;
  transportOptions: TransportOption[];
}

export interface TailorProduct {
  id: string;
  name: TrilingualText;
  description: TrilingualText;
  price: number;
  partnerBizId: string;
  image?: string;
}

export interface TailorOrder {
  id: string;
  productId: string;
  productName: TrilingualText;
  price: number;
  createdAt: string;
}

export interface EveningEvent {
  id: string;
  placeId: string;
  name: TrilingualText;
  timeRange: string;
  regularPrice: number;
  description: TrilingualText;
  image?: string;
}

export interface ShuttleDeparture {
  id: string;
  time: string;
  route: string;
  priceRoundTrip: number;
  seatsTotal: number;
  seatsLeft: number;
}

export interface PlanState {
  hasPlan?: boolean;
  originId: string;
  originCustomName: string;
  startDate: string;
  arrivalTime: string;
  days: number;
  people: number;
  budget: number;
  travelStyle?: 'tarixiy' | 'ananaviy' | 'tabiat' | 'biznes' | 'gastro' | 'ziyorat';
  interests: InterestKey[];
  pace: TripPace;
  dayPlaces: string[][];
  hotelId: string;
  transportId: string;
  landingHub: LandingHubId;
  excludeLandingTransfer: boolean;
  localTransitMode: LocalTransitMode;
  excludeHotelCost: boolean;
  hotelWaiverReason: HotelWaiverReason;
  breakfastIncluded: boolean;
  aiNote: string;
  usedFallbackPlanner: boolean;
  tailorOrders: TailorOrder[];
  addedOfferings: AddedOfferingItem[];
  excludeTransportTicket: boolean;
  transportWaiverReason: TransportWaiverReason;
  excludedPlaceTicketIds: string[];
  transportPriceOverrideUZS?: number | null;
  hotelNightOverrideUZS?: number | null;
  manualAdjustmentUZS?: number;
  manualAdjustmentNote?: string;
  forceMajeureMode?: ForceMajeureMode;
}

export interface WalletHistoryItem {
  id: string;
  type: 'earn' | 'redeem' | 'feedback_bonus';
  bizId: string;
  bizName: string;
  purchaseAmount: number;
  pointsDelta: number;
  note: string;
  timestamp: string;
}

export interface WalletState {
  balancesBySource: Record<string, number>;
  feedbackBonus: number;
  history: WalletHistoryItem[];
}

export interface PoolEntry {
  given: number;
  redeemed: number;
}

export type PoolMap = Record<string, PoolEntry>;

export type FeedbackSentiment = 'ijobiy' | 'neytral' | 'salbiy';

export interface FeedbackItem {
  id: string;
  bizId: string;
  stars: number;
  textUz: string;
  original: string;
  sentiment: FeedbackSentiment;
  categories: string[];
  fixed: boolean;
  notifiedTourists?: boolean;
  createdAt: string;
}

export interface PlaceImpression {
  id: string;
  placeId: string;
  bizId?: string;
  authorName: string;
  originCountry: string;
  rating: number;
  valueForMoney: number;
  text: string;
  photoUrl?: string;
  createdAt: string;
  aiSentiment: FeedbackSentiment;
  aiValueVerdict: 'high_value' | 'fair_value' | 'overpriced';
  aiSummaryUz: string;
  aiStrengths: string[];
  aiWeaknesses: string[];
  locationVerified?: boolean;
  verifiedDistanceMeters?: number;
}

export interface AIInsightsResponse {
  scope: 'admin' | 'monitoring' | 'business';
  headline: string;
  flowAnalysis: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  generatedAt: string;
  usedGemini: boolean;
}

export interface AppStats {
  plans: number;
  shuttleSeats: number;
  tailorOrders: number;
  eveningEvents: number;
  feedbacks: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  textUz?: string;
  timestamp: string;
  isProactive?: boolean;
  error?: boolean;
  appliedPlanSummary?: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'success' | 'warning' | 'error' | 'info';
}

export interface ScheduledStop {
  place: Place;
  arrivalMin: number;
  startMin: number;
  endMin: number;
  travelMin: number;
  distanceKm: number;
  mayBeClosed: boolean;
  isStayBonusFree: boolean;
  effectivePrice: number;
}

export interface DayWeather {
  date: string;
  monthIndex: number;
  icon: 'sun' | 'cloud' | 'rain' | 'snow';
  tempMax: number;
  tempMin: number;
  precipChance: number;
  isSnow: boolean;
}
