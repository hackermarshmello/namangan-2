import {
  Place,
  Hotel,
  Origin,
  PlanState,
  ScheduledStop,
  DayWeather,
  InterestKey,
  Lang,
} from '../types';
import { PLACES, HOTELS, NAMANGAN_CLIMATE } from '../data/catalog';

export function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export function formatMinutes(totalMin: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMin)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function buildRuleBasedPlan(params: {
  days: number;
  budget: number;
  people: number;
  interests: InterestKey[];
  transportCostTotal: number;
  pace?: 'relaxed' | 'balanced' | 'active';
}): { dayPlaces: string[][]; hotelId: string; note: string } {
  const isHalfDay = params.days === 0.5;
  const daysCount = isHalfDay ? 1 : Math.max(1, Math.min(7, Math.round(params.days)));
  const rooms = Math.max(1, Math.ceil(params.people / 2));
  const nights = isHalfDay ? 0 : Math.max(0, daysCount - 1);
  const pace = params.pace || 'balanced';
  const maxPerDay = isHalfDay ? 3 : pace === 'relaxed' ? 3 : pace === 'active' ? 5 : 4;

  // Pick best-rated hotel fitting remaining budget; fallback to cheapest
  const sortedByRating = [...HOTELS].sort((a, b) => b.rating - a.rating);
  const remainingForHotel = Math.max(0, params.budget - params.transportCostTotal) * 0.45;
  const affordable = sortedByRating.find(
    (h) => h.pricePerNight * nights * rooms <= remainingForHotel
  );
  const cheapest = [...HOTELS].sort((a, b) => a.pricePerNight - b.pricePerNight)[0];
  const hotel = nights === 0 ? sortedByRating[0] : affordable || cheapest;

  const hasFestival = params.interests.includes('festival');
  const hasSanat = params.interests.includes('sanat');
  const hasPichoq = params.interests.includes('pichoq');
  const hasZiyoratOrTabiat =
    params.interests.includes('ziyorat') || params.interests.includes('tabiat');
  const hasHunarOrTarix =
    params.interests.includes('hunar') || params.interests.includes('tarix');
  const hasBizOrXarid =
    params.interests.includes('biznes') || params.interests.includes('xarid');

  const day1City = isHalfDay
    ? [
        hasPichoq ? 'chust_knife_forge' : hasFestival ? 'namangan_rose_greenhouse' : 'khoja_amin',
        hasSanat ? 'namangan_museum_theater' : 'mulla_qirgiz',
        'vodiy_osh',
      ]
    : ['bobur_park', 'mulla_qirgiz', 'vodiy_osh', 'chorsu_bazaar'];

  if (!isHalfDay && daysCount >= 2) {
    day1City.push(hasSanat ? 'maqom_evening' : 'night_flower_show');
  }

  const festivalDay = ['namangan_rose_greenhouse', 'bobur_park', 'saroy_dining', 'night_flower_show'];
  const knifeDay = ['chust_knife_forge', 'chust_artisans', 'axikent', 'saroy_dining'];
  const artDay = ['namangan_museum_theater', 'khoja_amin', 'vodiy_osh', 'maqom_evening'];
  const chortoqDay = ['sulton_uvays', 'chortoq_choyxona', 'chortoq_springs'];
  const businessDay = ['namangan_footwear_showroom', 'namangan_textile', 'namangan_atelier', 'vodiy_osh'];
  const nanayDay = ['nanay_eco_gorge', 'chortoq_choyxona', 'chortoq_springs'];
  const relaxDay = ['khoja_amin', 'ota_valikhon', 'saroy_dining', 'bobur_park'];

  const secondaryDays: string[][] = [];
  if (hasPichoq) secondaryDays.push(knifeDay);
  if (hasFestival) secondaryDays.push(festivalDay);
  if (hasSanat) secondaryDays.push(artDay);
  if (hasZiyoratOrTabiat) secondaryDays.push(chortoqDay, nanayDay);
  if (hasBizOrXarid) secondaryDays.push(businessDay);
  if (hasHunarOrTarix && !hasPichoq) secondaryDays.push(knifeDay);

  for (const cand of [festivalDay, knifeDay, chortoqDay, businessDay, artDay, nanayDay, relaxDay]) {
    if (!secondaryDays.includes(cand)) {
      secondaryDays.push(cand);
    }
  }

  const dayPlaces: string[][] = [day1City.slice(0, maxPerDay + (daysCount >= 2 ? 1 : 0))];
  for (let i = 1; i < daysCount; i++) {
    dayPlaces.push([...secondaryDays[(i - 1) % secondaryDays.length]].slice(0, maxPerDay));
  }

  return {
    dayPlaces,
    hotelId: hotel.id,
    note: '',
  };
}

