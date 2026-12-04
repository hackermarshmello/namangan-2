import { Origin, TransportOption } from '../types';

function makeAirOption(id: string, hours: number, priceRoundTrip: number): TransportOption {
  return {
    id,
    nameKey: 'flight_tashkent',
    hours,
    priceRoundTrip,
    passRisk: false,
    ticketUrl: 'https://www.uzairways.com',
    providerLabel: 'uzairways.com',
  };
}

export const ORIGINS: Origin[] = [
  // Uzbekistan Regions & Major Cities
  {
    id: 'tashkent',
    names: { uz: 'Toşkent', en: 'Tashkent', ru: 'Ташкент' },
    aliases: ['tashkent', 'toshkent', 'ташкент', 'tas', 'nurafshon', 'toshkent viloyati'],
    passRoute: true,
    transportOptions: [
      {
        id: 'tash_taxi',
        nameKey: 'taxi_pass',
        hours: 4.5,
        priceRoundTrip: 280000,
        passRisk: true,
        ticketUrl: 'https://my.gov.uz',
        providerLabel: 'Vodiy Taxi',
      },
      {
        id: 'tash_shuttle',
        nameKey: 'shuttle',
        hours: 4.2,
        priceRoundTrip: 240000,
        passRisk: true,
        ticketUrl: '#yol',
        providerLabel: 'Namangan Shuttle',
      },
      {
        id: 'tash_bus',
        nameKey: 'intercity_bus',
        hours: 5.0,
        priceRoundTrip: 150000,
        passRisk: true,
        ticketUrl: 'https://avtoticket.uz',
        providerLabel: 'Avtovokzal',
      },
      {
        id: 'tash_train',
        nameKey: 'train',
        hours: 4.5,
        priceRoundTrip: 210000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
      {
        id: 'tash_flight',
        nameKey: 'flight',
        hours: 0.9,
        priceRoundTrip: 820000,
        passRisk: false,
        ticketUrl: 'https://www.uzairways.com',
        providerLabel: 'uzairways.com',
      },
    ],
  },
  {
    id: 'fergana',
    names: { uz: "Farğona", en: 'Fergana', ru: 'Фергана' },
    aliases: ['fargona', 'fergana', 'фергана', 'fargʻona'],
    passRoute: false,
    transportOptions: [
      {
        id: 'ferg_etrain',
        nameKey: 'electric_train',
        hours: 1.5,
        priceRoundTrip: 55000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
      {
        id: 'ferg_taxi',
        nameKey: 'valley_taxi',
        hours: 1.3,
        priceRoundTrip: 90000,
        passRisk: false,
        ticketUrl: '#yol',
        providerLabel: 'Vodiy Taxi',
      },
      {
        id: 'ferg_bus',
        nameKey: 'intercity_bus',
        hours: 1.6,
        priceRoundTrip: 37500,
        passRisk: false,
        ticketUrl: '#yol',
        providerLabel: 'Avtovokzal',
      },
    ],
  },
  {
    id: 'andijan',
    names: { uz: 'Andijon', en: 'Andijan', ru: 'Андижан' },
    aliases: ['andijon', 'andijan', 'андижан'],
    passRoute: false,
    transportOptions: [
      {
        id: 'and_etrain',
        nameKey: 'electric_train',
        hours: 1.4,
        priceRoundTrip: 50000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
      {
        id: 'and_taxi',
        nameKey: 'valley_taxi',
        hours: 1.2,
        priceRoundTrip: 85000,
        passRisk: false,
        ticketUrl: '#yol',
        providerLabel: 'Vodiy Taxi',
      },
    ],
  },
  {
    id: 'kokand',
    names: { uz: "Qöqon", en: 'Kokand', ru: 'Коканд' },
    aliases: ['qoqon', 'kokand', 'коканд', 'қўқон'],
    passRoute: false,
    transportOptions: [
      {
        id: 'kok_etrain',
        nameKey: 'electric_train',
        hours: 1.1,
        priceRoundTrip: 45000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
      {
        id: 'kok_taxi',
        nameKey: 'valley_taxi',
        hours: 1.1,
        priceRoundTrip: 80000,
        passRisk: false,
        ticketUrl: '#yol',
        providerLabel: 'Vodiy Taxi',
      },
    ],
  },
  {
    id: 'margilan',
    names: { uz: "Marğilon", en: 'Margilan', ru: 'Маргилан' },
    aliases: ['margilon', 'margilan', 'маргилан'],
    passRoute: false,
    transportOptions: [
      {
        id: 'marg_etrain',
        nameKey: 'electric_train',
        hours: 1.4,
        priceRoundTrip: 52000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
      {
        id: 'marg_taxi',
        nameKey: 'valley_taxi',
        hours: 1.2,
        priceRoundTrip: 85000,
        passRisk: false,
        ticketUrl: '#yol',
        providerLabel: 'Vodiy Taxi',
      },
    ],
  },
  {
    id: 'samarkand',
    names: { uz: 'Samarqand', en: 'Samarkand', ru: 'Самарканд' },
    aliases: ['samarqand', 'samarkand', 'самарканд'],
    passRoute: true,
    transportOptions: [
      {
        id: 'sam_train',
        nameKey: 'train',
        hours: 7.5,
        priceRoundTrip: 420000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
      {
        id: 'sam_taxi',
        nameKey: 'taxi_pass',
        hours: 7.5,
        priceRoundTrip: 520000,
        passRisk: true,
        ticketUrl: '#yol',
        providerLabel: 'Intercity Taxi',
      },
      {
        id: 'sam_bus',
        nameKey: 'intercity_bus',
        hours: 8.5,
        priceRoundTrip: 260000,
        passRisk: true,
        ticketUrl: 'https://avtoticket.uz',
        providerLabel: 'Avtovokzal',
      },
      makeAirOption('sam_air', 2.5, 1150000),
    ],
  },
  {
    id: 'bukhara',
    names: { uz: 'Buxoro', en: 'Bukhara', ru: 'Бухара' },
    aliases: ['buxoro', 'bukhara', 'бухара'],
    passRoute: false,
    transportOptions: [
      {
        id: 'bux_train',
        nameKey: 'train',
        hours: 9.5,
        priceRoundTrip: 520000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
      makeAirOption('bux_air', 3.0, 1280000),
    ],
  },
  {
    id: 'khorezm',
    names: { uz: 'Xorazm (Urganç)', en: 'Khorezm (Urgench)', ru: 'Хорезм (Ургенч)' },
    aliases: ['xorazm', 'urganch', 'xiva', 'khiva', 'urgench', 'хорезм', 'ургенч', 'хива'],
    passRoute: false,
    transportOptions: [
      makeAirOption('xiva_air', 2.2, 1480000),
      {
        id: 'xiva_train',
        nameKey: 'train',
        hours: 15,
        priceRoundTrip: 680000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
    ],
  },
  {
    id: 'karakalpakstan',
    names: { uz: "Qoraqalpoğiston (Nukus)", en: 'Karakalpakstan (Nukus)', ru: 'Каракалпакстан (Нукус)' },
    aliases: ['qoraqalpogiston', 'nukus', 'karakalpakstan', 'нукус', 'каракалпакстан'],
    passRoute: false,
    transportOptions: [
      makeAirOption('nukus_air', 2.5, 1550000),
      {
        id: 'nukus_train',
        nameKey: 'train',
        hours: 17,
        priceRoundTrip: 720000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
    ],
  },
  {
    id: 'kashkadarya',
    names: { uz: 'Qaşqadaryo (Qarşi)', en: 'Kashkadarya (Karshi)', ru: 'Кашкадарья (Карши)' },
    aliases: ['qarshi', 'karshi', 'qashqadaryo', 'kashkadarya', 'карши', 'кашкадарья'],
    passRoute: true,
    transportOptions: [
      {
        id: 'qar_train',
        nameKey: 'train',
        hours: 8.5,
        priceRoundTrip: 480000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
      makeAirOption('qar_air', 3.0, 1250000),
    ],
  },
  {
    id: 'surkhandarya',
    names: { uz: 'Surxondaryo (Termiz)', en: 'Surkhandarya (Termez)', ru: 'Сурхандарья (Термез)' },
    aliases: ['termiz', 'termez', 'surxondaryo', 'термез', 'сурхандарья'],
    passRoute: false,
    transportOptions: [
      makeAirOption('term_air', 2.4, 1380000),
      {
        id: 'term_train',
        nameKey: 'train',
        hours: 13,
        priceRoundTrip: 600000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
    ],
  },
  {
    id: 'navoi',
    names: { uz: 'Navoiy', en: 'Navoi', ru: 'Навои' },
    aliases: ['navoiy', 'navoi', 'навои'],
    passRoute: false,
    transportOptions: [
      {
        id: 'nav_train',
        nameKey: 'train',
        hours: 9.0,
        priceRoundTrip: 490000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
      makeAirOption('nav_air', 2.8, 1220000),
    ],
  },
  {
    id: 'jizzakh',
    names: { uz: 'Jizzax', en: 'Jizzakh', ru: 'Джизак' },
    aliases: ['jizzax', 'jizzakh', 'джизак'],
    passRoute: true,
    transportOptions: [
      {
        id: 'jiz_train',
        nameKey: 'train',
        hours: 6.5,
        priceRoundTrip: 350000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
      {
        id: 'jiz_taxi',
        nameKey: 'taxi_pass',
        hours: 6.2,
        priceRoundTrip: 420000,
        passRisk: true,
        ticketUrl: '#yol',
        providerLabel: 'Intercity Taxi',
      },
    ],
  },
  {
    id: 'syrdarya',
    names: { uz: 'Sirdaryo (Guliston)', en: 'Syrdarya (Gulistan)', ru: 'Сырдарья (Гулистан)' },
    aliases: ['sirdaryo', 'guliston', 'syrdarya', 'гулистан', 'сырдарья'],
    passRoute: true,
    transportOptions: [
      {
        id: 'sir_train',
        nameKey: 'train',
        hours: 5.5,
        priceRoundTrip: 310000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
      {
        id: 'sir_taxi',
        nameKey: 'taxi_pass',
        hours: 5.2,
        priceRoundTrip: 370000,
        passRisk: true,
        ticketUrl: '#yol',
        providerLabel: 'Intercity Taxi',
      },
    ],
  },

  // Neighboring Central Asia & CIS Major Cities / Countries
  {
    id: 'osh',
    names: { uz: "Öş (Qirğiziston)", en: 'Osh (Kyrgyzstan)', ru: 'Ош (Кыргызстан)' },
    aliases: ['osh', 'ош'],
    passRoute: false,
    transportOptions: [
      {
        id: 'osh_car',
        nameKey: 'border_car',
        hours: 2.5,
        priceRoundTrip: 220000,
        passRisk: false,
        ticketUrl: '#yol',
        providerLabel: 'Dostlik / Uchqo‘rg‘on',
      },
    ],
  },
  {
    id: 'bishkek',
    names: { uz: "Bişkek (Qirğiziston)", en: 'Bishkek (Kyrgyzstan)', ru: 'Бишкек (Кыргызстан)' },
    aliases: ['bishkek', 'qirgiziston', 'kyrgyzstan', 'бишкек', 'кыргызстан'],
    passRoute: false,
    transportOptions: [
      makeAirOption('bsk_air', 2.0, 2200000),
      {
        id: 'bsk_car',
        nameKey: 'border_car',
        hours: 8.5,
        priceRoundTrip: 950000,
        passRisk: true,
        ticketUrl: '#yol',
        providerLabel: 'Border Auto',
      },
    ],
  },
  {
    id: 'almaty',
    names: { uz: "Olmaota (Qozoğiston)", en: 'Almaty (Kazakhstan)', ru: 'Алматы (Казахстан)' },
    aliases: ['olmaota', 'almaty', 'алматы', 'алма-ата'],
    passRoute: false,
    transportOptions: [
      makeAirOption('ala_air', 1.8, 2550000),
      {
        id: 'ala_train',
        nameKey: 'train',
        hours: 16,
        priceRoundTrip: 1200000,
        passRisk: false,
        ticketUrl: 'https://eticket.railway.uz',
        providerLabel: 'railway.uz',
      },
    ],
  },
  {
    id: 'kazakhstan',
    names: { uz: "Qozoğiston", en: 'Kazakhstan', ru: 'Казахстан' },
    aliases: ['qozogiston', 'kazakhstan', 'astana', 'shymkent', 'казахстан', 'астана', 'шымкент'],
    passRoute: false,
    transportOptions: [makeAirOption('kaz_air', 2.4, 2650000)],
  },
  {
    id: 'tajikistan',
    names: { uz: 'Tojikiston (Xöjand / Duşanbe)', en: 'Tajikistan (Khujand / Dushanbe)', ru: 'Таджикистан (Худжанд / Душанбе)' },
    aliases: ['tojikiston', 'tajikistan', 'dushanbe', 'khujand', 'таджикистан', 'душанбе', 'худжанд'],
    passRoute: false,
    transportOptions: [
      {
        id: 'tjk_car',
        nameKey: 'border_car',
        hours: 3.5,
        priceRoundTrip: 480000,
        passRisk: false,
        ticketUrl: '#yol',
        providerLabel: 'Pop / Andarkhon',
      },
      makeAirOption('tjk_air', 2.2, 2400000),
    ],
  },
  {
    id: 'turkmenistan',
    names: { uz: 'Turkmaniston', en: 'Turkmenistan', ru: 'Туркменистан' },
    aliases: ['turkmaniston', 'turkmenistan', 'ashgabat', 'туркменистан', 'ашхабад'],
    passRoute: false,
    transportOptions: [makeAirOption('tkm_air', 3.5, 3900000)],
  },
  {
    id: 'moscow',
    names: { uz: 'Moskva (Rossiya)', en: 'Moscow (Russia)', ru: 'Москва (Россия)' },
    aliases: ['moskva', 'moscow', 'москва', 'rossiya', 'russia', 'россия'],
    passRoute: false,
    transportOptions: [
      {
        id: 'mow_flight',
        nameKey: 'flight',
        hours: 4.3,
        priceRoundTrip: 4200000,
        passRisk: false,
        ticketUrl: 'https://www.uzairways.com',
        providerLabel: 'uzairways.com',
      },
      {
        id: 'mow_via_tas',
        nameKey: 'flight_tashkent',
        hours: 6.5,
        priceRoundTrip: 4450000,
        passRisk: false,
        ticketUrl: 'https://www.uzairways.com',
        providerLabel: 'uzairways.com',
      },
    ],
  },
  {
    id: 'spb',
    names: { uz: 'Sankt-Peterburg (Rossiya)', en: 'Saint Petersburg (Russia)', ru: 'Санкт-Петербург (Россия)' },
    aliases: ['sankt-peterburg', 'saint petersburg', 'spb', 'питер', 'санкт-петербург'],
    passRoute: false,
    transportOptions: [makeAirOption('led_air', 4.8, 4500000)],
  },
  {
    id: 'azerbaijan',
    names: { uz: 'Ozarbayjon', en: 'Azerbaijan', ru: 'Азербайджан' },
    aliases: ['ozarbayjon', 'azerbaijan', 'baku', 'азербайджан', 'баку'],
    passRoute: false,
    transportOptions: [makeAirOption('aze_air', 4.0, 3800000)],
  },
  {
    id: 'belarus',
    names: { uz: 'Belarus', en: 'Belarus', ru: 'Беларусь' },
    aliases: ['belarus', 'minsk', 'беларусь', 'минск'],
    passRoute: false,
    transportOptions: [makeAirOption('blr_air', 5.2, 4600000)],
  },
  {
    id: 'georgia',
    names: { uz: 'Gruziya', en: 'Georgia', ru: 'Грузия' },
    aliases: ['gruziya', 'georgia', 'tbilisi', 'грузия', 'тбилиси'],
    passRoute: false,
    transportOptions: [makeAirOption('geo_air', 4.5, 4100000)],
  },
  {
    id: 'armenia',
    names: { uz: 'Armaniston', en: 'Armenia', ru: 'Армения' },
    aliases: ['armaniston', 'armenia', 'yerevan', 'армения', 'ереван'],
    passRoute: false,
    transportOptions: [makeAirOption('arm_air', 4.6, 4150000)],
  },
  {
    id: 'moldova',
    names: { uz: 'Moldova', en: 'Moldova', ru: 'Молдова' },
    aliases: ['moldova', 'chisinau', 'молдова'],
    passRoute: false,
    transportOptions: [makeAirOption('mda_air', 6.0, 5200000)],
  },

  // Turkey, Middle East & Arab States, Iran, Egypt
  {
    id: 'istanbul',
    names: { uz: 'Istanbul (Turkiya)', en: 'Istanbul (Turkey)', ru: 'Стамбул (Турция)' },
    aliases: ['istanbul', 'turkiya', 'turkey', 'ankara', 'antalya', 'стамбул', 'турция'],
    passRoute: false,
    transportOptions: [
      {
        id: 'ist_direct',
        nameKey: 'flight',
        hours: 5.0,
        priceRoundTrip: 5600000,
        passRisk: false,
        ticketUrl: 'https://www.uzairways.com',
        providerLabel: 'uzairways.com / Turkish',
      },
    ],
  },
  {
    id: 'dubai',
    names: { uz: 'Dubay (BAA)', en: 'Dubai (UAE)', ru: 'Дубай (ОАЭ)' },
    aliases: ['dubay', 'dubai', 'baa', 'uae', 'abu dhabi', 'дубай', 'оаэ'],
    passRoute: false,
    transportOptions: [
      {
        id: 'dxb_flight',
        nameKey: 'flight',
        hours: 3.8,
        priceRoundTrip: 4900000,
        passRisk: false,
        ticketUrl: 'https://www.uzairways.com',
        providerLabel: 'Air Arabia / Flydubai',
      },
    ],
  },
  {
    id: 'jeddah',
    names: { uz: 'Jidda (Saudiya Arabistoni)', en: 'Jeddah (Saudi Arabia)', ru: 'Джидда (Саудовская Аравия)' },
    aliases: ['jidda', 'jeddah', 'saudi', 'saudiya', 'riyadh', 'makka', 'джидда', 'саудовская аравия'],
    passRoute: false,
    transportOptions: [makeAirOption('jed_air', 5.2, 6200000)],
  },
  {
    id: 'qatar',
    names: { uz: 'Qatar (Doha)', en: 'Qatar (Doha)', ru: 'Катар (Доха)' },
    aliases: ['qatar', 'doha', 'катар', 'доха'],
    passRoute: false,
    transportOptions: [makeAirOption('qat_air', 4.5, 5800000)],
  },
  {
    id: 'kuwait',
    names: { uz: 'Quvayt', en: 'Kuwait', ru: 'Кувейт' },
    aliases: ['quvayt', 'kuwait', 'кувейт'],
    passRoute: false,
    transportOptions: [makeAirOption('kwt_air', 4.6, 5600000)],
  },
  {
    id: 'oman',
    names: { uz: 'Ummon', en: 'Oman', ru: 'Оман' },
    aliases: ['ummon', 'oman', 'muscat', 'оман'],
    passRoute: false,
    transportOptions: [makeAirOption('omn_air', 4.8, 5700000)],
  },
  {
    id: 'jordan',
    names: { uz: 'Iordaniya', en: 'Jordan', ru: 'Иордания' },
    aliases: ['iordaniya', 'jordan', 'amman', 'иордания'],
    passRoute: false,
    transportOptions: [makeAirOption('jor_air', 6.0, 6100000)],
  },
  {
    id: 'iran',
    names: { uz: 'Eron (Tehron)', en: 'Iran (Tehran)', ru: 'Иран (Тегеран)' },
    aliases: ['eron', 'iran', 'tehran', 'tehron', 'иран', 'тегеран'],
    passRoute: false,
    transportOptions: [makeAirOption('irn_air', 4.0, 4400000)],
  },
  {
    id: 'egypt',
    names: { uz: 'Misr (Qohira / Şarm)', en: 'Egypt (Cairo / Sharm)', ru: 'Египет (Каир)' },
    aliases: ['misr', 'egypt', 'cairo', 'qohira', 'египет', 'каир'],
    passRoute: false,
    transportOptions: [makeAirOption('egy_air', 6.2, 6400000)],
  },

  // South & East Asia
  {
    id: 'delhi',
    names: { uz: 'Dehli (Hindiston)', en: 'Delhi (India)', ru: 'Дели (Индия)' },
    aliases: ['dehli', 'delhi', 'hindiston', 'india', 'mumbai', 'дели', 'индия'],
    passRoute: false,
    transportOptions: [makeAirOption('del_air', 3.4, 4600000)],
  },
  {
    id: 'pakistan',
    names: { uz: 'Pokiston (Islomobod / Lahor)', en: 'Pakistan (Islamabad / Lahore)', ru: 'Пакистан (Исламабад / Лахор)' },
    aliases: ['pokiston', 'pakistan', 'islamabad', 'lahore', 'пакистан'],
    passRoute: false,
    transportOptions: [makeAirOption('pak_air', 3.2, 4300000)],
  },
  {
    id: 'china',
    names: { uz: 'Xitoy (Pekin / Urumçi)', en: 'China (Beijing / Urumqi)', ru: 'Китай (Пекин / Урумчи)' },
    aliases: ['xitoy', 'china', 'beijing', 'shanghai', 'urumqi', 'китай', 'пекин'],
    passRoute: false,
    transportOptions: [makeAirOption('chn_air', 5.8, 6700000)],
  },
  {
    id: 'seoul',
    names: { uz: 'Seul (Janubiy Koreya)', en: 'Seoul (South Korea)', ru: 'Сеул (Южная Корея)' },
    aliases: ['seul', 'seoul', 'korea', 'koreya', 'south korea', 'корея', 'сеул'],
    passRoute: false,
    transportOptions: [makeAirOption('kor_air', 7.2, 7900000)],
  },
  {
    id: 'japan',
    names: { uz: 'Yaponiya (Tokio)', en: 'Japan (Tokyo)', ru: 'Япония (Токио)' },
    aliases: ['yaponiya', 'japan', 'tokyo', 'tokio', 'япония', 'токио'],
    passRoute: false,
    transportOptions: [makeAirOption('jpn_air', 9.0, 9600000)],
  },
  {
    id: 'malaysia',
    names: { uz: 'Malayziya (Kuala-Lumpur)', en: 'Malaysia (Kuala Lumpur)', ru: 'Малайзия (Куала-Лумпур)' },
    aliases: ['malayziya', 'malaysia', 'kuala lumpur', 'малайзия'],
    passRoute: false,
    transportOptions: [makeAirOption('mys_air', 7.5, 7400000)],
  },
  {
    id: 'indonesia',
    names: { uz: 'Indoneziya (Jakarta)', en: 'Indonesia (Jakarta)', ru: 'Индонезия (Джакарта)' },
    aliases: ['indoneziya', 'indonesia', 'jakarta', 'bali', 'индонезия'],
    passRoute: false,
    transportOptions: [makeAirOption('idn_air', 9.2, 8500000)],
  },
  {
    id: 'thailand',
    names: { uz: 'Tailand (Bangkok)', en: 'Thailand (Bangkok)', ru: 'Таиланд (Бангкок)' },
    aliases: ['tailand', 'thailand', 'bangkok', 'таиланд', 'бангкок'],
    passRoute: false,
    transportOptions: [makeAirOption('tha_air', 6.8, 7200000)],
  },
  {
    id: 'vietnam',
    names: { uz: 'Vyetnam', en: 'Vietnam', ru: 'Вьетнам' },
    aliases: ['vyetnam', 'vietnam', 'hanoi', 'вьетнам'],
    passRoute: false,
    transportOptions: [makeAirOption('vnm_air', 7.4, 7600000)],
  },
  {
    id: 'singapore',
    names: { uz: 'Singapur', en: 'Singapore', ru: 'Сингапур' },
    aliases: ['singapur', 'singapore', 'сингапур'],
    passRoute: false,
    transportOptions: [makeAirOption('sgp_air', 8.0, 8200000)],
  },

  // Europe
  {
    id: 'london',
    names: { uz: 'London (Buyuk Britaniya)', en: 'London (United Kingdom)', ru: 'Лондон (Великобритания)' },
    aliases: ['london', 'uk', 'britain', 'england', 'buyuk britaniya', 'лондон', 'великобритания'],
    passRoute: false,
    transportOptions: [makeAirOption('gbr_air', 8.0, 8600000)],
  },
  {
    id: 'germany',
    names: { uz: 'Germaniya (Frankfurt / Berlin)', en: 'Germany (Frankfurt / Berlin)', ru: 'Германия (Франкфурт / Берлин)' },
    aliases: ['germ', 'germaniya', 'germany', 'berlin', 'frankfurt', 'munich', 'германия', 'берлин'],
    passRoute: false,
    transportOptions: [makeAirOption('deu_air', 7.4, 8300000)],
  },
  {
    id: 'france',
    names: { uz: 'Fransiya (Parij)', en: 'France (Paris)', ru: 'Франция (Париж)' },
    aliases: ['fransiya', 'france', 'paris', 'parij', 'франция', 'париж'],
    passRoute: false,
    transportOptions: [makeAirOption('fra_air', 7.8, 8600000)],
  },
  {
    id: 'italy',
    names: { uz: 'Italiya (Rim / Milan)', en: 'Italy (Rome / Milan)', ru: 'Италия (Рим / Милан)' },
    aliases: ['italiya', 'italy', 'rome', 'milan', 'италия', 'рим', 'милан'],
    passRoute: false,
    transportOptions: [makeAirOption('ita_air', 7.5, 8100000)],
  },
  {
    id: 'spain',
    names: { uz: 'Ispaniya (Madrid)', en: 'Spain (Madrid)', ru: 'Испания (Мадрид)' },
    aliases: ['ispaniya', 'spain', 'madrid', 'barcelona', 'испания', 'мадрид'],
    passRoute: false,
    transportOptions: [makeAirOption('esp_air', 8.5, 8900000)],
  },
  {
    id: 'poland',
    names: { uz: 'Polşa (Varşava)', en: 'Poland (Warsaw)', ru: 'Польша (Варшава)' },
    aliases: ['polsha', 'poland', 'warsaw', 'польша', 'варшава'],
    passRoute: false,
    transportOptions: [makeAirOption('pol_air', 6.8, 7600000)],
  },
  {
    id: 'netherlands',
    names: { uz: 'Niderlandiya (Amsterdam)', en: 'Netherlands (Amsterdam)', ru: 'Нидерланды (Амстердам)' },
    aliases: ['niderlandiya', 'netherlands', 'holland', 'amsterdam', 'нидерланды'],
    passRoute: false,
    transportOptions: [makeAirOption('nld_air', 7.6, 8500000)],
  },
  {
    id: 'switzerland',
    names: { uz: 'Şveytsariya', en: 'Switzerland', ru: 'Швейцария' },
    aliases: ['shveytsariya', 'switzerland', 'zurich', 'geneva', 'швейцария'],
    passRoute: false,
    transportOptions: [makeAirOption('che_air', 7.5, 8900000)],
  },
  {
    id: 'austria',
    names: { uz: 'Avstriya (Vena)', en: 'Austria (Vienna)', ru: 'Австрия (Вена)' },
    aliases: ['avstriya', 'austria', 'vienna', 'австрия', 'вена'],
    passRoute: false,
    transportOptions: [makeAirOption('aut_air', 7.0, 8100000)],
  },
  {
    id: 'czechia',
    names: { uz: 'Çexiya (Praga)', en: 'Czechia (Prague)', ru: 'Чехия (Прага)' },
    aliases: ['chexiya', 'czech', 'prague', 'praga', 'чехия', 'прага'],
    passRoute: false,
    transportOptions: [makeAirOption('cze_air', 7.1, 7900000)],
  },
  {
    id: 'hungary',
    names: { uz: 'Vengriya (Budapeşt)', en: 'Hungary (Budapest)', ru: 'Венгрия (Будапешт)' },
    aliases: ['vengriya', 'hungary', 'budapest', 'венгрия', 'будапешт'],
    passRoute: false,
    transportOptions: [makeAirOption('hun_air', 6.9, 7700000)],
  },
  {
    id: 'greece',
    names: { uz: 'Gretsiya (Afina)', en: 'Greece (Athens)', ru: 'Греция (Афины)' },
    aliases: ['gretsiya', 'greece', 'athens', 'греция', 'афины'],
    passRoute: false,
    transportOptions: [makeAirOption('grc_air', 6.5, 7600000)],
  },
  {
    id: 'sweden',
    names: { uz: 'Şvetsiya', en: 'Sweden', ru: 'Швеция' },
    aliases: ['shvetsiya', 'sweden', 'stockholm', 'швеция'],
    passRoute: false,
    transportOptions: [makeAirOption('swe_air', 7.7, 8600000)],
  },

  // Americas & Oceania
  {
    id: 'usa',
    names: { uz: 'AQŞ (Nyu-York / Vaşington)', en: 'USA (New York / Washington)', ru: 'США (Нью-Йорк / Вашингтон)' },
    aliases: ['aqsh', 'usa', 'united states', 'america', 'new york', 'washington', 'сша', 'америка'],
    passRoute: false,
    transportOptions: [makeAirOption('usa_air', 14.5, 13800000)],
  },
  {
    id: 'canada',
    names: { uz: 'Kanada (Toronto)', en: 'Canada (Toronto)', ru: 'Канада (Торонто)' },
    aliases: ['kanada', 'canada', 'toronto', 'канада'],
    passRoute: false,
    transportOptions: [makeAirOption('can_air', 15.0, 14200000)],
  },
  {
    id: 'brazil',
    names: { uz: 'Braziliya', en: 'Brazil', ru: 'Бразилия' },
    aliases: ['braziliya', 'brazil', 'sao paulo', 'бразилия'],
    passRoute: false,
    transportOptions: [makeAirOption('bra_air', 19.5, 16800000)],
  },
  {
    id: 'australia',
    names: { uz: 'Avstraliya (Sidney)', en: 'Australia (Sydney)', ru: 'Австралия (Сидней)' },
    aliases: ['avstraliya', 'australia', 'sydney', 'melbourne', 'австралия', 'сидней'],
    passRoute: false,
    transportOptions: [makeAirOption('aus_air', 17.5, 15900000)],
  },
];

export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .replace(/['‘’`ʻʼ".,\-()]/g, '')
    .replace(/ö/g, 'o')
    .replace(/ğ/g, 'g')
    .replace(/ş/g, 'sh')
    .replace(/ç/g, 'ch')
    .replace(/\s+/g, ' ')
    .trim();
}

export function findOriginMatches(query: string): Origin[] {
  const q = normalizeQuery(query);
  if (!q) return ORIGINS.slice(0, 12);

  const scored: Array<{ origin: Origin; score: number }> = [];

  for (const origin of ORIGINS) {
    const candidates = [
      origin.names.uz,
      origin.names.en,
      origin.names.ru,
      ...origin.aliases,
    ].map(normalizeQuery);

    let bestScore = 0;
    for (const cand of candidates) {
      if (cand === q) {
        bestScore = Math.max(bestScore, 100);
      } else if (cand.startsWith(q)) {
        bestScore = Math.max(bestScore, 70);
      } else if (cand.includes(q)) {
        bestScore = Math.max(bestScore, 40);
      }
    }

    if (bestScore > 0) {
      scored.push({ origin, score: bestScore });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.origin);
}

export function resolveOrigin(input: string, fallbackId = 'tashkent'): Origin {
  const trimmed = input.trim();
  if (!trimmed) {
    return ORIGINS.find((o) => o.id === fallbackId) || ORIGINS[0];
  }
  const byId = ORIGINS.find((o) => o.id === trimmed);
  if (byId) return byId;

  const matches = findOriginMatches(trimmed);
  if (matches.length > 0) return matches[0];

  // Not in database: generic air option with estimated flag
  return {
    id: `custom:${trimmed}`,
    names: { uz: trimmed, en: trimmed, ru: trimmed },
    aliases: [],
    passRoute: false,
    estimated: true,
    transportOptions: [
      {
        id: 'custom_air',
        nameKey: 'flight_tashkent',
        hours: 7.5,
        priceRoundTrip: 7500000,
        passRisk: false,
        ticketUrl: 'https://www.uzairways.com',
        providerLabel: 'uzairways.com',
      },
    ],
  };
}
