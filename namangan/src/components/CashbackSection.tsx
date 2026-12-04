import React, { useState } from 'react';
import { QrCode, ArrowRightLeft, AlertCircle, BadgePercent, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { CashbackPartnerRequest, Lang, PoolMap, WalletState } from '../types';
import { PARTNER_BUSINESSES } from '../data/catalog';
import { CURRENCY_LABEL, UI_TEXT, USD_RATE, formatMoney } from '../data/i18n';

interface CashbackSectionProps {
  lang: Lang;
  wallet: WalletState;
  pool: PoolMap;
  approvedCashbackRules: CashbackPartnerRequest[];
  onScanReceipt: (bizId: string, bizName: string, amount: number) => void;
  onRedeemPoints: (
    bizId: string,
    bizName: string,
    amount: number
  ) => { ok: boolean; reason?: string };
}

export const CashbackSection: React.FC<CashbackSectionProps> = ({
  lang,
  wallet,
  pool,
  approvedCashbackRules,
  onScanReceipt,
  onRedeemPoints,
}) => {
  const [selectedBizId, setSelectedBizId] = useState(PARTNER_BUSINESSES[0].id);
  const [purchaseAmount, setPurchaseAmount] = useState(150000);
  const [redeemError, setRedeemError] = useState<string | null>(null);

  const selectedBiz =
    PARTNER_BUSINESSES.find((b) => b.id === selectedBizId) || PARTNER_BUSINESSES[0];

  const sourceTotal = Object.values(wallet.balancesBySource).reduce((a, b) => a + b, 0);
  const totalPoints = sourceTotal + wallet.feedbackBonus;

  const eligiblePointsAtSelected =
    Object.entries(wallet.balancesBySource)
      .filter(([id]) => id !== selectedBizId)
      .reduce((sum, [, val]) => sum + val, 0) + wallet.feedbackBonus;

  const maxDiscount30 = Math.floor(purchaseAmount * 0.3);

  const handleScan = () => {
    setRedeemError(null);
    onScanReceipt(selectedBiz.id, selectedBiz.name, purchaseAmount);
  };

  const handleRedeem = () => {
    setRedeemError(null);
    const res = onRedeemPoints(selectedBiz.id, selectedBiz.name, purchaseAmount);
    if (!res.ok && res.reason) {
      setRedeemError(res.reason);
    }
  };

  return (
    <section className="space-y-10 pb-16">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-semibold text-neutral-900 tracking-tight">
          {lang === 'uz'
            ? 'Kesişgan Keşbek Tizimi'
            : lang === 'ru'
              ? 'Система кросс-кешбэка'
              : 'Cross-Partner Cashback'}
        </h1>
        <p className="text-sm text-neutral-600 max-w-3xl">
          {lang === 'uz'
            ? 'Fiskal çek QR-kodidan 5% keşbek oling. Bir hamkorda olingan bonus faqat boşqa hamkorlarda çegirma (çekning 30% gaça, $ USD hisobida) sifatida işlaydi.'
            : lang === 'ru'
              ? 'Получайте 5% кешбэка с фискального чека в $ USD. Кешбэк от одного партнёра действует только у других партнёров (скидка до 30% чека).'
              : 'Earn 5% cashback in $ USD from fiscal QR receipts. Cashback earned at Business A redeems exclusively at other partners (up to 30% of receipt).'}
        </p>
      </div>

      {/* Active Two-Business Approved Cashback Rules */}
      {approvedCashbackRules.length > 0 && (
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BadgePercent className="w-5 h-5 text-[#0F766E]" />
              <h2 className="text-base font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Faol hamkorlik keşbeklari (ikkinçi biznes tasdiğidan söng kuçga kirgan)'
                  : lang === 'ru'
                    ? 'Активные кешбэк-связи (подтверждённые вторым бизнесом)'
                    : 'Active Cross-Partner Cashback Rules (Partner-Approved)'}
              </h2>
            </div>
            <span className="text-xs text-[#0F766E] font-semibold">
              3+ {lang === 'uz' ? 'savdo şarti bajarilgan' : lang === 'ru' ? 'сделки выполнены' : 'sales verified'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {approvedCashbackRules.map((rule) => {
              const fromBiz = PARTNER_BUSINESSES.find((b) => b.id === rule.fromBizId);
              const toBiz = PARTNER_BUSINESSES.find((b) => b.id === rule.toBizId);
              return (
                <div key={rule.id} className="glass-subtle rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      +{rule.percent}%
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      {rule.locationScope === 'nearby'
                        ? lang === 'uz'
                          ? 'Yaqin atrof'
                          : lang === 'ru'
                            ? 'Рядом'
                            : 'Nearby'
                        : lang === 'uz'
                          ? 'Boşqa manzil'
                          : lang === 'ru'
                            ? 'Другой адрес'
                            : 'Other address'}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-neutral-900">
                    {fromBiz?.name || rule.fromBizId} → {toBiz?.name || rule.toBizId}
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">{rule.note[lang]}</p>
                  <div className="text-[11px] font-mono-tabular text-neutral-500">
                    Min: {formatMoney(rule.minSpendUZS, lang)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Wallet + Simulator Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-5">
          <div>
            <div className="text-xs text-neutral-500">
              {lang === 'uz'
                ? 'Turist hamyoni · Jami mavjud balans'
                : lang === 'ru'
                  ? 'Кошелёк туриста · Доступный баланс'
                  : 'Tourist Wallet · Available Balance'}
            </div>
            <div className="font-mono-tabular text-3xl font-bold text-neutral-900 mt-1">
              {formatMoney(totalPoints, lang)}
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              {lang === 'uz'
                ? '$ USD çegirma vauçeri · Naqdlanmaydi · Amal qiliş muddati 12 oy'
                : lang === 'ru'
                  ? 'Скидочный ваучер в $ USD · Не обналичивается · Срок 12 месяцев'
                  : '$ USD discount voucher · Non-cashable · 12-month validity'}
            </p>
          </div>

          <div className="space-y-2 border-t border-neutral-200/50 pt-4">
            <div className="text-xs font-semibold text-neutral-700">
              {lang === 'uz'
                ? 'Manbalar böyiça keşbek'
                : lang === 'ru'
                  ? 'Кешбэк по источникам'
                  : 'Cashback by Source'}
            </div>

            <div className="flex items-center justify-between text-sm py-1.5 border-b border-neutral-200/40">
              <div>
                <div className="font-medium text-neutral-900">
                  {lang === 'uz'
                    ? 'Visit AI fikr bonusi'
                    : lang === 'ru'
                      ? 'Бонус за отзывы Visit AI'
                      : 'Visit AI Feedback Bonus'}
                </div>
                <div className="text-xs text-[#0F766E]">
                  {lang === 'uz'
                    ? 'Barça hamkorlarda işlaydi'
                    : lang === 'ru'
                      ? 'Действует у всех партнёров'
                      : 'Valid at all partners'}
                </div>
              </div>
              <span className="font-mono-tabular font-semibold text-neutral-900">
                {formatMoney(wallet.feedbackBonus, lang)}
              </span>
            </div>

            {Object.entries(wallet.balancesBySource).map(([bizId, pts]) => {
              const biz = PARTNER_BUSINESSES.find((b) => b.id === bizId);
              if (pts <= 0) return null;
              return (
                <div
                  key={bizId}
                  className="flex items-center justify-between gap-3 text-sm py-2 border-b border-neutral-200/40 last:border-b-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {biz?.image && (
                      <img
                        src={biz.image}
                        alt={biz.name}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-lg object-cover shrink-0 border border-white/70"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="font-medium text-neutral-900 truncate">{biz?.name || bizId}</div>
                      <div className="text-xs text-neutral-500">
                        {lang === 'uz'
                          ? 'Bu biznesning özida işlamaydi'
                          : lang === 'ru'
                            ? 'Не работает в этом же заведении'
                            : 'Cannot redeem at this same business'}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-tabular font-semibold text-neutral-900 shrink-0">
                    {formatMoney(pts, lang)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-[#0F766E]" />
              <h2 className="text-base font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Namuna xarid va QR-çek skaneri'
                  : lang === 'ru'
                    ? 'Симуляция покупки и скан QR-чека'
                    : 'Sample Purchase & Fiscal QR Scanner'}
              </h2>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={selectedBiz.image}
                alt={selectedBiz.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-lg object-cover shrink-0 border border-white/70"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-neutral-600">
                {lang === 'uz' ? 'Hamkor biznes' : lang === 'ru' ? 'Бизнес-партнёр' : 'Partner Business'}
              </label>
              <select
                value={selectedBizId}
                onChange={(e) => {
                  setSelectedBizId(e.target.value);
                  setRedeemError(null);
                }}
                className="w-full h-11 px-3 text-sm glass-input rounded-lg text-neutral-900"
              >
                {PARTNER_BUSINESSES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-neutral-600">
                {lang === 'uz'
                  ? `Xarid summasi (${CURRENCY_LABEL[lang]})`
                  : lang === 'ru'
                    ? `Сумма чека (${CURRENCY_LABEL[lang]})`
                    : `Receipt amount (${CURRENCY_LABEL[lang]})`}
              </label>
              <input
                type="number"
                min={1}
                step={1}
                value={Math.max(1, Math.round(purchaseAmount / USD_RATE))}
                onChange={(e) =>
                  setPurchaseAmount(Math.max(1, Number(e.target.value) || 4) * USD_RATE)
                }
                className="w-full h-11 px-3 text-sm glass-input rounded-lg text-neutral-900 tabular-nums"
              />
            </div>
          </div>

          <div className="glass-subtle rounded-xl p-3.5 text-xs text-neutral-700 flex flex-wrap items-center justify-between gap-2 tabular-nums">
            <span>
              {lang === 'uz'
                ? `Çekdan +5%: ${formatMoney(Math.round(purchaseAmount * 0.05), lang)}`
                : lang === 'ru'
                  ? `+5% с чека: ${formatMoney(Math.round(purchaseAmount * 0.05), lang)}`
                  : `+5% earn: ${formatMoney(Math.round(purchaseAmount * 0.05), lang)}`}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {lang === 'uz'
                ? `30% çegirma limiti: ${formatMoney(maxDiscount30, lang)}`
                : lang === 'ru'
                  ? `Лимит скидки 30%: ${formatMoney(maxDiscount30, lang)}`
                  : `30% max discount: ${formatMoney(maxDiscount30, lang)}`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#0F766E]">
              {lang === 'uz'
                ? `Bu joyda işlatiş mumkin: ${formatMoney(eligiblePointsAtSelected, lang)}`
                : lang === 'ru'
                  ? `Доступно здесь: ${formatMoney(eligiblePointsAtSelected, lang)}`
                  : `Eligible here: ${formatMoney(eligiblePointsAtSelected, lang)}`}
            </span>
          </div>

          {redeemError && (
            <div className="bg-red-50/90 backdrop-blur-md border border-red-200 rounded-xl p-3.5 text-xs text-red-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
              <span>{redeemError}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleScan}
              className="h-11 px-5 btn-liquid-primary text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer"
            >
              {lang === 'uz'
                ? 'Çekni skanerlaş (+5%)'
                : lang === 'ru'
                  ? 'Сканировать чек (+5%)'
                  : 'Scan Receipt (+5%)'}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleRedeem}
              className="h-11 px-5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <ArrowRightLeft className="w-4 h-4" />
              <span>
                {lang === 'uz'
                  ? 'Keşbek bilan tölaş'
                  : lang === 'ru'
                    ? 'Списать кешбэк'
                    : 'Pay with Cashback'}
              </span>
            </motion.button>
          </div>
          <p className="text-xs text-neutral-500">
            {lang === 'uz'
              ? 'İşlab çiqarişda: Soliq qömitasi tizimi orqali fiskal çek haqiqiyligi tekşiriladi.'
              : lang === 'ru'
                ? 'В продакшене: фискальный чек проверяется через систему налогового комитета.'
                : 'In production: fiscal receipts are verified via the state tax authority API.'}
          </p>
        </div>
      </div>

      {/* Pool Settlement Table & History Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-neutral-900">
              {lang === 'uz'
                ? 'Hamkorlar hovuzi hisob-kitobi'
                : lang === 'ru'
                  ? 'Взаиморасчёты пула партнёров'
                  : 'Partner Pool Settlement'}
            </h2>
            <span className="text-xs text-neutral-500">{UI_TEXT.common.sampleDataNotice[lang]}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-neutral-200/70 text-xs text-neutral-500">
                  <th className="py-2.5 pr-4 font-medium">
                    {lang === 'uz' ? 'Biznes' : lang === 'ru' ? 'Партнёр' : 'Business'}
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    {lang === 'uz' ? 'Berilgan' : lang === 'ru' ? 'Начислено' : 'Given'}
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    {lang === 'uz' ? 'Qabul qilingan' : lang === 'ru' ? 'Принято' : 'Redeemed'}
                  </th>
                  <th className="py-2.5 pl-3 font-medium text-right">
                    {lang === 'uz' ? 'Hovuz balansi' : lang === 'ru' ? 'Баланс пула' : 'Net Pool'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/40">
                {PARTNER_BUSINESSES.map((biz) => {
                  const entry = pool[biz.id] || { given: 0, redeemed: 0 };
                  const net = entry.redeemed - entry.given;
                  return (
                    <tr key={biz.id} className="hover:bg-white/50">
                      <td className="py-2.5 pr-4 font-medium text-neutral-900">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={biz.image}
                            alt={biz.name}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 rounded-md object-cover shrink-0 border border-white/70"
                          />
                          <span>{biz.name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-tabular text-neutral-600">
                        {formatMoney(entry.given, lang)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-tabular text-neutral-600">
                        {formatMoney(entry.redeemed, lang)}
                      </td>
                      <td
                        className={`py-2.5 pl-3 text-right font-mono-tabular font-semibold ${
                          net >= 0 ? 'text-[#0F766E]' : 'text-amber-700'
                        }`}
                      >
                        {net > 0 ? `+${formatMoney(net, lang)}` : formatMoney(net, lang)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-neutral-900">
            {lang === 'uz' ? 'Harakatlar tarixi' : lang === 'ru' ? 'История операций' : 'Activity Log'}
          </h2>
          {wallet.history.length === 0 ? (
            <p className="text-sm text-neutral-500">
              {lang === 'uz' ? 'Hali operatsiya yöq.' : lang === 'ru' ? 'Операций пока нет.' : 'No activity yet.'}
            </p>
          ) : (
            <div className="divide-y divide-neutral-200/40 max-h-80 overflow-y-auto">
              {wallet.history.map((item) => (
                <div key={item.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-neutral-900">{item.bizName}</div>
                    <div className="text-neutral-500">{item.note}</div>
                  </div>
                  <div
                    className={`font-mono-tabular font-semibold whitespace-nowrap ${
                      item.pointsDelta >= 0 ? 'text-[#0F766E]' : 'text-neutral-900'
                    }`}
                  >
                    {item.pointsDelta > 0
                      ? `+${formatMoney(item.pointsDelta, lang)}`
                      : formatMoney(item.pointsDelta, lang)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