export interface ComputedDaySchedule {
  stops: ScheduledStop[];
  totalKm: number;
}

export interface FixedTicketItem {
  id: string;
  placeId?: string;
  name: { uz: string; en: string; ru: string };
  amount: number;
  excluded: boolean;
  kind: 'transport' | 'place_ticket' | 'landing' | 'hotel';
}

export interface PlanCostBreakdown {
  grossTransportCost: number;
  transportCost: number;
  excludedTransportSavings: number;
  grossLandingCost: number;
  landingCost: number;
  excludedLandingSavings: number;
  grossHotelCost: number;
  hotelCost: number;
  excludedHotelSavings: number;
  foodCost: number;
  grossTicketsCost: number;
  ticketsCost: number;
  excludedTicketsSavings: number;
  localTransportCost: number;
  tailorCost: number;
  offeringsCost: number;
  manualAdjustmentCost: number;
  totalTicketSavings: number;
  grossTotalCost: number;
  totalCost: number;
  totalKm: number;
  rooms: number;
  nights: number;
  cars: number;
  isOvernightStay: boolean;
  budgetDiff: number; // budget - totalCost (>=0 means within budget)
  fixedTicketItems: FixedTicketItem[];
  daySchedules: ComputedDaySchedule[];
}

function parseArrivalMinutes(arrivalTime?: string): number {
  if (!arrivalTime || !arrivalTime.includes(':')) return 10 * 60;
  const [hStr, mStr] = arrivalTime.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 10 * 60;
  return Math.max(6 * 60, Math.min(20 * 60, h * 60 + m));
}

