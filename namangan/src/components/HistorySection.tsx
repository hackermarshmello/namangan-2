import React, { useState } from 'react';
import { ArrowRight, Landmark } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Lang, SectionId } from '../types';

interface HistorySectionProps {
  lang: Lang;
  onNavigate: (section: SectionId) => void;
}

interface EraItem {
  id: string;
  period: string;
  title: Record<Lang, string>;
  summary: Record<Lang, string>;
  details: Record<Lang, string>;
  relatedPlace: Record<Lang, string>;
  image: string;
}

const ERAS: EraItem[] = [
  {
    id: 'axikent',
    period: 'Mil. avv. III – Mil. XIII asr',
    title: {
      uz: 'Qadimgi Axsikent — Farğona vodiysining ilk poytaxti',
      en: 'Ancient Axikent — Early Capital of the Fergana Valley',
      ru: 'Древний Ахсикент — ранняя столица Ферганской долины',
    },
    summary: {
      uz: 'Sirdaryo sohilidagi ulkan Ipak yöli şahri va pölat quyiş markazi.',
      en: 'Major Silk Road metropolis along the Syr Darya famed for crucible steel.',
      ru: 'Крупный город Шёлкового пути на Сырдарье и центр выплавки булата.',
    },
    details: {
      uz: 'Töraqörğon tumanida joylaşgan Axsikent xarobalari 400 gektardan ortiq maydonni egallaydi. Şahar qalʼasi, şahristoni va rabodi bilan maşhur bölib, bu yerda yuqori sifatli Damaşq (pölat) qurollari işlab çiqarilgan hamda Xitoy va Yaqin Şarq karvonlari tutaşgan.',
      en: 'Spanning over 400 hectares in Turakurgan, Axikent featured an inner citadel, urban quarters, and craft suburbs. Archaeologists uncovered underground water channels and furnaces that produced legendary Fergana crucible steel.',
      ru: 'Городище Ахсикент в Туракурганском районе занимает более 400 гектаров. Здесь располагались цитадель, шахристан и рабад, работали подземные водоводы и мастерские, где выплавляли знаменитую ферганскую сталь.',
    },
    relatedPlace: {
      uz: 'Axsikent xarobalari',
      en: 'Ancient Axikent Ruins',
      ru: 'Городище Ахсикент',
    },
    image: '/src/assets/images/axikent_silk_road_1796404522911.jpg',
  },
  {
    id: 'babur',
    period: 'XV – XVI asrlar',
    title: {
      uz: 'Zahiriddin Muhammad Bobur va Axsi–Namangan davri',
      en: 'Zahiriddin Muhammad Babur & the Axsi–Namangan Era',
      ru: 'Захириддин Мухаммад Бабур и эпоха Ахси–Намангана',
    },
    summary: {
      uz: '«Boburnoma»da madh etilgan obod boğlar, mevalar va ilm-fan muhiti.',
      en: 'Renowned orchards, river valleys, and scholarship chronicled in the Baburnama.',
      ru: 'Цветущие сады, плодородные земли и культура, воспетая в «Бабур-наме».',
    },
    details: {
      uz: 'Umarşayx Mirzo va uning öğli Zahiriddin Muhammad Bobur davrida Axsi hamda Namangan atroflari Farğonaning muhim maʼmuriy va boğdorçilik markazlaridan biriga aylandi. Bugungi Namangan markazidagi Bobur boği ham buyuk şoir va sarkarda xotirasiga bağişlangan.',
      en: 'Under Umar Shaykh Mirza and his son Babur, the Axsi and Namangan oasis flourished as a royal administrative and horticultural heartland. Babur Park in central Namangan preserves this cultural legacy today.',
      ru: 'Во времена Умар-Шейха Мирзы и его сына Бабура окрестности Ахси и Намангана были процветающим центром садоводства и государственности. Центральный парк Бабура хранит память об этой эпохе.',
    },
    relatedPlace: {
      uz: 'Bobur boği',
      en: 'Babur Park',
      ru: 'Парк Бабура',
    },
    image: '/src/assets/images/slide_flowers_festival_1796400853783.jpg',
  },
  {
    id: 'namak',
    period: 'XVII – XIX asrlar',
    title: {
      uz: 'Namangan nomining keliş tarixi va hunarmandçilik sulolalari',
      en: 'Origins of Namangan & Heritage Artisan Guilds',
      ru: 'Происхождение названия и династии ремесленников',
    },
    summary: {
      uz: '«Namak kon» tuz konlaridan boşlangan şahar, Çust piçoği va döppisi.',
      en: 'From "Namak-kon" salt settlements to iconic Chust knives and embroidered doppis.',
      ru: 'От поселения у соляных копей «Намак-кан» до чустских ножей и тюбетеек.',
    },
    details: {
      uz: 'Tarixiy manbalarga köra, «Namangan» nomi «Namak kon» (tuz koni) sözidan kelib çiqqan. XVII asrdan boşlab şahar hunarmandçilik, ipakçilik va savdo markazi sifatida kengaydi; Çust ustalari yasagan piçoqlar va oq-qora döppilar butun Markaziy Osiyoda şuhrat qozondi.',
      en: 'Historical records trace the name Namangan to "Namak-kon" (salt mine). From the 17th century onward, the city grew into a thriving center of silk weaving, ceramics, and Chust blade & skullcap craftsmanship.',
      ru: 'По историческим источникам название Наманган восходит к «Намак-кан» (соляная копь). С XVII века город стал крупным центром шёлкоткачества и торговли, а чустские ножи и тюбетейки прославились на весь регион.',
    },
    relatedPlace: {
      uz: 'Çust hunarmandlari',
      en: 'Chust Artisan Workshop',
      ru: 'Мастерская Чуста',
    },
    image: '/src/assets/images/slide_chust_crafts_1796400859702.jpg',
  },
  {
    id: 'architecture',
    period: '1910 – 1915-yillar',
    title: {
      uz: 'Mulla Qirğiz madrasasi va Farğona meʼmorçilik maktabi',
      en: 'Mulla Qirgiz Madrasah & Fergana Architectural School',
      ru: 'Медресе Мулла Киргиз и ферганская школа зодчества',
    },
    summary: {
      uz: 'Noyob beş burçakli hovli, moviy gumbazlar va ganç öymakorligi.',
      en: 'Rare pentagonal courtyard plan, turquoise domes, and carved brick facades.',
      ru: 'Уникальный пятиугольный двор, бирюзовые купола и резная терракота.',
    },
    details: {
      uz: '1910–1912-yillarda usta Mulla Qirğiz Oxun boşçiligida barpo etilgan madrasa özining noodatiy köp qirrali tarhi va rang-barang koşinlari bilan ajralib turadi. Şu davrda Ota Valixon töra masjidi ham Namangan şahrining meʼmoriy qiyofasini belgilab berdi.',
      en: 'Built in 1910–1912 by master builder Mulla Qirgiz Akhun, the madrasah stands out for its ingenious geometric layout and glazed ceramic mosaics, alongside the monumental Ota Valikhon Tora Mosque.',
      ru: 'Возведённое в 1910–1912 гг. мастером Мулла Киргиз Охуном медресе отличается редкой геометрией и лазурной мозаикой, образуя единый ансамбль с мечетью Ота Валихон Тура.',
    },
    relatedPlace: {
      uz: 'Mulla Qirğiz madrasasi',
      en: 'Mulla Qirgiz Madrasah',
      ru: 'Медресе Мулла Киргиз',
    },
    image: '/src/assets/images/slide_mulla_qirgiz_1796400858908.jpg',
  },
  {
    id: 'flowers',
    period: '1961 – Bugun',
    title: {
      uz: 'Gullar şahri va Xalqaro Gullar Festivali',
      en: 'City of Flowers & the International Flower Festival',
      ru: 'Город цветов и Международный фестиваль цветов',
    },
    summary: {
      uz: '60 yildan ortiq anʼana: millionlab gullar, Çortoq buloqlari va zamonaviy turizm.',
      en: 'Over 60 years of floral artistry, Chortoq mineral springs, and living hospitality.',
      ru: 'Более 60 лет традиций: миллионы цветов, источники Чартака и современное гостеприимство.',
    },
    details: {
      uz: '1961-yilda ilk bor taşkil etilgan Gullar bayrami bugun har yili millionlab mahalliy va xorijiy mehmonlarni jamlovçi Xalqaro Gullar Festivaliga aylandi. Çortoq şifobaxş buloqlari, Sulton Uvays Qaraniy ziyoratgohi va milliy oşxona viloyatning taşrif qoğozidir.',
      en: 'First celebrated in 1961, Namangan’s Flower Festival now welcomes millions of domestic and international visitors each spring and summer, complemented by Chortoq’s mineral resorts and living craft traditions.',
      ru: 'Впервые проведённый в 1961 году праздник сегодня стал Международным фестивалем цветов, ежегодно собирающим миллионы гостей со всего мира.',
    },
    relatedPlace: {
      uz: 'Çortoq toğlari va buloqlari',
      en: 'Chortoq Springs',
      ru: 'Источники Чартака',
    },
    image: '/src/assets/images/slide_chortoq_mountains_1796400855420.jpg',
  },
];

