import { Lang, PlaceCategory, InterestKey, SectionId } from '../types';

export const USD_RATE = 12500;

export function uzsToUsd(amountUzs: number): number {
  return amountUzs / USD_RATE;
}

export function usdToUzs(amountUsd: number): number {
  return Math.round(amountUsd * USD_RATE);
}

export const CURRENCY_LABEL: Record<Lang, string> = {
  uz: '$ USD',
  en: '$ USD',
  ru: '$ USD',
};

export const MONTH_NAMES: Record<Lang, string[]> = {
  uz: [
    'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
    'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr',
  ],
  en: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
  ru: [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
  ],
};

export function formatMoney(amountUzs: number, _lang?: Lang): string {
  const sign = amountUzs < 0 ? '-' : '';
  const absUsd = Math.abs(amountUzs) / USD_RATE;
  if (absUsd < 0.005) return '$0';
  const rounded2 = Math.round(absUsd * 100) / 100;
  if (rounded2 >= 10 || Math.abs(rounded2 - Math.round(rounded2)) < 0.005) {
    return `${sign}$${Math.round(rounded2).toLocaleString('en-US')}`;
  }
  return `${sign}$${rounded2.toFixed(2)}`;
}

export const NAV_LABELS: Record<SectionId, Record<Lang, string>> = {
  home: { uz: 'Boş sahifa', en: 'Home', ru: 'Главная' },
  katalog: { uz: 'Namangan katalogi', en: 'Namangan Catalog', ru: 'Каталог Намангана' },
  imkoniyatlar: { uz: 'Visit imkoniyatlari', en: 'Visit Features', ru: 'Возможности Visit' },
  tarix: { uz: 'Namangan viloyat tarixi', en: 'Namangan History', ru: 'История Намангана' },
  kabinet: { uz: 'Kabinet', en: 'Cabinet', ru: 'Кабинет' },
  plan: { uz: 'Reja', en: 'Planner', ru: 'План' },
  yol: { uz: 'Yöl', en: 'Route', ru: 'Маршрут' },
  buyurtma: { uz: 'Buyurtma', en: 'Orders', ru: 'Заказы' },
  keshbek: { uz: 'Keşbek', en: 'Cashback', ru: 'Кешбэк' },
  agent: { uz: 'Visit AI', en: 'Visit AI', ru: 'Visit AI' },
  hokimlik: { uz: 'Hokimlik', en: 'Analytics', ru: 'Аналитика' },
};

export const CATEGORY_LABELS: Record<PlaceCategory | 'all', Record<Lang, string>> = {
  all: { uz: 'Barçasi', en: 'All', ru: 'Все' },
  tarix: { uz: 'Tarix', en: 'History', ru: 'История' },
  ziyorat: { uz: 'Ziyorat', en: 'Pilgrimage', ru: 'Паломничество' },
  tabiat: { uz: 'Tabiat', en: 'Nature', ru: 'Природа' },
  hunarmand: { uz: 'Hunarmandlar', en: 'Artisans', ru: 'Ремесла' },
  taom: { uz: 'Taomlar', en: 'Cuisine', ru: 'Кухня' },
  xarid: { uz: 'Xarid va tekstil', en: 'Shopping & Textile', ru: 'Шопинг и текстиль' },
  kechki: { uz: 'Keçki dastur', en: 'Evening', ru: 'Вечер' },
  mehmonxona: { uz: 'Mehmonxonalar', en: 'Hotels', ru: 'Отели' },
};

export const INTEREST_LABELS: Record<InterestKey, Record<Lang, string>> = {
  tarix: { uz: 'Tarix', en: 'History', ru: 'История' },
  ziyorat: { uz: 'Ziyorat', en: 'Pilgrimage', ru: 'Паломничество' },
  tabiat: { uz: 'Tabiat va dam', en: 'Nature & Rest', ru: 'Природа и отдых' },
  hunar: { uz: 'Hunarmandçilik', en: 'Crafts', ru: 'Ремесла' },
  xarid: { uz: 'Xarid', en: 'Shopping', ru: 'Шопинг' },
  biznes: { uz: 'Biznes-tur', en: 'Business Tour', ru: 'Бизнес-тур' },
  sanat: { uz: 'Sanʼat va musiqa', en: 'Arts & Music', ru: 'Искусство и музыка' },
  pichoq: { uz: 'Çust piçoqlari', en: 'Chust Knives', ru: 'Чустские ножи' },
  festival: { uz: 'Festivallar', en: 'Festivals', ru: 'Фестивали' },
};