export function computePlanDetails(plan: PlanState, origin: Origin): PlanCostBreakdown {
  const placeMap = new Map<string, Place>(PLACES.map((p) => [p.id, p]));
  const selectedHotel: Hotel | undefined = HOTELS.find((h) => h.id === plan.hotelId);
  const routeStartHotel: Hotel = selectedHotel || HOTELS[0];
  const transport = origin.transportOptions.find((t) => t.id === plan.transportId);

  const isHalfDay = plan.days === 0.5;
  const daysCount = isHalfDay ? 1 : Math.max(1, Math.min(7, Math.round(plan.days)));
  const people = Math.max(1, plan.people);
  const nights = isHalfDay ? 0 : Math.max(0, daysCount - 1);
  const isOvernightStay = nights >= 1;
  const rooms = Math.max(1, Math.ceil(people / 2));
  const cars = Math.max(1, Math.ceil(people / 4));
  const excludedTicketSet = new Set(plan.excludedPlaceTicketIds || []);

  const totalPlannedPlaceIds = plan.dayPlaces.reduce((sum, d) => sum + d.length, 0);
  const hasAnyTripActivity = Boolean(
    plan.hasPlan ||
      totalPlannedPlaceIds > 0 ||
      selectedHotel ||
      transport ||
      plan.tailorOrders.length > 0 ||
      (plan.addedOfferings?.length || 0) > 0
  );

  const daySchedules: ComputedDaySchedule[] = [];
  const fixedTicketItems: FixedTicketItem[] = [];
  let totalKm = 0;
  let totalStopsCount = 0;
  let foodPlacesCostPerPerson = 0;
  let grossTicketsCostPerPerson = 0;
  let netTicketsCostPerPerson = 0;

  const hasTransportOverride =
    plan.transportPriceOverrideUZS != null && plan.transportPriceOverrideUZS >= 0;
  const effectiveTransportPerPerson = hasTransportOverride
    ? plan.transportPriceOverrideUZS!
    : transport?.priceRoundTrip || 0;
  const grossTransportCost =
    transport || hasTransportOverride ? effectiveTransportPerPerson * people : 0;
  const transportCost = plan.excludeTransportTicket ? 0 : grossTransportCost;
  const excludedTransportSavings = grossTransportCost - transportCost;

  if (grossTransportCost > 0) {
    fixedTicketItems.push({
      id: `transport_${transport?.id || 'route'}`,
      name: {
        uz: `Boriş-keliş bileti (${origin.names.uz})`,
        en: `Round-trip travel ticket (${origin.names.en})`,
        ru: `Билет туда-обратно (${origin.names.ru})`,
      },
      amount: grossTransportCost,
      excluded: Boolean(plan.excludeTransportTicket),
      kind: 'transport',
    });
  }

  // Qöniş / Landing Hub transfer cost
  const landingHub = plan.landingHub || 'namangan_rail';
  const grossLandingCost = hasAnyTripActivity
    ? landingHub === 'namangan_airport'
      ? 45000 * cars
      : landingHub === 'tashkent_transfer'
        ? 220000 * people
        : 25000 * cars
    : 0;
  const landingCost = plan.excludeLandingTransfer ? 0 : grossLandingCost;
  const excludedLandingSavings = grossLandingCost - landingCost;

  if (grossLandingCost > 0) {
    const landingLabel =
      landingHub === 'namangan_airport'
        ? {
            uz: 'Qöniş va aeroport transferi (NMA)',
            en: 'Airport Landing & Transfer (NMA)',
            ru: 'Прилёт и трансфер из аэропорта (NMA)',
          }
        : landingHub === 'tashkent_transfer'
          ? {
              uz: 'Toşkent aeroporti qöniş va ötiş transferi',
              en: 'Tashkent Landing & Transfer to Namangan',
              ru: 'Прилёт в Ташкент и трансфер в Наманган',
            }
          : {
              uz: 'Vokzalga qöniş va şahar transferi',
              en: 'Rail Station Arrival Transfer',
              ru: 'Прибытие на вокзал и трансфер',
            };
    fixedTicketItems.push({
      id: `landing_${landingHub}`,
      name: landingLabel,
      amount: grossLandingCost,
      excluded: Boolean(plan.excludeLandingTransfer),
      kind: 'landing',
    });
  }

  const day0StartMin = parseArrivalMinutes(plan.arrivalTime);

  for (let d = 0; d < daysCount; d++) {
    const ids = plan.dayPlaces[d] || [];
    let currentMin = d === 0 ? day0StartMin : 9 * 60;
    let prevCoords: [number, number] = routeStartHotel.coords;
    let dayKm = 0;
    const stops: ScheduledStop[] = [];

    for (const id of ids) {
      const place = placeMap.get(id);
      if (!place) continue;

      const distKm = haversineKm(prevCoords, place.coords);
      dayKm += distKm;
      const travelMin = Math.max(8, Math.round((distKm / 35) * 60));
      const arrivalMin = currentMin + travelMin;
      const openMin = place.hours[0] * 60;
      const closeMin = place.hours[1] * 60;
      const startMin = Math.max(arrivalMin, openMin);
      const endMin = startMin + place.duration;
      const mayBeClosed = startMin >= closeMin || endMin > closeMin;

      const isStayBonusFree = place.category === 'kechki' && isOvernightStay;
      const effectivePrice = isStayBonusFree ? 0 : place.price;

      if (place.category === 'taom') {
        foodPlacesCostPerPerson += effectivePrice;
      } else {
        grossTicketsCostPerPerson += effectivePrice;
        const isTicketExcluded = excludedTicketSet.has(place.id);
        if (!isTicketExcluded) {
          netTicketsCostPerPerson += effectivePrice;
        }
        if (effectivePrice > 0 && !fixedTicketItems.some((ft) => ft.placeId === place.id)) {
          fixedTicketItems.push({
            id: `ticket_${place.id}`,
            placeId: place.id,
            name: place.name,
            amount: effectivePrice * people,
            excluded: isTicketExcluded,
            kind: 'place_ticket',
          });
        }
      }

      stops.push({
        place,
        arrivalMin,
        startMin,
        endMin,
        travelMin,
        distanceKm: Number(distKm.toFixed(1)),
        mayBeClosed,
        isStayBonusFree,
        effectivePrice,
      });

      totalStopsCount += 1;
      currentMin = endMin;
      prevCoords = place.coords;
    }

    totalKm += dayKm;
    daySchedules.push({
      stops,
      totalKm: Number(dayKm.toFixed(1)),
    });
  }

  const hasHotelOverride =
    plan.hotelNightOverrideUZS != null && plan.hotelNightOverrideUZS >= 0;
  const effectiveHotelNightRate = hasHotelOverride
    ? plan.hotelNightOverrideUZS!
    : selectedHotel?.pricePerNight || 0;
  const grossHotelCost =
    selectedHotel || hasHotelOverride ? effectiveHotelNightRate * nights * rooms : 0;
  const hotelCost = plan.excludeHotelCost ? 0 : grossHotelCost;
  const excludedHotelSavings = grossHotelCost - hotelCost;

  if (grossHotelCost > 0) {
    const hotelLabel = selectedHotel
      ? selectedHotel.name
      : { uz: 'Mehmonxona', en: 'Hotel', ru: 'Отель' };
    fixedTicketItems.push({
      id: `hotel_${selectedHotel?.id || 'custom'}`,
      name: {
        uz: `Mehmonxona (${nights} keça · ${hotelLabel.uz})`,
        en: `Hotel (${nights} nights · ${hotelLabel.en})`,
        ru: `Отель (${nights} ноч. · ${hotelLabel.ru})`,
      },
      amount: grossHotelCost,
      excluded: Boolean(plan.excludeHotelCost),
      kind: 'hotel',
    });
  }

  const foodBasePerDay = isHalfDay ? 25000 : plan.breakfastIncluded ? 35000 : 50000;
  const hasFoodActivity = Boolean(plan.hasPlan || totalStopsCount > 0 || selectedHotel);
  const foodCost = hasFoodActivity
    ? foodPlacesCostPerPerson * people + daysCount * foodBasePerDay * people
    : 0;
  const grossTicketsCost = grossTicketsCostPerPerson * people;
  const ticketsCost = netTicketsCostPerPerson * people;
  const excludedTicketsSavings = grossTicketsCost - ticketsCost;

  const transitMode = plan.localTransitMode || 'taxi';
  const localTransportCost =
    totalStopsCount === 0 || transitMode === 'walk'
      ? 0
      : transitMode === 'bus'
        ? totalStopsCount * 4000 * people
        : Math.round(totalKm) * 3500 * cars;

  const tailorCost = plan.tailorOrders.reduce((acc, item) => acc + item.price, 0);
  const offeringsCost = (plan.addedOfferings || []).reduce(
    (acc, item) => acc + (item.perPerson ? item.price * people : item.price),
    0
  );

  const manualAdjustmentCost = plan.manualAdjustmentUZS || 0;

  const grossTotalCost =
    grossTransportCost +
    grossLandingCost +
    grossHotelCost +
    foodCost +
    grossTicketsCost +
    localTransportCost +
    tailorCost +
    offeringsCost +
    manualAdjustmentCost;

  const totalCost =
    transportCost +
    landingCost +
    hotelCost +
    foodCost +
    ticketsCost +
    localTransportCost +
    tailorCost +
    offeringsCost +
    manualAdjustmentCost;

  return {
    grossTransportCost,
    transportCost,
    excludedTransportSavings,
    grossLandingCost,
    landingCost,
    excludedLandingSavings,
    grossHotelCost,
    hotelCost,
    excludedHotelSavings,
    foodCost,
    grossTicketsCost,
    ticketsCost,
    excludedTicketsSavings,
    localTransportCost,
    tailorCost,
    offeringsCost,
    manualAdjustmentCost,
    totalTicketSavings:
      excludedTransportSavings + excludedLandingSavings + excludedHotelSavings + excludedTicketsSavings,
    grossTotalCost,
    totalCost,
    totalKm: Number(totalKm.toFixed(1)),
    rooms,
    nights,
    cars,
    isOvernightStay,
    budgetDiff: plan.budget - totalCost,
    fixedTicketItems,
    daySchedules,
  };
}