export const HistorySection: React.FC<HistorySectionProps> = ({ lang, onNavigate }) => {
  const [selectedEraId, setSelectedEraId] = useState(ERAS[0].id);
  const currentEra = ERAS.find((e) => e.id === selectedEraId) || ERAS[0];

  return (
    <section className="space-y-8 pb-16">
      <div className="space-y-2 max-w-3xl">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
          <Landmark className="w-4 h-4" />
          <span>
            {lang === 'uz'
              ? 'Madaniy meros xronologiyasi'
              : lang === 'ru'
                ? 'Хронология культурного наследия'
                : 'Regional Heritage Timeline'}
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-900 tracking-tight text-balance">
          {lang === 'uz'
            ? 'Namangan viloyati tarixi'
            : lang === 'ru'
              ? 'История Наманганской области'
              : 'History of Namangan Region'}
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
          {lang === 'uz'
            ? 'Qadimgi Axsikentdan tortib Bobur davri boğlari, Çust hunarmandçiligi va Gullar şahri anʼanasigaça.'
            : lang === 'ru'
              ? 'От древнего Ахсикента и садов эпохи Бабура до мастерских Чуста и традиций Города цветов.'
              : 'From ancient Axikent along the Silk Road to Babur’s gardens, Chust guilds, and the City of Flowers.'}
        </p>
      </div>

      {/* Era Selector */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 glass-well rounded-xl">
        {ERAS.map((era) => {
          const active = era.id === currentEra.id;
          return (
            <button
              key={era.id}
              type="button"
              onClick={() => setSelectedEraId(era.id)}
              className={`relative h-9 px-3.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                active ? 'text-neutral-900' : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="history-era-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 bg-white/95 rounded-lg shadow-xs border border-white"
                />
              )}
              <span className="relative z-10">{era.period}</span>
            </button>
          );
        })}
      </div>

      {/* Active Era Card */}
      <AnimatePresence mode="wait">
        <motion.article
          key={currentEra.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="glass-card rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[360px]">
            <img
              src={currentEra.image}
              alt={currentEra.title[lang]}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="font-mono-tabular text-xs font-semibold text-[#0F766E]">
                {currentEra.period} · {currentEra.relatedPlace[lang]}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-900 text-balance">
                {currentEra.title[lang]}
              </h2>
              <p className="text-sm font-medium text-neutral-800">{currentEra.summary[lang]}</p>
              <p className="text-sm text-neutral-600 leading-relaxed">{currentEra.details[lang]}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-neutral-200/50">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate('katalog')}
                className="h-10 px-4 btn-liquid-primary text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>
                  {lang === 'uz'
                    ? 'Katalogda köriş'
                    : lang === 'ru'
                      ? 'Смотреть в каталоге'
                      : 'Explore in Catalog'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate('plan')}
                className="h-10 px-4 glass-subtle hover:bg-white/90 text-neutral-800 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer"
              >
                {lang === 'uz'
                  ? 'Tarixiy tur tuziş'
                  : lang === 'ru'
                    ? 'Составить исторический тур'
                    : 'Build Heritage Plan'}
              </motion.button>
            </div>
          </div>
        </motion.article>
      </AnimatePresence>

      {/* All Eras Compact Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {ERAS.map((era, idx) => (
          <button
            key={era.id}
            type="button"
            onClick={() => setSelectedEraId(era.id)}
            className={`text-left glass-card rounded-2xl overflow-hidden transition-all cursor-pointer ${
              era.id === currentEra.id ? 'ring-2 ring-[#0F766E]/60' : 'hover:-translate-y-0.5'
            }`}
          >
            <div className="h-20 w-full overflow-hidden bg-neutral-200">
              <img
                src={era.image}
                alt={era.relatedPlace[lang]}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-3.5 space-y-1">
              <div className="font-mono-tabular text-xs font-semibold text-[#0F766E]">
                0{idx + 1} · {era.period}
              </div>
              <div className="text-sm font-semibold text-neutral-900 line-clamp-2">
                {era.relatedPlace[lang]}
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