export const TRANSPORT_NAMES: Record<string, Record<Lang, string>> = {
  taxi_pass: {
    uz: 'Taksi (Qamçiq dovoni orqali)',
    en: 'Taxi (via Kamchik Pass)',
    ru: 'Такси (через перевал Камчик)',
  },
  shuttle: {
    uz: 'Namangan Shuttle (qulay mikroavtobus)',
    en: 'Namangan Shuttle (express van)',
    ru: 'Namangan Shuttle (экспресс-шаттл)',
  },
  intercity_bus: {
    uz: 'Şaharlararo avtobus (Avtovokzal)',
    en: 'Intercity Coach Bus',
    ru: 'Междугородний автобус',
  },
  train: {
    uz: 'Temir yöl (Afrosiyob / tezyurar poyezd)',
    en: 'Railway (express train)',
    ru: 'Железная дорога (скоростной поезд)',
  },
  flight: {
    uz: 'Aviareys (töğridan-töğri Namanganga)',
    en: 'Flight (direct to Namangan)',
    ru: 'Авиарейс (прямой в Наманган)',
  },
  flight_tashkent: {
    uz: 'Aviareys (töğridan-töğri yoki Toşkent orqali)',
    en: 'Flight (direct or via Tashkent)',
    ru: 'Авиарейс (прямой или через Ташкент)',
  },
  electric_train: {
    uz: 'Vodiy elektropoyezdi',
    en: 'Valley Electric Train',
    ru: 'Долинная электричка',
  },
  valley_taxi: {
    uz: 'Vodiy taksisi (töğridan-töğri)',
    en: 'Valley Taxi (direct)',
    ru: 'Такси по долине (прямое)',
  },
  border_car: {
    uz: 'Avtomobil yöli (çegara punkti orqali)',
    en: 'Highway (via border crossing)',
    ru: 'Автодорога (через погранпереход)',
  },
};

