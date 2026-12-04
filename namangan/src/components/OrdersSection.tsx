import React from 'react';
import { Moon, Scissors, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { EveningEvent, Lang, TailorOrder, TailorProduct } from '../types';
import { EVENING_EVENTS, TAILOR_PRODUCTS } from '../data/catalog';
import { UI_TEXT, formatMoney } from '../data/i18n';

interface OrdersSectionProps {
  lang: Lang;
  daysCount: number;
  tailorOrders: TailorOrder[];
  day1PlaceIds: string[];
  onRequestTailorOrder: (product: TailorProduct) => void;
  onAddEveningEvent: (event: EveningEvent) => void;
}

export const OrdersSection: React.FC<OrdersSectionProps> = ({
  lang,
  daysCount,
  tailorOrders,
  day1PlaceIds,
  onRequestTailorOrder,
  onAddEveningEvent,
}) => {
  const isOvernightStay = daysCount >= 2;

  return (
    <section className="space-y-12 pb-16">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-semibold text-neutral-900 tracking-tight">
          {lang === 'uz'
            ? 'Qolişga sabab: Buyurtma va Keçki Namangan'
            : lang === 'ru'
              ? 'Повод остаться: Ателье и вечерняя программа'
              : 'Reason to Stay: Bespoke Atelier & Evening Namangan'}
        </h1>
        <p className="text-sm text-neutral-600">
          {lang === 'uz'
            ? 'Bugun ölçov bering — ertaga tayyor milliy libosni oling va tungi dasturdan bepul bahramand böling.'
            : lang === 'ru'
              ? 'Снимите мерки сегодня — заберите готовый наряд завтра и посетите вечернее шоу бесплатно.'
              : 'Get measured today, pick up your bespoke garment tomorrow, and unlock complimentary evening programs.'}
        </p>
      </div>

      {/* 1. "Ertaga tayyor" Atelier */}
      <div className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Scissors className="w-5 h-5 text-[#0F766E]" />
          <h2 className="font-display text-2xl font-semibold text-neutral-900">
            {lang === 'uz'
              ? '«Ertaga tayyor» atelyesi'
              : lang === 'ru'
                ? 'Ателье «Готово завтра»'
                : '«Ready Tomorrow» Atelier'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TAILOR_PRODUCTS.map((item) => {
            const alreadyOrdered = tailorOrders.some((o) => o.productId === item.id);
            return (
              <div
                key={item.id}
                className="group glass-card rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  {item.image && (
                    <div className="relative h-40 overflow-hidden bg-neutral-200">
                      <img
                        src={item.image}
                        alt={item.name[lang]}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="p-5 pb-3 space-y-2">
                    <div className="text-xs text-[#0F766E] font-medium">
                      {lang === 'uz'
                        ? '24 soatda tayyor'
                        : lang === 'ru'
                          ? 'Готово за 24 часа'
                          : '24-hour tailoring'}
                    </div>
                    <h3 className="text-base font-semibold text-neutral-900">{item.name[lang]}</h3>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      {item.description[lang]}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 space-y-3 border-t border-neutral-200/50">
                  <div className="font-mono-tabular text-base font-bold text-neutral-900">
                    {formatMoney(item.price, lang)}
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onRequestTailorOrder(item)}
                    className="w-full h-10 px-4 btn-liquid-primary text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    {alreadyOrdered
                      ? lang === 'uz'
                        ? 'Yana buyurtma beriş'
                        : lang === 'ru'
                          ? 'Заказать ещё'
                          : 'Order Another'
                      : lang === 'uz'
                        ? 'Buyurtma beriş'
                        : lang === 'ru'
                          ? 'Заказать пошив'
                          : 'Place Order'}
                  </motion.button>
                </div>
              </div>
            );
          })}
        </div>

        {tailorOrders.length > 0 && (
          <div className="bg-emerald-50/85 backdrop-blur-md border border-emerald-200 rounded-xl p-4 text-sm text-emerald-950 space-y-1">
            <div className="font-semibold">
              {lang === 'uz'
                ? 'Faol atelye buyurtmalari (1-kun ölçov oliş, 2-kun buyurtmani oliş rejaga qöşildi):'
                : lang === 'ru'
                  ? 'Активные заказы (снятие мерок в 1-й день и выдача во 2-й день добавлены в план):'
                  : 'Active atelier orders (Day 1 fitting & Day 2 pickup added to your itinerary):'}
            </div>
            <ul className="text-xs space-y-0.5 tabular-nums">
              {tailorOrders.map((o) => (
                <li key={o.id}>
                  · {o.productName[lang]} — {formatMoney(o.price, lang)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 2. Evening Namangan */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Moon className="w-5 h-5 text-[#0F766E]" />
            <h2 className="font-display text-2xl font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Keçki Namangan dasturlari'
                : lang === 'ru'
                  ? 'Вечерняя программа Намангана'
                  : 'Evening Namangan Programs'}
            </h2>
          </div>

          <span
            className={`text-xs font-semibold ${
              isOvernightStay ? 'text-[#0F766E]' : 'text-neutral-600'
            }`}
          >
            {isOvernightStay
              ? lang === 'uz'
                ? 'Tunab qoliş bonusi faol — barça keçki tadbirlar bepul!'
                : lang === 'ru'
                  ? 'Бонус за ночёвку активен — вечерние события бесплатны!'
                  : 'Overnight stay bonus active — evening events are free!'
              : lang === 'uz'
                ? '1 keça qolinsa bepul (hozirça 1 kunlik reja)'
                : lang === 'ru'
                  ? 'Бесплатно при ночёвке (сейчас план на 1 день)'
                  : 'Free when staying 1+ nights (currently 1-day trip)'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {EVENING_EVENTS.map((ev) => {
            const added = day1PlaceIds.includes(ev.placeId);
            return (
              <div
                key={ev.id}
                className="group glass-card rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  {ev.image && (
                    <div className="relative h-44 overflow-hidden bg-neutral-200">
                      <img
                        src={ev.image}
                        alt={ev.name[lang]}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="p-5 pb-3 space-y-2">
                    <div className="text-xs text-neutral-500 tabular-nums">
                      {ev.timeRange} · 1-
                      {lang === 'uz' ? 'kun keçasi' : lang === 'ru' ? 'й день вечером' : 'st evening'}
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900">{ev.name[lang]}</h3>
                    <p className="text-sm text-neutral-600">{ev.description[lang]}</p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 space-y-3 border-t border-neutral-200/50">
                  <div className="flex items-baseline gap-2 tabular-nums">
                    {isOvernightStay ? (
                      <>
                        <span className="text-base font-bold text-[#0F766E]">
                          {UI_TEXT.common.free[lang]}
                        </span>
                        <span className="text-xs text-neutral-400 line-through">
                          {formatMoney(ev.regularPrice, lang)}
                        </span>
                      </>
                    ) : (
                      <span className="text-base font-bold text-neutral-900">
                        {formatMoney(ev.regularPrice, lang)} {UI_TEXT.common.perPerson[lang]}
                      </span>
                    )}
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onAddEveningEvent(ev)}
                    className={`w-full h-10 px-4 text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      added
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm border border-blue-500/40'
                        : 'btn-liquid-primary'
                    }`}
                  >
                    {added && <Check className="w-4 h-4" />}
                    <span>
                      {added
                        ? lang === 'uz'
                          ? '1-kun keçasiga qöşilgan'
                          : lang === 'ru'
                            ? 'Добавлено на 1-й вечер'
                            : 'Added to Day 1 Evening'
                        : UI_TEXT.common.addToPlan[lang]}
                    </span>
                  </motion.button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
