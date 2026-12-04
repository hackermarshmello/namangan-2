import { FeedbackSentiment } from '../types';

export function redactPII(text: string): string {
  // Mask phone numbers, emails, and obvious numeric IDs
  return text
    .replace(/(\+?\d[\d\s\-()]{6,}\d)/g, '[telefon yaşirildi]')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[email yaşirildi]');
}

export function analyzeFeedbackLocally(text: string, stars: number): {
  q_uz: string;
  k: FeedbackSentiment;
  c: string[];
  thanks: string;
} {
  const cleaned = redactPII(text);
  const lower = cleaned.toLowerCase();

  const k: FeedbackSentiment = stars >= 4 ? 'ijobiy' : stars === 3 ? 'neytral' : 'salbiy';

  const categories: string[] = [];
  const rules: Array<{ cat: string; keywords: string[] }> = [
    {
      cat: 'Xizmat tezligi',
      keywords: ['tez', 'sekin', 'kut', 'navbat', 'fast', 'slow', 'wait', 'bill', 'быстр', 'долг', 'ждат', 'счет'],
    },
    {
      cat: 'Narx şaffofligi',
      keywords: ['narx', 'qimmat', 'arzon', 'chek', 'çek', 'to‘lov', 'tölov', 'tolov', 'price', 'cost', 'expensive', 'цен', 'дорог', 'счёт'],
    },
    {
      cat: 'Tozalik',
      keywords: ['toza', 'kir', 'iflos', 'ozoda', 'clean', 'dirty', 'hygiene', 'чист', 'гряз'],
    },
    {
      cat: 'Taom sifati',
      keywords: ['osh', 'oş', 'taom', 'mazali', 'ovqat', 'choy', 'çoy', 'food', 'plov', 'tasty', 'delicious', 'вкус', 'еда', 'плов'],
    },
    {
      cat: 'Xodimlar muomalasi',
      keywords: ['xodim', 'ofitsiant', 'usta', 'muomala', 'samimiy', 'staff', 'friendly', 'rude', 'персонал', 'вежлив'],
    },
    {
      cat: 'Til',
      keywords: ['til', 'ingliz', 'rus', 'menyu', 'tarjima', 'english', 'language', 'russian', 'язык', 'меню', 'перевод'],
    },
    {
      cat: 'Internet',
      keywords: ['wifi', 'wi-fi', 'internet', 'aloqa', 'интернет', 'вайфай'],
    },
  ];

  for (const r of rules) {
    if (r.keywords.some((kw) => lower.includes(kw))) {
      categories.push(r.cat);
    }
    if (categories.length >= 3) break;
  }

  return {
    q_uz: cleaned,
    k,
    c: categories.length > 0 ? categories : ['Xodimlar muomalasi'],
    thanks: 'Fikringiz uçun rahmat! Hamyonizga $0.40 bonus qöşildi.',
  };
}