export const UI_TEXT = {
  brand: 'Visit Namangan',
  home: {
    heroEyebrow: {
      uz: 'Namangan viloyati rasmiy turizm platformasi',
      en: 'Official Tourism Platform of Namangan Region',
      ru: 'Официальная туристическая платформа Намангана',
    },
    searchTitle: {
      uz: 'Sayohatingizni rejalaştiring',
      en: 'Plan your Namangan journey',
      ru: 'Спланируйте поездку в Наманган',
    },
    originLabel: { uz: 'Qayerdan kelasiz', en: 'Traveling from', ru: 'Откуда вы едете' },
    originPlaceholder: {
      uz: 'Masalan: Toşkent, Olmaota, Istanbul, London...',
      en: 'e.g. Tashkent, Almaty, Istanbul, London...',
      ru: 'Например: Ташкент, Алматы, Стамбул, Лондон...',
    },
    dateLabel: { uz: 'Keliş sanasi', en: 'Arrival date', ru: 'Дата прибытия' },
    daysLabel: { uz: 'Kunlar soni', en: 'Days', ru: 'Количество дней' },
    peopleLabel: { uz: 'Kişilar soni', en: 'Travelers', ru: 'Человек' },
    budgetLabel: { uz: 'Byudjet', en: 'Budget', ru: 'Бюджет' },
    buildPlanBtn: { uz: 'Reja tuziş', en: 'Build Trip Plan', ru: 'Составить план' },
    pillarsTitle: {
      uz: 'Nega Namanganda tunab qoliş foydali?',
      en: 'Why stay overnight in Namangan?',
      ru: 'Почему выгодно остаться с ночёвкой?',
    },
    pillars: [
      {
        num: '01',
        title: { uz: 'Oson yetib keliş', en: 'Effortless Arrival', ru: 'Лёгкое прибытие' },
        desc: {
          uz: 'Qamçiq dovoni holati, poyezd va avia variantlar hamda Toşkentdan kafolatlangan Namangan Shuttle.',
          en: 'Live Kamchik Pass guidance, rail & flight routes, and guaranteed Namangan Shuttle departures from Tashkent.',
          ru: 'Статус перевала Камчик, ж/д и авиамаршруты, а также гарантированный Namangan Shuttle из Ташкента.',
        },
      },
      {
        num: '02',
        title: { uz: 'Keçki dastur va ertaga tayyor', en: 'Evening Bonus & Ready Tomorrow', ru: 'Вечерняя программа и ателье' },
        desc: {
          uz: 'Kamida 1 keça qolgan mehmonlar uçun tungi gul şousi va maqom keçasi bepul; milliy liboslar ertasi kuni tayyor.',
          en: 'Overnight guests enjoy free evening flower shows & maqom nights, plus custom attire tailored ready by tomorrow.',
          ru: 'Для гостей с ночёвкой вечернее шоу цветов и вечер макома бесплатны, а пошив в ателье готов на следующий день.',
        },
      },
      {
        num: '03',
        title: { uz: 'Kesişgan keşbek', en: 'Cross-Partner Cashback', ru: 'Кросс-кешбэк партнёров' },
        desc: {
          uz: 'Fiskal çek QR-kodidan 5% keşbek ($ USD) oling va uni boşqa hamkor restoran, mehmonxona yoki hunarmandlarda 30% gaça işlating.',
          en: 'Scan fiscal receipts for 5% USD cashback and redeem up to 30% off across other partner hotels, dining, and artisans.',
          ru: 'Сканируйте фискальный чек для 5% кешбэка в $ USD и списывайте до 30% у других партнёров: отелей, кафе и мастеров.',
        },
      },
    ],
    catalogSectionTitle: {
      uz: 'Katalogdan tanlang',
      en: 'Curated Namangan Highlights',
      ru: 'Избранное из каталога',
    },
    viewAllCatalog: { uz: 'Barça katalog', en: 'Full Catalog', ru: 'Весь каталог' },
    agentPromoTitle: {
      uz: 'Visit AI — sayohatingiz davomida hamrohingiz',
      en: 'Visit AI — your multilingual companion throughout the trip',
      ru: 'Visit AI — ваш многоязычный спутник в путешествии',
    },
    agentPromoDesc: {
      uz: 'Özbek, ingliz va rus tillarida katalog asosida aniq javob beradi, dovon ogohlantirişlarini yuboradi va fikriniz uçun $0.40 bonus taqdim etadi.',
      en: 'Answers accurately from the verified catalog in Uzbek, English, and Russian, alerts on mountain passes, and rewards $0.40 cashback bonus for feedback.',
      ru: 'Отвечает точно по каталогу на узбекском, английском и русском, предупреждает о перевале и дарит $0.40 бонуса за отзыв.',
    },
    downloadBtn: { uz: 'Yuklab oliş', en: 'Download App', ru: 'Скачать' },
    tryAgentBtn: { uz: 'Sinab köriş', en: 'Try Visit AI', ru: 'Попробовать' },
  },
  common: {
    addToPlan: { uz: '+ Rejaga', en: '+ Add to Plan', ru: '+ В план' },
    details: { uz: 'Batafsil', en: 'Details', ru: 'Подробнее' },
    viewPlan: { uz: 'Rejani köriş', en: 'View Plan', ru: 'Открыть план' },
    close: { uz: 'Yopiş', en: 'Close', ru: 'Закрыть' },
    confirm: { uz: 'Tasdiqlaş', en: 'Confirm', ru: 'Подтвердить' },
    cancel: { uz: 'Bekor qiliş', en: 'Cancel', ru: 'Отмена' },
    replace: { uz: 'Almaştiriş', en: 'Change Hotel', ru: 'Сменить отель' },
    select: { uz: 'Tanlaş', en: 'Select', ru: 'Выбрать' },
    perNight: { uz: '/ keça', en: '/ night', ru: '/ ночь' },
    perPerson: { uz: '/ kişi', en: '/ person', ru: '/ чел.' },
    free: { uz: 'Bepul', en: 'Free', ru: 'Бесплатно' },
    hoursLabel: { uz: 'İş vaqti', en: 'Hours', ru: 'Часы работы' },
    areaLabel: { uz: 'Hudud', en: 'Area', ru: 'Район' },
    priceLabel: { uz: 'Narx', en: 'Price', ru: 'Цена' },
    ratingLabel: { uz: 'Reyting', en: 'Rating', ru: 'Рейтинг' },
    estimatedPrice: { uz: 'Narx taxminiy', en: 'Estimated fare', ru: 'Ориентировочная цена' },
    sampleDataNotice: {
      uz: 'Namuna maʼlumotlar (prototip rejimi)',
      en: 'Sample data (prototype mode)',
      ru: 'Демо-данные (режим прототипа)',
    },
  },
};
