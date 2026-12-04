import React, { useState } from 'react';
import {
  ArrowRight,
  BadgePercent,
  Bot,
  CalendarCheck,
  CloudSun,
  Coins,
  Gift,
  Landmark,
  Plane,
  Route,
  ShieldAlert,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CashbackPartnerRequest, Lang, PassStatus, SectionId, WalletState } from '../types';
import { PARTNER_BUSINESSES } from '../data/catalog';
import { USD_RATE, formatMoney } from '../data/i18n';

interface CapabilitiesSectionProps {
  lang: Lang;
  passStatus: PassStatus;
  approvedCashbackRules: CashbackPartnerRequest[];
  wallet: WalletState;
  onNavigate: (section: SectionId) => void;
}

export const CapabilitiesSection: React.FC<CapabilitiesSectionProps> = ({
  lang,
  passStatus,
  approvedCashbackRules,
  wallet,
  onNavigate,
}) => {
  const [usdInput, setUsdInput] = useState<number>(100);

  const walletTotalUZS =
    Object.values(wallet.balancesBySource).reduce((sum, val) => sum + val, 0) +
    wallet.feedbackBonus;

  const uzsAmount = Math.max(0, Math.round(usdInput * USD_RATE));
  const eurAmount = (usdInput * 0.92).toFixed(2);
  const rubAmount = Math.round(usdInput * 95);

  const passStatusLabel =
    passStatus === 'open'
      ? lang === 'uz'
        ? 'Oçiq · Barcha yönalişlar harakatda'
        : lang === 'ru'
          ? 'Открыт · Движение штатное'
          : 'Open · Normal flow'
      : passStatus === 'snow_warning'
        ? lang === 'uz'
          ? 'Qor/tuman ogohlantirişi · Poyezd tavsiya etiladi'
          : lang === 'ru'
            ? 'Предупреждение о снеге · Рекомендуется поезд'
            : 'Snow warning · Rail recommended'
        : lang === 'uz'
          ? 'Vaqtinça yopiq · Tezyurar poyezdga öting'
          : lang === 'ru'
            ? 'Временно закрыт · Пересадка на поезд'
            : 'Temporarily closed · Switch to rail';

  const capabilities: Array<{
    id: string;
    section: SectionId;
    num: string;
    image: string;
    icon: React.ReactNode;
    kicker: Record<Lang, string>;
    title: Record<Lang, string>;
    desc: Record<Lang, string>;
    bullets?: Record<Lang, string[]>;
    highlight: Record<Lang, string>;
    action: Record<Lang, string>;
  }> = [
    {
      id: 'visit-ai',
      section: 'agent',
      num: '01',
      image: '/src/assets/images/slide_mulla_qirgiz_1796400858908.jpg',
      icon: <Bot className="w-5 h-5 text-[#0F766E]" />,
      kicker: {
        uz: 'Şaxsiy yöl körsatuvçi · Gid · Tarjimon · Tahlilçi',
        en: 'Navigator · Guide · Translator · Planner · Analyst',
        ru: 'Навигатор · Гид · Переводчик · Планировщик · Аналитик',
      },
      title: {
        uz: '1. Visit AI — şaxsiy hamroh, gid va tahlilçi',
        en: '1. Visit AI — Personal Guide, Translator & Analyst',
        ru: '1. Visit AI — персональный гид, переводчик и аналитик',
      },
      desc: {
        uz: 'Visit AI bir vaqtning özida şaxsiy yöl körsatuvçi, tarixiy gid, jonli tarjimon, safar rejalashtiruvçisi va xarajat/vaziyat tahlilçisi vazifasini bajaradi.',
        en: 'Visit AI works simultaneously as your personal navigator, cultural tour guide, live translator, itinerary planner, and budget/risk analyst.',
        ru: 'Visit AI одновременно работает как личный навигатор, культурный гид, живой переводчик, планировщик маршрута и аналитик рисков.',
      },
      bullets: {
        uz: [
          'Şaxsiy yöl körsatuvçi & gid: obidalar, ustaxonalar va yaqin hamkor manzillar böyiça jonli yöriqnoma.',
          'Tarjimon: özbek, rus, ingliz tillarida suhbat hamda taʼsurotlarni mahalliy ustalarga özbekçaga ögiriş.',
          'Rejalashtiriş & tahlil: 0.5–7 kunlik byudjet ($ USD), bilet çegirmalari, ob-havo va mijozlar qiymat tahlili.',
        ],
        en: [
          'Navigator & Guide: step-by-step guidance across heritage sites, artisan workshops, and nearby partner perks.',
          'Live Translator: instant Uzbek/Russian/English communication and review translation for local craftspeople.',
          'Planning & Analysis: 0.5–7 day $ USD budgets, ticket waivers, weather checks, and value-for-money scoring.',
        ],
        ru: [
          'Навигатор и гид: пошаговое сопровождение по памятникам, мастерским и соседним партнёрам.',
          'Живой переводчик: общение на 3 языках и перевод отзывов туристов на узбекский для мастеров.',
          'Планирование и анализ: бюджет на 0.5–7 дней в $ USD, учёт льготных билетов, погоды и оценки ценности.',
        ],
      },
      highlight: {
        uz: '3 til · Jonli tarjima · +$0.40 taʼsurot bonusi',
        en: '3 languages · Live translation · +$0.40 review bonus',
        ru: '3 языка · Живой перевод · +$0.40 за отзыв',
      },
      action: {
        uz: 'Visit AI bilan suhbat',
        en: 'Open Visit AI',
        ru: 'Открыть Visit AI',
      },
    },
    {
      id: 'cross-cashback',
      section: 'keshbek',
      num: '02',
      image: '/src/assets/images/chorsu_bazaar_namangan_1796404522000.jpg',
      icon: <Coins className="w-5 h-5 text-[#0F766E]" />,
      kicker: {
        uz: 'Keşbeklar böyiça töliq maʼlumot',
        en: 'City-wide cashback rules & network',
        ru: 'Полная информация о системе кешбэка',
      },
      title: {
        uz: '2. Şahar böylab kesişgan keşbek imkoniyatlari',
        en: '2. City-Wide Cross-Partner Cashback Guide',
        ru: '2. Городская сеть кросс-кешбэка',
      },
      desc: {
        uz: 'Keşbeklar naqd pul qilib taşlanmaydi — töplangan $ USD vauçeri şahar böylab boşqa hamkorlarda (çoyxona, mehmonxona, atelye, poyabzal, suvenir, gulçilik) çegirma sifatida işlatiladi.',
        en: 'Cashback cannot be withdrawn as cash; your $ USD voucher circulates city-wide across partner tea houses, hotels, ateliers, footwear showrooms, floriculture parks, and craft shops.',
        ru: 'Кешбэк не обналичивается — накопленный баланс в $ USD используется по всему городу у других партнёров (чайханы, отели, ателье, обувь, сувениры, теплицы).',
      },
      bullets: {
        uz: [
          'Manbalar: +5% QR fiskal çek, +$0.40 Visit AI fikr bonusi va 3+ savdoli hamkorlararo keşbeklar.',
          'Amal qiliş qoidasi: 1-biznesda yiğilgan keşbek faqat şahar böylab boşqa hamkorlarda (30% gaça) ötadi.',
          `Hozirda şaharda ${approvedCashbackRules.length} ta tasdiqlangan hamkorlik keşbek zanjiri faol (12 oy muddat).`,
        ],
        en: [
          'Sources: +5% QR fiscal receipts, +$0.40 Visit AI review bonus, and 3+ sales verified partner links.',
          'Core rule: cashback earned at Business #1 redeems only at other city partners (up to 30% off bill).',
          `Currently ${approvedCashbackRules.length} partner-approved cross-cashback links are active across the city (12-month validity).`,
        ],
        ru: [
          'Источники: +5% по QR-чеку, +$0.40 за отзыв в Visit AI и партнёрские связки (после 3+ сделок).',
          'Главное правило: кешбэк из 1-го бизнеса тратится только у других партнёров города (до 30% чека).',
          `Сейчас активно ${approvedCashbackRules.length} подтверждённых партнёрских связок по городу (срок 12 месяцев).`,
        ],
      },
      highlight: {
        uz: 'Naqdlanmaydi · Şahar böylab işlaydi · ≤30% çegirma',
        en: 'Non-cashable · City-wide network · ≤30% off',
        ru: 'Без обналичивания · По всему городу · до 30%',
      },
      action: {
        uz: 'Keşbek hamyonini oçiş',
        en: 'Open Cashback Wallet',
        ru: 'Открыть кошелёк',
      },
    },
    {
      id: 'booking-exchange',
      section: 'buyurtma',
      num: '03',
      image: '/src/assets/images/namangan_atelier_textile_1796404523270.jpg',
      icon: <CalendarCheck className="w-5 h-5 text-[#0F766E]" />,
      kicker: {
        uz: 'Oldindan bron va valyuta almaşinuvi',
        en: 'Advance booking & currency exchange',
        ru: 'Предбронирование и обмен валют',
      },
      title: {
        uz: '3. Bron qilişlar va valyuta almaşinuv imkoniyatlari',
        en: '3. Advance Bookings & Currency Exchange',
        ru: '3. Бронирование и возможности обмена валют',
      },
      desc: {
        uz: 'Safardan oldin mehmonxona, Shuttle, 24 soatlik «Ertaga tayyor» milliy libos atelyesini bron qiling hamda aeroport, vokzal va banklardagi qulay valyuta ayirboşlaş nuqtalaridan foydalaning.',
        en: 'Reserve hotels, Namangan Shuttle seats, and 24h tailoring in advance, and use official 24/7 airport, rail station, and city bank currency exchange points.',
        ru: 'Бронируйте заранее отели, шаттл и ателье (пошив за 24 ч), а также пользуйтесь пунктами обмена валют в аэропорту, на вокзале и в банках города.',
      },
      bullets: {
        uz: [
          'Oldindan bron: mehmonxona xonalari, Toşkent–Namangan Shuttle, Çust ustaxonalari va 24 soatlik atelye.',
          'Valyuta almaşinuvi: Namangan aeroporti (24/7), vokzal, markaziy bank şoxobçalarida USD, EUR, RUB → UZS.',
          'Karta va tölov: Visa, Mastercard, UnionPay, Humo/Uzcard terminallari va 24/7 valyuta bankomatlari.',
        ],
        en: [
          'Advance bookings: hotels, Tashkent–Namangan Shuttle, Chust workshops, and 24-hour tailoring pickups.',
          'Currency exchange: 24/7 airport counters, rail station, and city banks supporting USD, EUR, RUB → UZS.',
          'Cards & ATMs: Visa, Mastercard, UnionPay, and local card terminals plus 24/7 exchange ATMs.',
        ],
        ru: [
          'Предбронь: отели, шаттл Ташкент–Наманган, мастерские Чуста и пошив национальной одежды за 24 ч.',
          'Обмен валют: круглосуточные кассы в аэропорту, на вокзале и в банках (USD, EUR, RUB → UZS).',
          'Карты и банкоматы: терминалы Visa, Mastercard, UnionPay, Humo/Uzcard и банкоматы 24/7.',
        ],
      },
      highlight: {
        uz: '24/7 ayirboşlaş · Visa/Mastercard · Tezkor bron',
        en: '24/7 exchange · Card friendly · Instant booking',
        ru: 'Обмен 24/7 · Visa/Mastercard · Быстрая бронь',
      },
      action: {
        uz: 'Bron va buyurtmalar',
        en: 'Open Bookings',
        ru: 'Перейти к броням',
      },
    },
    {
      id: 'holiday-offers',
      section: 'plan',
      num: '04',
      image: '/src/assets/images/slide_flowers_festival_1796400853783.jpg',
      icon: <Sparkles className="w-5 h-5 text-[#0F766E]" />,
      kicker: {
        uz: 'Bayram oldi aksiyalar va bayram kuni',
        en: 'Pre-holiday promos & festival days',
        ru: 'Предпраздничные акции и праздничные дни',
      },
      title: {
        uz: '4. Bayram kun takliflari va bayram oldi aksiyalar',
        en: '4. Holiday Day Offers & Pre-Holiday Promos',
        ru: '4. Праздничные предложения и предпраздничные акции',
      },
      desc: {
        uz: 'Xalqaro Gullar Festivali, Navröz va Mustaqillik bayrami oldidan erta bron çegirmalari hamda bayram kunlarida 2x keşbek, bepul keçki konsertlar va maxsus tur paketlar taqdim etiladi.',
        en: 'Unlock early-bird pre-holiday hotel/atelier bundles 7–14 days before Navruz, the Flower Festival, and Independence Day, plus 2x cashback and free evening shows on holiday dates.',
        ru: 'За 7–14 дней до Навруза, Фестиваля цветов и Дня независимости действуют акции ранней брони, а в сами праздники — двойной кешбэк и бесплатные шоу.',
      },
      bullets: {
        uz: [
          'Bayram oldi aksiyalar (7–14 kun oldin): mehmonxonalarda −15%, milliy libos va gul sovğa paketlarida bonus.',
          'Bayram kuni takliflari: tunab qolgan sayyohlar uçun bepul keçki gala-şou va 2x keşbek aksiyalari.',
        ],
        en: [
          'Pre-holiday promos (7–14 days prior): −15% hotel stays plus bonus floral & textile gift bundles.',
          'Holiday day perks: complimentary evening concerts and 2x cashback multipliers for overnight guests.',
        ],
        ru: [
          'До праздника (за 7–14 дней): скидка −15% на отели и подарочные наборы цветов и текстиля.',
          'В праздничный день: бесплатные вечерние концерты и 2x кешбэк для гостей с ночёвкой.',
        ],
      },
      highlight: {
        uz: 'Bayram oldi −15% · 2x keşbek · Bepul keçki şou',
        en: 'Pre-holiday −15% · 2x cashback · Free concerts',
        ru: 'До праздника −15% · 2x кешбэк · Бесплатные шоу',
      },
      action: {
        uz: 'Bayram rejasini tuziş',
        en: 'Plan Holiday Trip',
        ru: 'Составить праздничный тур',
      },
    },
    {
      id: 'situational-monitoring',
      section: 'yol',
      num: '05',
      image: '/src/assets/images/slide_global_to_namangan_1796400856315.jpg',
      icon: <ShieldAlert className="w-5 h-5 text-[#0F766E]" />,
      kicker: {
        uz: 'Reyslar · Ob-havo · Yöllar holati',
        en: 'Flights · Weather · Road closures',
        ru: 'Рейсы · Погода · Статус дорог',
      },
      title: {
        uz: '5. Vaziyat nazorati: reys, ob-havo va yöllar tahlili',
        en: '5. Situational Control: Flights, Weather & Roads',
        ru: '5. Контроль ситуации: рейсы, погода и дороги',
      },
      desc: {
        uz: 'Reys va poyezdlar özgarşi, kunlik ob-havo tahlili hamda Qamçiq dovoni va şahar köçalarining yopiqligi yoki oçiqligi böyiça jonli nazorat va muqobil yöl tavsiyalari.',
        en: 'Live monitoring of flight/rail schedule shifts, weather impact analytics, and Kamchik Pass or city street closures with instant alternate route suggestions.',
        ru: 'Живой мониторинг изменений авиарейсов и поездов, анализ погоды, а также статуса закрытия/открытия перевала Камчик и городских улиц.',
      },
      bullets: {
        uz: [
          'Reyslar özgarşi: avia va poyezd vaqti surilganda rejadagi birinçi kun tartibini avtomatik moslaştiriş.',
          'Ob-havo tahlili: yomğir/qor yoki issiqda oçiq boğlar örniga muzey, gul issiqxonasi va yopiq ustaxona tavsiyasi.',
          'Yöllar yopiqligi va oçiqligi: Qamçiq dovoni hamda festival paytidagi yopiq şahar köçalarini jonli körsatiş.',
        ],
        en: [
          'Flight/train changes: automatically shifts Day 1 itinerary timing if arrivals are delayed or rescheduled.',
          'Weather analytics: swaps open parks for indoor museums, rose greenhouses, or craft forges during rain/snow.',
          'Road closures/openings: live Kamchik Pass status plus city festival street closure detours.',
        ],
        ru: [
          'Изменения рейсов: авто-коррекция расписания 1-го дня при переносе авиарейса или поезда.',
          'Анализ погоды: при дожде или снеге замена открытых парков на музеи, теплицы и крытые мастерские.',
          'Закрытие и открытие дорог: живой статус перевала Камчик и объезды на время городских фестивалей.',
        ],
      },
      highlight: {
        uz: passStatusLabel,
        en: passStatusLabel,
        ru: passStatusLabel,
      },
      action: {
        uz: 'Yöl va vaziyat nazorati',
        en: 'Open Live Road Status',
        ru: 'Открыть статус дорог',
      },
    },
    {
      id: 'souvenir-bonuses',
      section: 'katalog',
      num: '06',
      image: '/src/assets/images/slide_chust_crafts_1796400859702.jpg',
      icon: <Gift className="w-5 h-5 text-[#0F766E]" />,
      kicker: {
        uz: 'Şahar böylab hunarmandçilik va suvenirlar',
        en: 'Artisan crafts & city-wide perks',
        ru: 'Ремёсла и бонусы по всему городу',
      },
      title: {
        uz: '6. Estalik sovğalari va minimal xarajatga arziydigan manzillar',
        en: '6. Souvenir Bonuses & High-Value City Spots',
        ru: '6. Бонусы за сувениры и лучшие места по цене',
      },
      desc: {
        uz: 'Çust piçoqlari, döppi, Namangan atlasi, poyabzal şou-rumi va gulçilik issiqxonalarida keşbek yiğing hamda taʼsurot qoldirib şahar böylab boşqa hamkorlarda sarflang.',
        en: 'Shop Chust knives, doppis, Namangan silk, footwear showrooms, and flower greenhouses while earning cashback and sharing verified value-for-money impressions.',
        ru: 'Покупайте чустские ножи, тюбетейки, атлас, обувь и цветы, накапливая кешбэк и оставляя отзывы о соотношении цены и впечатлений.',
      },
      highlight: {
        uz: 'Çust piçoği · Poyabzal · Gulçilik · Taʼsurot reytingi',
        en: 'Chust knives · Footwear · Floriculture · Value rating',
        ru: 'Чустские ножи · Обувь · Цветоводство · Рейтинг ценности',
      },
      action: {
        uz: 'Namangan katalogini köriş',
        en: 'Browse Catalog',
        ru: 'Смотреть каталог',
      },
    },
  ];

  return (
    <section className="space-y-8 pb-16">
      <div className="space-y-2 max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-900 tracking-tight text-balance">
          {lang === 'uz'
            ? 'Visit Namangan imkoniyatlari'
            : lang === 'ru'
              ? 'Возможности платформы Visit Namangan'
              : 'Visit Namangan Platform Capabilities'}
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
          {lang === 'uz'
            ? 'Şaxsiy yöl körsatuvçi Visit AI (gid, tarjimon, reja va tahlil), şahar böylab naqdlanmaydigan keşbek tizimi, valyuta almaşinuvi, oldindan bron hamda reys, ob-havo va yöllar nazorati bir joyda.'
            : lang === 'ru'
              ? 'Персональный Visit AI (гид, переводчик, планировщик и аналитик), городской кешбэк без обналичивания, обмен валют, предбронирование и живой контроль рейсов, погоды и дорог.'
              : 'Personal Visit AI (navigator, guide, translator, planner & analyst), city-wide non-cashable cashback, currency exchange, advance booking, and live flight/weather/road monitoring.'}
        </p>
      </div>

      {/* Cross-Business Cashback Flow Banner */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              {lang === 'uz'
                ? '1-biznesdagi keşbek qanday qilib 2-biznesga ötadi?'
                : lang === 'ru'
                  ? 'Как кешбэк из 1-го бизнеса переходит во 2-й и далее по городу?'
                  : 'How Cashback Moves from Business #1 Across the City'}
            </h2>
            <p className="text-xs text-neutral-600 mt-0.5">
              {lang === 'uz'
                ? 'Muhim qoida: Keşbeklar naqd pul qilib berilmaydi (pul qilib taşlanmaydi) — faqat şahar böylab hamkorlarda sarflanadi.'
                : lang === 'ru'
                  ? 'Важное правило: кешбэк не обналичивается, а используется исключительно у партнёров по всему городу.'
                  : 'Core rule: cashback is never paid out in cash — it circulates strictly as discounts across Namangan partners.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('keshbek')}
            className="text-xs font-semibold text-[#0F766E] hover:underline inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto shrink-0"
          >
            <span>
              {lang === 'uz'
                ? 'Jonli sinab köriş'
                : lang === 'ru'
                  ? 'Попробовать в кошельке'
                  : 'Try live in wallet'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 divide-y md:divide-y-0 md:divide-x divide-neutral-200/60">
          <div className="pt-2 md:pt-0 md:pr-4 space-y-1">
            <div className="font-mono-tabular text-xs font-semibold text-[#0F766E]">
              {lang === 'uz' ? '01-qadam · 1-biznes' : lang === 'ru' ? 'Шаг 01 · 1-й бизнес' : 'Step 01 · Business #1'}
            </div>
            <div className="text-sm font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Çoyxona yoki mehmonxonada +5% QR keşbek'
                : lang === 'ru'
                  ? '+5% QR-кешбэк в чайхане или отеле'
                  : '+5% QR cashback at dining or hotel'}
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              {lang === 'uz'
                ? 'Fiskal çek skanerlanganda xarid summasining 5% hamyonga $ USD vauçeri hisobida tuşadi.'
                : lang === 'ru'
                  ? 'При сканировании чека 5% суммы начисляется в кошелёк как скидочный ваучер в $ USD.'
                  : 'Scanning any fiscal receipt credits 5% in $ USD voucher value to your Visit Namangan wallet.'}
            </p>
          </div>

          <div className="pt-3 md:pt-0 md:px-4 space-y-1">
            <div className="font-mono-tabular text-xs font-semibold text-[#0F766E]">
              {lang === 'uz' ? '02-qadam · Visit AI bonusi' : lang === 'ru' ? 'Шаг 02 · Бонус Visit AI' : 'Step 02 · Visit AI Bonus'}
            </div>
            <div className="text-sm font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Fikr va taʼsurot qoldiriş orqali +$0.40 USD'
                : lang === 'ru'
                  ? '+$0.40 USD за отзыв и впечатление'
                  : '+$0.40 USD bonus for feedback'}
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              {lang === 'uz'
                ? 'Xizmat sifati va qiymati haqida anonim fikr bildiring — bonus darhol şahar hamyoniga qöşiladi.'
                : lang === 'ru'
                  ? 'Оставьте анонимный отзыв о качестве и ценности — бонус сразу поступит в общий городской кошелёк.'
                  : 'Share anonymous feedback on service and value to receive an instant USD bonus in your city wallet.'}
            </p>
          </div>

          <div className="pt-3 md:pt-0 md:pl-4 space-y-1">
            <div className="font-mono-tabular text-xs font-semibold text-[#0F766E]">
              {lang === 'uz' ? '03-qadam · Şahar böylab 2-bizneslar' : lang === 'ru' ? 'Шаг 03 · 2-й бизнес по городу' : 'Step 03 · City-Wide Partners'}
            </div>
            <div className="text-sm font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Estalik sovğasi, atelye va hamkorlarda 30% gaça çegirma'
                : lang === 'ru'
                  ? 'Скидка до 30% в ателье, сувенирах и по всему городу'
                  : 'Up to 30% off across city partners & ateliers'}
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              {lang === 'uz'
                ? 'Keşbek naqd pul qilib taşlanmaydi; u faqat şahar böylab boşqa hamkorlarda (estalik sovğalari, atelye, poyabzal, gulçilik, restoran) çegirma bölib sarflanadi.'
                : lang === 'ru'
                  ? 'Кешбэк не выводится наличными; он работает по всему городу у других партнёров (сувениры, ателье, обувь, теплицы, кафе).'
                  : 'Cashback is non-cashable and automatically unlocks discounts at other Namangan partners (crafts, ateliers, dining, greenhouses).'}
            </p>
          </div>
        </div>

        {/* City-Wide Cashback Circulation & Live Wallet Summary */}
        <div className="glass-subtle rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-white/70">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-900">
              <Wallet className="w-4 h-4 text-[#0F766E]" />
              <span>
                {lang === 'uz'
                  ? 'Şahar böylab keşbek aylanmasi namunasi (Naqdlanmaydi):'
                  : lang === 'ru'
                    ? 'Маршрут кешбэка по городу (без обналичивания):'
                    : 'City-wide cashback route (Non-cashable):'}
              </span>
            </div>
            <div className="text-xs text-neutral-600">
              {lang === 'uz'
                ? `${PARTNER_BUSINESSES[0]?.name} (1-biznes, +5%) → ${PARTNER_BUSINESSES[2]?.name} (2-biznes, ≤30% çegirma) → ${PARTNER_BUSINESSES[6]?.name || 'Çust Piçoq Ustalari'} (3-biznes)`
                : lang === 'ru'
                  ? `${PARTNER_BUSINESSES[0]?.name} (+5%) → ${PARTNER_BUSINESSES[2]?.name} (скидка до 30%) → ${PARTNER_BUSINESSES[6]?.name || 'Мастера Чуста'}`
                  : `${PARTNER_BUSINESSES[0]?.name} (+5%) → ${PARTNER_BUSINESSES[2]?.name} (up to 30% off) → ${PARTNER_BUSINESSES[6]?.name || 'Chust Knife Forge'}`}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs shrink-0">
            <div>
              <span className="text-neutral-500">
                {lang === 'uz' ? 'Joriy hamyon:' : lang === 'ru' ? 'Ваш кошелёк:' : 'Your wallet:'}{' '}
              </span>
              <span className="font-mono-tabular font-bold text-[#0F766E]">
                {formatMoney(walletTotalUZS, lang)}
              </span>
            </div>
            <div>
              <span className="text-neutral-500">
                {lang === 'uz' ? 'Faol hamkorliklar:' : lang === 'ru' ? 'Активных связок:' : 'Active rules:'}{' '}
              </span>
              <span className="font-mono-tabular font-semibold text-neutral-900">
                {approvedCashbackRules.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Main Capabilities Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {capabilities.map((item) => (
          <div
            key={item.id}
            className="group glass-card rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div>
              <div className="relative h-36 overflow-hidden bg-neutral-200">
                <img
                  src={item.image}
                  alt={item.title[lang]}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 pb-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[#0F766E]">
                    {item.num} · {item.kicker[lang]}
                  </span>
                  {item.icon}
                </div>
                <h2 className="text-lg font-semibold text-neutral-900">{item.title[lang]}</h2>
                <p className="text-sm text-neutral-600 leading-relaxed">{item.desc[lang]}</p>

                {item.bullets && (
                  <ul className="space-y-1.5 pt-1 text-xs text-neutral-700 leading-relaxed">
                    {item.bullets[lang].map((line, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] mt-1.5 shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="text-xs font-medium text-neutral-500 pt-1 tabular-nums">
                  {item.highlight[lang]}
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 pt-3 border-t border-neutral-200/50">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate(item.section)}
                className="w-full h-10 px-4 btn-liquid-primary text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>{item.action[lang]}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        ))}
      </div>

      {/* Live Utility Panel: Currency Exchange & Situational Monitoring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Currency Exchange Calculator & Exchange Points */}
        <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Landmark className="w-5 h-5 text-[#0F766E]" />
              <h2 className="text-base font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Valyuta almaşinuv imkoniyatlari va tezkor hisob'
                  : lang === 'ru'
                    ? 'Обмен валют и быстрый калькулятор'
                    : 'Currency Exchange Points & Quick Converter'}
              </h2>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#0F766E]">
              $1 = 12 500 UZS
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-neutral-600">
                {lang === 'uz' ? 'Summa ($ USD)' : lang === 'ru' ? 'Сумма ($ USD)' : 'Amount ($ USD)'}
              </label>
              <input
                type="number"
                min={1}
                step={5}
                value={usdInput}
                onChange={(e) => setUsdInput(Math.max(1, Number(e.target.value) || 1))}
                className="w-full h-10 px-3 text-sm glass-input rounded-lg text-neutral-900 font-mono-tabular"
              />
            </div>
            <div className="glass-subtle rounded-lg px-3 py-2">
              <div className="text-[11px] text-neutral-500">UZS (Söm)</div>
              <div className="font-mono-tabular text-sm font-semibold text-neutral-900">
                {uzsAmount.toLocaleString('en-US')}
              </div>
            </div>
            <div className="glass-subtle rounded-lg px-3 py-2">
              <div className="text-[11px] text-neutral-500">EUR (€)</div>
              <div className="font-mono-tabular text-sm font-semibold text-neutral-900">
                €{eurAmount}
              </div>
            </div>
            <div className="glass-subtle rounded-lg px-3 py-2">
              <div className="text-[11px] text-neutral-500">RUB (₽)</div>
              <div className="font-mono-tabular text-sm font-semibold text-neutral-900">
                {rubAmount.toLocaleString('en-US')} ₽
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-neutral-700 pt-1">
            <div className="glass-subtle rounded-xl p-3 space-y-1">
              <div className="font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Rasmiy 24/7 ayirboşlaş nuqtalari'
                  : lang === 'ru'
                    ? 'Круглосуточные пункты обмена'
                    : 'Official 24/7 Exchange Desks'}
              </div>
              <p className="text-neutral-600 leading-relaxed">
                {lang === 'uz'
                  ? 'Namangan xalqaro aeroporti (24/7), Temir yöl vokzali va Çorsu markaziy bank şoxobçalarida USD, EUR, RUB tez va komissiyasiz ayirboşlanadi.'
                  : lang === 'ru'
                    ? 'В аэропорту Намангана (24/7), на ж/д вокзале и у площади Чорсу без скрытых комиссий.'
                    : 'Namangan International Airport (24/7), Rail Station, and Chorsu Central bank branches.'}
              </p>
            </div>
            <div className="glass-subtle rounded-xl p-3 space-y-1">
              <div className="font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Kartalar va narxlar şaffofligi'
                  : lang === 'ru'
                    ? 'Карты и прозрачные цены в $ USD'
                    : 'Cards & Transparent $ USD Pricing'}
              </div>
              <p className="text-neutral-600 leading-relaxed">
                {lang === 'uz'
                  ? 'Platformadagi barcha xizmatlar $ USD hisobida aniq körsatiladi; hamkorlarda Visa, Mastercard, UnionPay, Humo va Uzcard işlaydi.'
                  : lang === 'ru'
                    ? 'Все цены на сайте показаны в $ USD; у партнёров принимаются Visa, Mastercard, UnionPay, Humo и Uzcard.'
                    : 'All prices display transparently in $ USD; partners accept Visa, Mastercard, UnionPay, Humo, and Uzcard.'}
              </p>
            </div>
          </div>
        </div>

        {/* Live Situational Monitoring & Holiday Pre-Offers */}
        <div className="lg:col-span-6 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BadgePercent className="w-5 h-5 text-[#0F766E]" />
              <h2 className="text-base font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Vaziyat nazorati va bayram oldi aksiyalar'
                  : lang === 'ru'
                    ? 'Контроль ситуации и праздничные акции'
                    : 'Live Situational Control & Holiday Promos'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('yol')}
              className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              {lang === 'uz' ? 'Yöl bölimi →' : lang === 'ru' ? 'Маршруты →' : 'Road view →'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="glass-subtle rounded-xl p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-neutral-900">
                <Plane className="w-4 h-4 text-[#0F766E]" />
                <span>
                  {lang === 'uz'
                    ? 'Reyslar va poyezd özgarşi'
                    : lang === 'ru'
                      ? 'Изменения рейсов и поездов'
                      : 'Flight & Rail Shifts'}
                </span>
              </div>
              <p className="text-neutral-600 leading-relaxed">
                {lang === 'uz'
                  ? 'Avia reys yoki poyezd keçikganda Visit AI 1-kun marşrutini va Shuttle vaqtini avtomatik qayta sozlaydi.'
                  : lang === 'ru'
                    ? 'При задержке рейса или поезда Visit AI автоматически перестраивает тайминг 1-го дня и шаттла.'
                    : 'If a flight or train shifts, Visit AI automatically adjusts your Day 1 schedule and Shuttle pickup.'}
              </p>
            </div>

            <div className="glass-subtle rounded-xl p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-neutral-900">
                <CloudSun className="w-4 h-4 text-[#0F766E]" />
                <span>
                  {lang === 'uz'
                    ? 'Ob-havo böyiça tahlil'
                    : lang === 'ru'
                      ? 'Анализ погоды'
                      : 'Weather Analytics'}
                </span>
              </div>
              <p className="text-neutral-600 leading-relaxed">
                {lang === 'uz'
                  ? 'Yomğirli yoki salqin kunlarda oçiq boğ örniga issiqxona, muzey va yopiq ustaxonalar taklif etiladi.'
                  : lang === 'ru'
                    ? 'В дождь или прохладную погоду система предлагает тёплые теплицы, музеи и крытые мастерские.'
                    : 'On rainy or cold days, itineraries adapt automatically toward greenhouses, museums, and indoor forges.'}
              </p>
            </div>

            <div className="glass-subtle rounded-xl p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-neutral-900">
                <Route className="w-4 h-4 text-[#0F766E]" />
                <span>
                  {lang === 'uz'
                    ? 'Yöllar yopiqligi va oçiqligi'
                    : lang === 'ru'
                      ? 'Закрытие и открытие дорог'
                      : 'Road & Pass Status'}
                </span>
              </div>
              <p className="text-neutral-600 leading-relaxed">
                <span className="font-semibold text-[#0F766E]">{passStatusLabel}. </span>
                {lang === 'uz'
                  ? 'Bayram kunlari yopiladigan markaziy köçalar aylanma yöllari ham körsatiladi.'
                  : lang === 'ru'
                    ? 'Также отображаются объезды центральных улиц, перекрытых во время фестивалей.'
                    : 'Includes festival-day downtown street closure detours and rail fallbacks.'}
              </p>
            </div>

            <div className="glass-subtle rounded-xl p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-neutral-900">
                <Sparkles className="w-4 h-4 text-[#0F766E]" />
                <span>
                  {lang === 'uz'
                    ? 'Bayram oldi aksiyalar'
                    : lang === 'ru'
                      ? 'Предпраздничные акции'
                      : 'Pre-Holiday Promos'}
                </span>
              </div>
              <p className="text-neutral-600 leading-relaxed">
                {lang === 'uz'
                  ? 'Gullar festivali va Navröz oldidan 10 kun davomida mehmonxona −15% va bayram kuni 2x keşbek faol.'
                  : lang === 'ru'
                    ? 'За 10 дней до Фестиваля цветов и Навруза: отели −15%, в день праздника — 2x кешбэк.'
                    : '10 days ahead of Flower Festival & Navruz: −15% hotel pre-booking plus 2x holiday cashback.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
