import React, { useState } from 'react';
import {
  BadgePercent,
  Download,
  ExternalLink,
  Languages,
  Lock,
  Mic,
  MicOff,
  Radio,
  Send,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CashbackPartnerRequest, ChatMessage, Lang } from '../types';
import { PARTNER_BUSINESSES } from '../data/catalog';
import { VoiceState } from '../utils/voice';

interface AgentSectionProps {
  lang: Lang;
  agentLang: Lang;
  messages: ChatMessage[];
  isChatLoading: boolean;
  isSubmittingFeedback: boolean;
  approvedCashbackRules: CashbackPartnerRequest[];
  voiceAutoSpeak: boolean;
  isSpeakingVoice: boolean;
  isChatRecording: boolean;
  isChatTranscribing: boolean;
  isVoiceMode: boolean;
  voiceState: VoiceState;
  micLevel: number;
  micPermissionBlocked?: boolean;
  onChangeAgentLang: (next: Lang) => void;
  onSendMessage: (text: string, fromVoice?: boolean) => void;
  onSubmitFeedback: (bizId: string, stars: number, text: string) => void;
  onOpenDownloadModal: () => void;
  onToggleVoiceAutoSpeak: () => void;
  onToggleVoiceRecording: () => void;
  onToggleVoiceMode: () => void;
  onSpeakMessage: (text: string, speakLang: Lang) => void;
  onStopSpeaking: () => void;
  onNotifyToast?: (text: string, tone?: 'success' | 'warning' | 'error' | 'info') => void;
}