export function computeTripWeather(startDateStr: string, days: number): DayWeather[] {
  const baseDate = startDateStr ? new Date(`${startDateStr}T12:00:00`) : new Date('2026-05-15T12:00:00');
  const validDate = Number.isNaN(baseDate.getTime()) ? new Date('2026-05-15T12:00:00') : baseDate;

  const result: DayWeather[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(validDate);
    d.setDate(validDate.getDate() + i);
    const monthIndex = d.getMonth();
    const norm = NAMANGAN_CLIMATE[monthIndex] || NAMANGAN_CLIMATE[4];

    // Deterministic daily micro-variation around climate normal
    const offset = ((i % 3) - 1) * 1;
    const tempMax = norm.tempMax + offset;
    const tempMin = norm.tempMin + offset;
    const precipChance = Math.max(3, Math.min(85, norm.precipChance + (i % 2 === 0 ? 0 : 8)));

    let icon: DayWeather['icon'] = 'sun';
    if (norm.isSnow && precipChance >= 35) icon = 'snow';
    else if (precipChance >= 35) icon = 'rain';
    else if (precipChance >= 18) icon = 'cloud';

    result.push({
      date: d.toISOString().slice(0, 10),
      monthIndex,
      icon,
      tempMax,
      tempMin,
      precipChance,
      isSnow: norm.isSnow,
    });
  }
  return result;
}

export interface WeatherAdvisory {
  id: string;
  tone: 'warning' | 'info' | 'success';
  text: string;
  hasRouteAction?: boolean;
}

export function computeWeatherAdvisories(
  weatherDays: DayWeather[],
  isPassRoute: boolean,
  lang: Lang
): { advisories: WeatherAdvisory[]; highPassRisk: boolean } {
  const advisories: WeatherAdvisory[] = [];
  let highPassRisk = false;

  const firstMonth = weatherDays[0]?.monthIndex ?? 4;
  const climate = NAMANGAN_CLIMATE[firstMonth] || NAMANGAN_CLIMATE[4];

  if (isPassRoute && climate.passRisk !== 'none') {
    if (climate.passRisk === 'high' || climate.passRisk === 'very_high') {
      highPassRisk = true;
    }
    const riskTextMap = {
      low: { uz: 'past', en: 'low', ru: 'низкий' },
      medium: { uz: 'örtaça', en: 'moderate', ru: 'средний' },
      high: { uz: 'yuqori', en: 'high', ru: 'высокий' },
      very_high: { uz: 'juda yuqori', en: 'very high', ru: 'очень высокий' },
    };
    const r = riskTextMap[climate.passRisk][lang];
    advisories.push({
      id: 'pass_risk',
      tone: 'warning',
      hasRouteAction: true,
      text:
        lang === 'uz'
          ? `Qamçiq dovoni böyiça mavsumiy xavf darajasi: ${r}. Poyezd yoki Shuttle muqobillarini körib çiqing.`
          : lang === 'ru'
            ? `Сезонный риск на перевале Камчик: ${r}. Рекомендуем рассмотреть поезд или шаттл.`
            : `Seasonal Kamchik Pass risk level: ${r}. Consider rail or shuttle alternatives.`,
    });
  }

  const maxTemp = Math.max(...weatherDays.map((d) => d.tempMax));
  const minTemp = Math.min(...weatherDays.map((d) => d.tempMin));
  const maxPrecip = Math.max(...weatherDays.map((d) => d.precipChance));
  const hasFestivalSeason = weatherDays.some((d) => d.monthIndex >= 4 && d.monthIndex <= 6);

  if (maxTemp > 32) {
    advisories.push({
      id: 'hot',
      tone: 'warning',
      text:
        lang === 'uz'
          ? '32°C dan issiq kutilmoqda: suv, boş kiyim oling va oçiq joylarni ertalab yoki keçqurunga rejalaştiring.'
          : lang === 'ru'
            ? 'Ожидается выше 32°C: берите воду, головной убор и планируйте прогулки утром или вечером.'
            : 'Temperatures above 32°C expected: carry water, sun hat, and schedule outdoor walks morning/evening.',
    });
  }

  if (minTemp < 2) {
    advisories.push({
      id: 'cold',
      tone: 'warning',
      text:
        lang === 'uz'
          ? '2°C dan sovuq keçalar: issiq kiyim oling, toğ yöllarida muzlama bölişi mumkin.'
          : lang === 'ru'
            ? 'Холоднее 2°C: возьмите тёплую одежду, на горных дорогах возможен гололёд.'
            : 'Below 2°C expected: pack warm layers and watch for icy mountain roads.',
    });
  }

  if (maxPrecip >= 35) {
    advisories.push({
      id: 'rain',
      tone: 'info',
      text:
        lang === 'uz'
          ? 'Yoğingarçilik ehtimoli yuqori: soyabon oling va yopiq maskanlar (madrasa, atelye, çoyxona) qöşing.'
          : lang === 'ru'
            ? 'Высокая вероятность осадков: возьмите зонт и добавьте крытые места (медресе, ателье, чайхана).'
            : 'High precipitation probability: bring an umbrella and include indoor stops (madrasah, atelier, teahouse).',
    });
  }

  if (hasFestivalSeason) {
    advisories.push({
      id: 'festival',
      tone: 'info',
      text:
        lang === 'uz'
          ? 'May–iyul — Xalqaro Gullar Festivali mavsumi, mehmonxona va çiptalarni oldindan band qiling.'
          : lang === 'ru'
            ? 'Май–июль — сезон Международного фестиваля цветов, бронируйте отели и билеты заранее.'
            : 'May–July is International Flower Festival season — book hotels and tickets in advance.',
    });
  }

  if (advisories.length === 0) {
    advisories.push({
      id: 'comfortable',
      tone: 'success',
      text:
        lang === 'uz'
          ? 'Sayohat kunlari uçun iqlim meʼyori qulay.'
          : lang === 'ru'
            ? 'Климатические нормы на даты поездки благоприятные.'
            : 'Seasonal climate conditions are comfortable for your dates.',
    });
  }

  return { advisories, highPassRisk };
}