export const AgentSection: React.FC<AgentSectionProps> = ({
  lang,
  agentLang,
  messages,
  isChatLoading,
  isSubmittingFeedback,
  approvedCashbackRules,
  voiceAutoSpeak,
  isSpeakingVoice,
  isChatRecording,
  isChatTranscribing,
  isVoiceMode,
  voiceState,
  micLevel,
  micPermissionBlocked = false,
  onChangeAgentLang,
  onSendMessage,
  onSubmitFeedback,
  onOpenDownloadModal,
  onToggleVoiceAutoSpeak,
  onToggleVoiceRecording,
  onToggleVoiceMode,
  onSpeakMessage,
  onStopSpeaking,
}) => {
  const [chatInput, setChatInput] = useState('');
  const [shownTranslations, setShownTranslations] = useState<Record<string, boolean>>({});

  const [fbBizId, setFbBizId] = useState(PARTNER_BUSINESSES[0].id);
  const [fbStars, setFbStars] = useState(5);
  const [fbText, setFbText] = useState('');
  const [isListening, setIsListening] = useState(false);

  const toggleTranslation = (msgId: string) => {
    setShownTranslations((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;
    onSendMessage(chatInput.trim());
    setChatInput('');
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbText.trim() || isSubmittingFeedback) return;
    onSubmitFeedback(fbBizId, fbStars, fbText.trim());
    setFbText('');
  };

  const handleVoiceDictation = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) return;

    const rec = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    rec.lang = agentLang === 'ru' ? 'ru-RU' : agentLang === 'en' ? 'en-US' : 'uz-UZ';
    rec.interimResults = false;
    setIsListening(true);
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setFbText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.start();
  };

  const supportsSpeech =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    );

  return (
    <section className="space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold text-neutral-900 tracking-tight">
            Visit AI
          </h1>
          <p className="text-sm text-neutral-600">
            {lang === 'uz'
              ? 'Şaxsiy yöl körsatuvçi, gid, tarjimon, rejalashtiruvçi va vaziyat tahlilçisi.'
              : lang === 'ru'
                ? 'Персональный навигатор, гид, переводчик, планировщик и аналитик ситуаций.'
                : 'Personal navigator, tour guide, translator, trip planner, and situational analyst.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Sliding Agent Language Switcher */}
          <div className="flex items-center gap-1 p-1 glass-well rounded-xl">
            <span className="px-2 text-xs text-neutral-500">
              {lang === 'uz' ? 'Agent tili:' : lang === 'ru' ? 'Язык агента:' : 'Agent:'}
            </span>
            {(['uz', 'en', 'ru'] as Lang[]).map((code) => {
              const active = agentLang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeAgentLang(code)}
                  className={`relative h-8 px-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer uppercase ${
                    active ? 'text-neutral-900' : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="agent-lang-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 bg-white/95 rounded-lg shadow-xs border border-white"
                    />
                  )}
                  <span className="relative z-10">{code}</span>
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onOpenDownloadModal}
            className="h-10 px-4 text-xs font-semibold text-neutral-800 glass-card hover:bg-white/90 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{lang === 'uz' ? 'Yuklab oliş' : lang === 'ru' ? 'Скачать' : 'Download'}</span>
          </motion.button>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="glass-subtle rounded-xl px-4 py-3 text-xs text-neutral-600 flex items-center gap-2">
        <Lock className="w-4 h-4 text-[#0F766E] shrink-0" />
        <span>
          {lang === 'uz'
            ? 'Maxfiylik: Visit AI suhbatlarni yaşirin yozib olmaydi; faqat siz özingiz yuborgan matn qayta işlanadi va biznesga anonim körinadi.'
            : lang === 'ru'
              ? 'Конфиденциальность: Visit AI не ведёт скрытую запись; обрабатывается только отправленный вами текст, а отзывы для бизнеса полностью анонимны.'
              : 'Privacy: Visit AI never records passively; only text you submit is processed, and business reviews remain strictly anonymous.'}
        </span>
      </div>

      {/* Active Cashback Partnerships & Quick Prompts */}
      <div className="glass-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5 font-semibold text-[#0F766E]">
            <BadgePercent className="w-4 h-4" />
            <span>
              {lang === 'uz'
                ? `Faol keşbek hamkorliklari (${approvedCashbackRules.length} ta):`
                : lang === 'ru'
                  ? `Активный кешбэк партнёров (${approvedCashbackRules.length}):`
                  : `Active Partner Cashback Rules (${approvedCashbackRules.length}):`}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {approvedCashbackRules.map((rule) => {
              const fromName =
                PARTNER_BUSINESSES.find((b) => b.id === rule.fromBizId)?.name || rule.fromBizId;
              const toName =
                PARTNER_BUSINESSES.find((b) => b.id === rule.toBizId)?.name || rule.toBizId;
              return (
                <span
                  key={rule.id}
                  className="text-[11px] bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-md px-2 py-0.5 font-medium"
                >
                  {fromName} → {toName} (+{rule.percent}%)
                </span>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            {
              uz: 'Xöja Amin yonida kastyum va estaliklar haqida tavsiya ber',
              en: 'Recommend suit tailoring and souvenirs near Khoja Amin',
              ru: 'Посоветуй пошив костюма и сувениры рядом с Ходжа Амин',
            },
            {
              uz: 'Keşbek naqdlanmaydi — şahar böylab qanday işlatsam böladi?',
              en: 'Cashback is non-cashable — how do I spend it city-wide?',
              ru: 'Кешбэк не обналичивается — как потратить его по городу?',
            },
            {
              uz: 'Valyuta almaşinuvi, reys/ob-havo va yöllar holati qanday?',
              en: 'Where to exchange currency and what is the flight, weather & road status?',
              ru: 'Где обменять валюту и каков статус рейсов, погоды и дорог?',
            },
            {
              uz: 'Bayram oldi aksiyalari va firma bileti çegirmasi haqida tahlil qil',
              en: 'Analyze holiday promos and my company-paid ticket savings',
              ru: 'Расскажи про предпраздничные акции и экономию по билетам',
            },
          ].map((q, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isChatLoading}
              onClick={() => onSendMessage(q[agentLang])}
              className="text-xs px-3 py-1.5 rounded-lg glass-subtle hover:bg-white/90 text-neutral-800 font-medium cursor-pointer disabled:opacity-50"
            >
              {q[lang]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Chat Column */}
        <div className="lg:col-span-7 glass-card rounded-2xl flex flex-col h-[540px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-neutral-200/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/src/assets/images/slide_mulla_qirgiz_1796400858908.jpg"
                alt="Visit AI Namangan"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-white/80 shrink-0"
              />
              <span className="text-sm font-semibold text-neutral-900">
                {lang === 'uz' ? 'Turist çati' : lang === 'ru' ? 'Чат с агентом' : 'Traveler Chat'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleVoiceMode}
                className={`h-8 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  isVoiceMode
                    ? 'bg-[#0F766E] text-white shadow-xs'
                    : 'glass-subtle text-[#0F766E] border border-[#0F766E]/25 hover:bg-white/90'
                }`}
              >
                <Radio className={`w-3.5 h-3.5 ${isVoiceMode ? 'animate-pulse' : ''}`} />
                <span>
                  {isVoiceMode
                    ? lang === 'uz'
                      ? 'Jonli suhbat: Yoqiq'
                      : lang === 'ru'
                        ? 'Голос. диалог: Вкл'
                        : 'Live Voice: On'
                    : lang === 'uz'
                      ? 'Jonli suhbat'
                      : lang === 'ru'
                        ? 'Голос. диалог'
                        : 'Live Voice'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isSpeakingVoice) {
                    onStopSpeaking();
                  } else {
                    onToggleVoiceAutoSpeak();
                  }
                }}
                className={`h-8 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  voiceAutoSpeak
                    ? 'bg-emerald-50 text-[#0F766E] border border-emerald-200'
                    : 'glass-subtle text-neutral-600'
                }`}
              >
                {voiceAutoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">
                  {voiceAutoSpeak
                    ? lang === 'uz'
                      ? 'Ovozli javob: Yoqiq'
                      : lang === 'ru'
                        ? 'Озвучка: Вкл'
                        : 'Voice Reply: On'
                    : lang === 'uz'
                      ? 'Ovozli javob'
                      : lang === 'ru'
                        ? 'Озвучка'
                        : 'Voice Reply'}
                </span>
              </button>
            </div>
          </div>

          {voiceState !== 'idle' && (
            <div className="px-5 py-2 border-b border-neutral-200/50 bg-emerald-50/70 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    voiceState === 'hearing'
                      ? 'bg-red-500 animate-ping'
                      : voiceState === 'speaking'
                        ? 'bg-teal-600 animate-pulse'
                        : voiceState === 'thinking'
                          ? 'bg-amber-500 animate-pulse'
                          : 'bg-emerald-600 animate-pulse'
                  }`}
                />
                <span className="font-semibold text-neutral-800 truncate">
                  {voiceState === 'listening'
                    ? lang === 'uz'
                      ? 'Tinglamoqda... Gapiravering'
                      : lang === 'ru'
                        ? 'Слушаю... Можете говорить'
                        : 'Listening... Speak now'
                    : voiceState === 'hearing'
                      ? lang === 'uz'
                        ? 'Sizni eşitmoqdaman...'
                        : lang === 'ru'
                          ? 'Слышу вас...'
                          : 'Hearing you...'
                      : voiceState === 'thinking'
                        ? lang === 'uz'
                          ? 'Tahlil qilinmoqda...'
                          : lang === 'ru'
                            ? 'Обрабатываю...'
                            : 'Processing...'
                        : isVoiceMode
                          ? lang === 'uz'
                            ? 'AI gapirmoqda — siz gapirsangiz darhol töxtaydi'
                            : lang === 'ru'
                              ? 'ИИ говорит — перебейте голосом в любой момент'
                              : 'AI speaking — speak anytime to interrupt'
                          : lang === 'uz'
                            ? 'AI gapirmoqda...'
                            : lang === 'ru'
                              ? 'ИИ говорит...'
                              : 'AI speaking...'}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isVoiceMode && (
                  <div className="w-14 h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0F766E] transition-all duration-75"
                      style={{ width: `${Math.max(8, micLevel)}%` }}
                    />
                  </div>
                )}
                {isSpeakingVoice && (
                  <button
                    type="button"
                    onClick={onStopSpeaking}
                    className="px-2 py-0.5 rounded bg-white border border-neutral-200 text-[11px] font-semibold text-neutral-800 hover:bg-neutral-50 cursor-pointer"
                  >
                    {lang === 'uz' ? 'Töxtatiş' : lang === 'ru' ? 'Стоп' : 'Stop'}
                  </button>
                )}
              </div>
            </div>
          )}

          {micPermissionBlocked && (
            <div className="px-5 py-2.5 border-b border-amber-200 bg-amber-50/90 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
              <span>
                {lang === 'uz'
                  ? 'Mikrofon ruxsati ushbu oynada bloklangan. Ruxsat beriş uçun alohida oynada oçing:'
                  : lang === 'ru'
                    ? 'Доступ к микрофону заблокирован во фрейме. Откройте в отдельной вкладке, чтобы разрешить:'
                    : 'Microphone permission is blocked in this frame. Open in a new tab to grant permission:'}
              </span>
              <a
                href={typeof window !== 'undefined' ? window.location.href : '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#0F766E] underline hover:opacity-80"
              >
                <span>
                  {lang === 'uz'
                    ? 'Ruxsat beriş uçun oçiş'
                    : lang === 'ru'
                      ? 'Открыть и разрешить'
                      : 'Open to allow mic'}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                const showUz = shownTranslations[msg.id];
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        msg.error
                          ? 'bg-red-50/90 border border-red-200 text-red-900'
                          : isUser
                            ? 'btn-liquid-primary'
                            : msg.isProactive
                              ? 'bg-amber-50/90 border border-amber-200 text-neutral-900'
                              : 'glass-subtle text-neutral-900'
                      }`}
                    >
                      <div>{msg.text}</div>
                      {msg.appliedPlanSummary && (
                        <div className="mt-2 pt-2 border-t border-neutral-200/60 text-xs font-semibold text-[#0F766E]">
                          ✓ {msg.appliedPlanSummary}
                        </div>
                      )}
                      {isUser && msg.textUz && msg.textUz !== msg.text && (
                        <div className="mt-2 pt-2 border-t border-white/20 text-xs text-white/85">
                          UZ: {msg.textUz}
                        </div>
                      )}
                    </div>

                    {!isUser && (msg.textUz || !msg.error) && (
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-3">
                          {msg.textUz && (
                            <button
                              type="button"
                              onClick={() => toggleTranslation(msg.id)}
                              className="text-xs text-[#0F766E] hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Languages className="w-3.5 h-3.5" />
                              <span>
                                {showUz
                                  ? lang === 'uz'
                                    ? 'Tarjimani yaşiriş'
                                    : lang === 'ru'
                                      ? 'Скрыть перевод'
                                      : 'Hide translation'
                                  : lang === 'uz'
                                    ? 'Özbekçaga tarjima'
                                    : lang === 'ru'
                                      ? 'Перевод на узбекский'
                                      : 'Translate to Uzbek'}
                              </span>
                            </button>
                          )}
                          {!msg.error && (
                            <button
                              type="button"
                              onClick={() => onSpeakMessage(msg.text, agentLang)}
                              className="text-xs text-[#0F766E] hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>
                                {lang === 'uz' ? 'Tinglaş' : lang === 'ru' ? 'Озвучить' : 'Listen'}
                              </span>
                            </button>
                          )}
                        </div>
                        <AnimatePresence>
                          {showUz && msg.textUz && (
                            <motion.div
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.16 }}
                              className="text-xs text-neutral-700 glass-subtle rounded-lg px-3 py-2 max-w-md"
                            >
                              {msg.textUz}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {isChatLoading && (
              <div className="text-xs text-neutral-500">
                {lang === 'uz'
                  ? 'Visit AI javob yozmoqda...'
                  : lang === 'ru'
                    ? 'Visit AI печатает...'
                    : 'Visit AI is typing...'}
              </div>
            )}
          </div>

          <form
            onSubmit={handleChatSubmit}
            className="p-4 border-t border-neutral-200/50 flex items-center gap-2 bg-white/40"
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onToggleVoiceRecording}
              disabled={isChatTranscribing || isChatLoading}
              className={`h-11 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                isChatRecording || voiceState === 'hearing'
                  ? 'bg-red-600 text-white animate-pulse'
                  : isVoiceMode
                    ? 'bg-emerald-600 text-white'
                    : 'glass-subtle hover:bg-white/90 text-[#0F766E] border border-[#0F766E]/25'
              }`}
              title={lang === 'uz' ? 'Ovoz bilan gaplaşiş' : lang === 'ru' ? 'Голосовой ввод' : 'Speak'}
            >
              {isChatRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span className="hidden sm:inline">
                {isChatRecording
                  ? lang === 'uz'
                    ? 'Töxtatiş'
                    : lang === 'ru'
                      ? 'Стоп'
                      : 'Stop'
                  : isChatTranscribing
                    ? lang === 'uz'
                      ? 'Eşitilmoqda...'
                      : lang === 'ru'
                        ? 'Распознавание...'
                        : 'Transcribing...'
                    : voiceState === 'listening'
                      ? lang === 'uz'
                        ? 'Tinglamoqda...'
                        : lang === 'ru'
                          ? 'Слушаю...'
                          : 'Listening...'
                      : lang === 'uz'
                        ? 'Ovoz bilan'
                        : lang === 'ru'
                          ? 'Голосом'
                          : 'Speak'}
              </span>
            </motion.button>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                agentLang === 'ru'
                  ? 'Задайте вопрос или измените план...'
                  : agentLang === 'en'
                    ? 'Ask or edit your plan by text or voice...'
                    : 'Savol bering yoki rejani suhbatda tahrirlang...'
              }
              className="flex-1 h-11 px-3.5 text-sm glass-input rounded-lg text-neutral-900"
            />
            <motion.button
              type="submit"
              whileTap={{ scale: 0.96 }}
              disabled={isChatLoading || !chatInput.trim()}
              className="h-11 px-4 btn-liquid-primary disabled:opacity-50 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{lang === 'uz' ? 'Yuboriş' : lang === 'ru' ? 'Отправить' : 'Send'}</span>
            </motion.button>
          </form>
        </div>

        {/* Feedback Form Column */}
        <form
          onSubmit={handleFeedbackSubmit}
          className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-start gap-3">
            <img
              src={
                PARTNER_BUSINESSES.find((b) => b.id === fbBizId)?.image ||
                '/src/assets/images/slide_namangan_plov_1796400855008.jpg'
              }
              alt={PARTNER_BUSINESSES.find((b) => b.id === fbBizId)?.name || 'Namangan partner'}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/70"
            />
            <div>
              <h2 className="text-base font-semibold text-neutral-900">
                {lang === 'uz'
                  ? 'Fikr-mulohaza (+$0.40 USD)'
                  : lang === 'ru'
                    ? 'Оставить отзыв (+$0.40 USD)'
                    : 'Leave Feedback (+$0.40 USD)'}
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                {lang === 'uz'
                  ? 'Ism va telefon raqamlari avtomatik olib taşlanadi; matn özbek tilida biznes paneliga yuboriladi.'
                  : lang === 'ru'
                    ? 'Имена и телефоны автоматически удаляются; отзыв переводится на узбекский для бизнеса.'
                    : 'Names and phone numbers are automatically stripped; business receives an anonymized Uzbek summary.'}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-neutral-600">
              {lang === 'uz' ? 'Joyni tanlang' : lang === 'ru' ? 'Выберите место' : 'Select Place'}
            </label>
            <select
              value={fbBizId}
              onChange={(e) => setFbBizId(e.target.value)}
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
              {lang === 'uz' ? 'Baho (1–5 yulduz)' : lang === 'ru' ? 'Оценка (1–5)' : 'Rating (1–5)'}
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <motion.button
                  key={star}
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setFbStars(star)}
                  className="w-10 h-10 rounded-lg glass-subtle flex items-center justify-center hover:bg-white/90 cursor-pointer"
                  aria-label={`${star} stars`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= fbStars ? 'fill-amber-500 text-amber-500' : 'text-neutral-300'
                    }`}
                  />
                </motion.button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-neutral-600">
                {lang === 'uz' ? 'Taassurotingiz' : lang === 'ru' ? 'Ваш отзыв' : 'Your review'}
              </label>
              {supportsSpeech && (
                <button
                  type="button"
                  onClick={handleVoiceDictation}
                  className="text-xs font-medium text-[#0F766E] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>
                    {isListening
                      ? lang === 'uz'
                        ? 'Tinglanmoqda...'
                        : lang === 'ru'
                          ? 'Слушаю...'
                          : 'Listening...'
                      : lang === 'uz'
                        ? 'Ovoz bilan diktovka'
                        : lang === 'ru'
                          ? 'Голосовой ввод'
                          : 'Voice input'}
                  </span>
                </button>
              )}
            </div>
            <textarea
              rows={4}
              value={fbText}
              onChange={(e) => setFbText(e.target.value)}
              placeholder={
                lang === 'uz'
                  ? 'Xizmat tezligi, tozalik, taom yoki narx haqida yozing...'
                  : lang === 'ru'
                    ? 'Напишите о сервисе, чистоте, еде или ценах...'
                    : 'Share notes on service speed, cleanliness, food, or pricing...'
              }
              className="w-full p-3 text-sm glass-input rounded-lg text-neutral-900"
            />
          </div>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.96 }}
            disabled={isSubmittingFeedback || !fbText.trim()}
            className="w-full h-11 px-4 btn-liquid-primary disabled:opacity-50 text-xs font-semibold rounded-lg cursor-pointer"
          >
            {isSubmittingFeedback
              ? lang === 'uz'
                ? 'Tahlil qilinmoqda...'
                : lang === 'ru'
                  ? 'Обработка...'
                  : 'Analyzing...'
              : lang === 'uz'
                ? 'Fikr yuboriş (+$0.40 USD)'
                : lang === 'ru'
                  ? 'Отправить отзыв (+$0.40 USD)'
                  : 'Submit Feedback (+$0.40 USD)'}
          </motion.button>
        </form>
      </div>
    </section>
  );
};
