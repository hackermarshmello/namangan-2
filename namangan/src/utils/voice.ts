import { useCallback, useEffect, useRef, useState } from 'react';
import { Lang } from '../types';

export type VoiceState = 'idle' | 'listening' | 'hearing' | 'thinking' | 'speaking';

export interface LiveTranscriptEvent {
  sender: 'user' | 'agent';
  text: string;
  isFinal: boolean;
}

interface UseVoiceAssistantOptions {
  agentLang: Lang;
  contextSummary?: string;
  onTranscript: (text: string) => void;
  onLiveTranscript?: (event: LiveTranscriptEvent) => void;
  onError?: (msg: string) => void;
  isExternalBusy?: boolean;
}

function normalizeBrowserSpeechText(raw: string, lang: Lang): string {
  let out = raw
    .replace(/[*_`~#✓•]/g, ' ')
    .replace(/→/g, ', ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  out = out.replace(/\$(\d+(?:[.,]\d+)?)\s*(?:USD)?/gi, (_m, amount: string) => {
    if (lang === 'ru') return `${amount} долларов`;
    if (lang === 'en') return `${amount} dollars`;
    return `${amount} dollar`;
  });

  if (lang === 'uz' || /[öÖğĞşŞçÇʼ]/.test(out)) {
    out = out
      .replace(/Ö/g, 'Oʻ')
      .replace(/ö/g, 'oʻ')
      .replace(/Ğ/g, 'Gʻ')
      .replace(/ğ/g, 'gʻ')
      .replace(/Ş/g, 'Sh')
      .replace(/ş/g, 'sh')
      .replace(/Ç/g, 'Ch')
      .replace(/ç/g, 'ch')
      .replace(/ʼ/g, 'ʻ');
  }

  return out;
}

function pickBestFemaleVoice(
  voices: SpeechSynthesisVoice[],
  lang: Lang
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  const targetPrefixes =
    lang === 'ru'
      ? ['ru']
      : lang === 'en'
        ? ['en-us', 'en-gb', 'en']
        : ['uz', 'tr', 'ru', 'en-us'];

  const femaleHints = [
    'female',
    'woman',
    'natural',
    'neural',
    'google',
    'zephyr',
    'aria',
    'jenny',
    'samantha',
    'victoria',
    'karen',
    'moira',
    'tessa',
    'zira',
    'irina',
    'svetlana',
    'milena',
    'katya',
    'yelena',
    'emel',
    'yelda',
    'filiz',
    'madina',
  ];

  const maleHints = [
    'male',
    'david',
    'mark',
    'daniel',
    'alex',
    'pavel',
    'dmitry',
    'yuri',
    'george',
    'ryan',
    'guy',
  ];

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const name = v.name.toLowerCase();
    const vLang = v.lang.toLowerCase();
    let score = 0;

    for (let i = 0; i < targetPrefixes.length; i++) {
      if (vLang.startsWith(targetPrefixes[i])) {
        score += (targetPrefixes.length - i) * 30;
        break;
      }
    }

    if (femaleHints.some((h) => name.includes(h))) score += 25;
    if (maleHints.some((h) => name.includes(h) && !name.includes('female'))) score -= 35;
    if (name.includes('natural') || name.includes('online') || name.includes('google')) {
      score += 12;
    }
    if (!v.localService) score += 4;
    return score;
  };

  const sorted = [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return sorted[0] || null;
}

function downsampleTo16k(input: Float32Array, inputRate: number): Float32Array {
  if (inputRate === 16000) return input;
  const ratio = inputRate / 16000;
  const outLength = Math.max(1, Math.round(input.length / ratio));
  const result = new Float32Array(outLength);
  for (let i = 0; i < outLength; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const s0 = input[idx] ?? 0;
    const s1 = input[Math.min(idx + 1, input.length - 1)] ?? s0;
    result[i] = s0 + (s1 - s0) * frac;
  }
  return result;
}

function float32ToPcm16Base64(samples: Float32Array): string {
  const bytes = new Uint8Array(samples.length * 2);
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const out = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = res.indexOf(',');
      resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
    };
    reader.onerror = () => reject(new Error('Audio read failed'));
    reader.readAsDataURL(blob);
  });
}

function classifyMicError(err: unknown, lang: Lang): { blocked: boolean; message: string } {
  const name = err instanceof Error ? err.name : '';
  const rawMsg = err instanceof Error ? err.message : '';
  const isPerm =
    name === 'NotAllowedError' ||
    name === 'PermissionDeniedError' ||
    name === 'SecurityError' ||
    /permission|denied|policy|not allowed|iframe/i.test(rawMsg);

  if (isPerm) {
    return {
      blocked: true,
      message:
        lang === 'uz'
          ? 'Mikrofon ruxsati bloklangan. Ruxsat berish uchun ilovani yangi oynada oching.'
          : lang === 'ru'
            ? 'Доступ к микрофону заблокирован. Откройте приложение в новой вкладке для выдачи разрешения.'
            : 'Microphone permission is blocked. Open the app in a new tab to grant microphone access.',
    };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      blocked: false,
      message:
        lang === 'uz'
          ? 'Mikrofon qurilmasi topilmadi.'
          : lang === 'ru'
            ? 'Микрофон не найден.'
            : 'No microphone device found.',
    };
  }
  return {
    blocked: true,
    message:
      lang === 'uz'
        ? 'Mikrofonni ishga tushirib boʻlmadi. Yangi oynada ochib ruxsat bering.'
        : lang === 'ru'
          ? 'Не удалось включить микрофон. Откройте приложение в новой вкладке и разрешите доступ.'
          : 'Could not start microphone. Open in a new tab to grant permission.',
  };
}

export function useVoiceAssistant({
  agentLang,
  contextSummary = '',
  onTranscript,
  onLiveTranscript,
  onError,
  isExternalBusy = false,
}: UseVoiceAssistantOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isHearingSpeech, setIsHearingSpeech] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micPermissionBlocked, setMicPermissionBlocked] = useState(false);

  const agentLangRef = useRef(agentLang);
  agentLangRef.current = agentLang;

  const contextSummaryRef = useRef(contextSummary);
  contextSummaryRef.current = contextSummary;

  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  const onLiveTranscriptRef = useRef(onLiveTranscript);
  onLiveTranscriptRef.current = onLiveTranscript;

  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const isExternalBusyRef = useRef(isExternalBusy);
  isExternalBusyRef.current = isExternalBusy;

  const isSpeakingRef = useRef(false);
  const isVoiceModeRef = useRef(false);

  const speakStartTimeRef = useRef<number>(0);
  const speakSeqRef = useRef<number>(0);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Single-shot MediaRecorder refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const singleStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  // Gemini 4 Live WebSocket + 16kHz input / 24kHz output refs
  const liveWsRef = useRef<WebSocket | null>(null);
  const liveStreamRef = useRef<MediaStream | null>(null);
  const liveInputCtxRef = useRef<AudioContext | null>(null);
  const liveOutputCtxRef = useRef<AudioContext | null>(null);
  const liveProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const liveSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const liveZeroGainRef = useRef<GainNode | null>(null);
  const activeOutputSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const nextPlaybackTimeRef = useRef<number>(0);

  const inputTranscriptAccRef = useRef<string>('');
  const outputTranscriptAccRef = useRef<string>('');
  const noiseFloorRef = useRef<number>(0.012);
  const lastLevelUiUpdateRef = useRef<number>(0);
  const speechOnsetCountRef = useRef<number>(0);

  const stopLiveAudioPlayback = useCallback(() => {
    for (const src of activeOutputSourcesRef.current) {
      try {
        src.onended = null;
        src.stop();
      } catch {
        // ignore
      }
    }
    activeOutputSourcesRef.current = [];
    if (liveOutputCtxRef.current) {
      nextPlaybackTimeRef.current = liveOutputCtxRef.current.currentTime;
    } else {
      nextPlaybackTimeRef.current = 0;
    }
    isSpeakingRef.current = false;
    setIsSpeaking(false);
  }, []);

  const stopSpeaking = useCallback(() => {
    speakSeqRef.current += 1;
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    stopLiveAudioPlayback();
  }, [stopLiveAudioPlayback]);

  const speakWithBrowserFallback = useCallback(
    (text: string, lang: Lang, seq: number) => {
      if (seq !== speakSeqRef.current) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const cleanText = normalizeBrowserSpeechText(text, lang);
        const utter = new SpeechSynthesisUtterance(cleanText);
        const voices = window.speechSynthesis.getVoices();
        const bestVoice = pickBestFemaleVoice(voices, lang);
        if (bestVoice) {
          utter.voice = bestVoice;
          utter.lang = bestVoice.lang;
        } else {
          utter.lang = lang === 'ru' ? 'ru-RU' : lang === 'en' ? 'en-US' : 'tr-TR';
        }
        utter.pitch = 1.08;
        utter.rate = 0.98;
        utter.onend = () => {
          if (seq === speakSeqRef.current) {
            isSpeakingRef.current = false;
            setIsSpeaking(false);
          }
        };
        utter.onerror = () => {
          if (seq === speakSeqRef.current) {
            isSpeakingRef.current = false;
            setIsSpeaking(false);
          }
        };
        isSpeakingRef.current = true;
        speakStartTimeRef.current = performance.now();
        setIsSpeaking(true);
        window.speechSynthesis.speak(utter);
      } catch {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
      }
    },
    []
  );

  const speakText = useCallback(
    async (text: string, lang: Lang) => {
      const clean = text.trim();
      if (!clean) return;

      stopSpeaking();
      const seq = speakSeqRef.current;
      const controller = new AbortController();
      ttsAbortRef.current = controller;

      isSpeakingRef.current = true;
      speakStartTimeRef.current = performance.now();
      setIsSpeaking(true);

      try {
        const res = await fetch('/api/ai/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ text: clean.slice(0, 650), lang }),
        });

        if (seq !== speakSeqRef.current) return;

        if (!res.ok) {
          speakWithBrowserFallback(clean, lang, seq);
          return;
        }

        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (seq !== speakSeqRef.current) return;

        if (!data.audioBase64) {
          speakWithBrowserFallback(clean, lang, seq);
          return;
        }

        const audio = new Audio(
          `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
        );
        audioRef.current = audio;
        speakStartTimeRef.current = performance.now();

        audio.onended = () => {
          if (seq === speakSeqRef.current) {
            isSpeakingRef.current = false;
            setIsSpeaking(false);
            audioRef.current = null;
          }
        };
        audio.onerror = () => {
          if (seq === speakSeqRef.current) {
            speakWithBrowserFallback(clean, lang, seq);
          }
        };
        await audio.play();
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (seq === speakSeqRef.current) {
          speakWithBrowserFallback(clean, lang, seq);
        }
      } finally {
        if (ttsAbortRef.current === controller) {
          ttsAbortRef.current = null;
        }
      }
    },
    [speakWithBrowserFallback, stopSpeaking]
  );

  const transcribeAudioBlob = useCallback(async (blob: Blob, mimeType: string) => {
    if (blob.size < 400) return;
    setIsTranscribing(true);
    try {
      const base64 = await blobToBase64(blob);
      const resp = await fetch('/api/ai/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: base64,
          mimeType: mimeType.split(';')[0],
          agentLang: agentLangRef.current,
        }),
      });
      const data = (await resp.json()) as { text?: string; error?: string };
      if (!resp.ok) {
        throw new Error(data.error || 'Voice transcription error');
      }
      const clean = data.text?.trim() || '';
      if (clean && clean !== '""') {
        onTranscriptRef.current(clean);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Microphone transcription failed';
      onErrorRef.current?.(msg);
    } finally {
      setIsTranscribing(false);
    }
  }, []);

  const stopVoiceMode = useCallback(() => {
    isVoiceModeRef.current = false;
    setIsVoiceMode(false);
    setIsHearingSpeech(false);
    setMicLevel(0);
    inputTranscriptAccRef.current = '';
    outputTranscriptAccRef.current = '';
    speechOnsetCountRef.current = 0;

    stopLiveAudioPlayback();

    if (liveWsRef.current) {
      try {
        liveWsRef.current.close();
      } catch {
        // ignore
      }
      liveWsRef.current = null;
    }
    if (liveProcessorRef.current) {
      liveProcessorRef.current.onaudioprocess = null;
      try {
        liveProcessorRef.current.disconnect();
      } catch {
        // ignore
      }
      liveProcessorRef.current = null;
    }
    if (liveSourceRef.current) {
      try {
        liveSourceRef.current.disconnect();
      } catch {
        // ignore
      }
      liveSourceRef.current = null;
    }
    if (liveZeroGainRef.current) {
      try {
        liveZeroGainRef.current.disconnect();
      } catch {
        // ignore
      }
      liveZeroGainRef.current = null;
    }
    if (liveInputCtxRef.current) {
      void liveInputCtxRef.current.close().catch(() => {});
      liveInputCtxRef.current = null;
    }
    if (liveOutputCtxRef.current) {
      void liveOutputCtxRef.current.close().catch(() => {});
      liveOutputCtxRef.current = null;
    }
    if (liveStreamRef.current) {
      liveStreamRef.current.getTracks().forEach((t) => t.stop());
      liveStreamRef.current = null;
    }
  }, [stopLiveAudioPlayback]);

  const scheduleLivePcm24k = useCallback((base64Pcm: string) => {
    const outCtx = liveOutputCtxRef.current;
    if (!outCtx) return;
    if (outCtx.state === 'suspended') {
      void outCtx.resume();
    }

    const float32 = base64Pcm16ToFloat32(base64Pcm);
    if (float32.length === 0) return;

    const buffer = outCtx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = outCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outCtx.destination);

    const now = outCtx.currentTime;
    const startAt = Math.max(now + 0.015, nextPlaybackTimeRef.current);
    nextPlaybackTimeRef.current = startAt + buffer.duration;

    if (!isSpeakingRef.current) {
      isSpeakingRef.current = true;
      speakStartTimeRef.current = performance.now();
      setIsSpeaking(true);
    }

    activeOutputSourcesRef.current.push(source);
    source.onended = () => {
      activeOutputSourcesRef.current = activeOutputSourcesRef.current.filter(
        (s) => s !== source
      );
      if (activeOutputSourcesRef.current.length === 0 && isSpeakingRef.current) {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
      }
    };
    source.start(startAt);
  }, []);

  const startVoiceMode = useCallback(async () => {
    if (isVoiceModeRef.current) return;
    stopSpeaking();

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setMicPermissionBlocked(true);
      onErrorRef.current?.(
        agentLangRef.current === 'uz'
          ? 'Mikrofon ruxsati ushbu oynada bloklangan. Ilovani yangi oynada ochib ruxsat bering.'
          : agentLangRef.current === 'ru'
            ? 'Доступ к микрофону заблокирован в этом окне. Откройте приложение в новой вкладке.'
            : 'Microphone access is blocked in this frame. Open the app in a new tab to allow access.'
      );
      return;
    }

    // Stop single-shot recording if active
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
      setMicPermissionBlocked(false);
    } catch (err) {
      const info = classifyMicError(err, agentLangRef.current);
      if (info.blocked) setMicPermissionBlocked(true);
      onErrorRef.current?.(info.message);
      return;
    }

    liveStreamRef.current = stream;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

      const inputCtx = new AudioCtx({ sampleRate: 16000 });
      const outputCtx = new AudioCtx({ sampleRate: 24000 });
      if (inputCtx.state === 'suspended') await inputCtx.resume();
      if (outputCtx.state === 'suspended') await outputCtx.resume();

      liveInputCtxRef.current = inputCtx;
      liveOutputCtxRef.current = outputCtx;
      nextPlaybackTimeRef.current = outputCtx.currentTime;

      const wsProto = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const ws = new WebSocket(
        `${wsProto}://${window.location.host}/api/live-voice?lang=${encodeURIComponent(
          agentLangRef.current
        )}`
      );
      liveWsRef.current = ws;

      isVoiceModeRef.current = true;
      setIsVoiceMode(true);
      inputTranscriptAccRef.current = '';
      outputTranscriptAccRef.current = '';
      noiseFloorRef.current = 0.012;
      speechOnsetCountRef.current = 0;

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'setup',
            lang: agentLangRef.current,
            contextSummary: contextSummaryRef.current,
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            data?: string;
            text?: string;
            message?: string;
          };

          if (msg.type === 'audio' && msg.data) {
            scheduleLivePcm24k(msg.data);
            return;
          }

          if (msg.type === 'interrupted') {
            stopLiveAudioPlayback();
            outputTranscriptAccRef.current = '';
            return;
          }

          if (msg.type === 'input_transcript' && msg.text) {
            inputTranscriptAccRef.current = `${inputTranscriptAccRef.current} ${msg.text}`.trim();
            setIsHearingSpeech(true);
            return;
          }

          if (msg.type === 'output_transcript' && msg.text) {
            if (inputTranscriptAccRef.current.trim()) {
              onLiveTranscriptRef.current?.({
                sender: 'user',
                text: inputTranscriptAccRef.current.trim(),
                isFinal: true,
              });
              inputTranscriptAccRef.current = '';
            }
            setIsHearingSpeech(false);
            outputTranscriptAccRef.current = `${outputTranscriptAccRef.current} ${msg.text}`.trim();
            return;
          }

          if (msg.type === 'turn_complete') {
            if (inputTranscriptAccRef.current.trim()) {
              onLiveTranscriptRef.current?.({
                sender: 'user',
                text: inputTranscriptAccRef.current.trim(),
                isFinal: true,
              });
              inputTranscriptAccRef.current = '';
            }
            if (outputTranscriptAccRef.current.trim()) {
              onLiveTranscriptRef.current?.({
                sender: 'agent',
                text: outputTranscriptAccRef.current.trim(),
                isFinal: true,
              });
              outputTranscriptAccRef.current = '';
            }
            setIsHearingSpeech(false);
            return;
          }

          if (msg.type === 'error') {
            onErrorRef.current?.(msg.message || 'Gemini 4 Live error');
            stopVoiceMode();
          }
        } catch {
          // ignore malformed event
        }
      };

      ws.onerror = () => {
        if (isVoiceModeRef.current) {
          onErrorRef.current?.(
            agentLangRef.current === 'uz'
              ? 'Gemini 4 Live ulanishida xatolik yuz berdi.'
              : agentLangRef.current === 'ru'
                ? 'Ошибка подключения Gemini 4 Live.'
                : 'Gemini 4 Live connection error.'
          );
          stopVoiceMode();
        }
      };

      ws.onclose = () => {
        if (isVoiceModeRef.current) {
          stopVoiceMode();
        }
      };

      const source = inputCtx.createMediaStreamSource(stream);
      liveSourceRef.current = source;

      const processor = inputCtx.createScriptProcessor(2048, 1, 1);
      liveProcessorRef.current = processor;

      const zeroGain = inputCtx.createGain();
      zeroGain.gain.value = 0;
      liveZeroGainRef.current = zeroGain;

      processor.onaudioprocess = (ev) => {
        if (!isVoiceModeRef.current) return;
        const raw = ev.inputBuffer.getChannelData(0);
        const pcm16k = downsampleTo16k(new Float32Array(raw), inputCtx.sampleRate);

        let sumSq = 0;
        for (let i = 0; i < pcm16k.length; i++) {
          sumSq += pcm16k[i] * pcm16k[i];
        }
        const rms = Math.sqrt(sumSq / pcm16k.length);

        const now = performance.now();
        if (now - lastLevelUiUpdateRef.current > 75) {
          lastLevelUiUpdateRef.current = now;
          setMicLevel(Math.min(100, Math.round(rms * 550)));
        }

        const aiIsTalking = isSpeakingRef.current;
        const sinceSpeakStart = now - speakStartTimeRef.current;
        const speechThreshold = Math.max(0.022, noiseFloorRef.current * 2.8);
        const bargeInThreshold = Math.max(0.045, noiseFloorRef.current * 4.0);

        if (rms < speechThreshold) {
          noiseFloorRef.current = noiseFloorRef.current * 0.94 + Math.min(rms, 0.03) * 0.06;
          speechOnsetCountRef.current = 0;
          if (!aiIsTalking) {
            setIsHearingSpeech(false);
          }
        } else {
          if (!aiIsTalking) {
            setIsHearingSpeech(true);
          } else if (sinceSpeakStart > 260 && rms > bargeInThreshold) {
            speechOnsetCountRef.current += 1;
            if (speechOnsetCountRef.current >= 1) {
              // Instant client-side barge-in: stop AI playback immediately so user is heard cleanly
              stopLiveAudioPlayback();
              setIsHearingSpeech(true);
            }
          }
        }

        if (ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              type: 'audio',
              data: float32ToPcm16Base64(pcm16k),
            })
          );
        }
      };

      source.connect(processor);
      processor.connect(zeroGain);
      zeroGain.connect(inputCtx.destination);
    } catch {
      stopVoiceMode();
      onErrorRef.current?.(
        agentLangRef.current === 'uz'
          ? 'Ovoz tizimini ishga tushirib boʻlmadi.'
          : agentLangRef.current === 'ru'
            ? 'Не удалось инициализировать аудио.'
            : 'Could not initialize audio.'
      );
    }
  }, [scheduleLivePcm24k, stopLiveAudioPlayback, stopSpeaking, stopVoiceMode]);

  const toggleVoiceMode = useCallback(() => {
    if (isVoiceModeRef.current) {
      stopVoiceMode();
    } else {
      void startVoiceMode();
    }
  }, [startVoiceMode, stopVoiceMode]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsRecording(false);
  }, []);

  const startRecording = useCallback(async () => {
    stopSpeaking();

    if (
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function'
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        setMicPermissionBlocked(false);

        if (typeof MediaRecorder !== 'undefined') {
          singleStreamRef.current = stream;
          const mimeType = MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : MediaRecorder.isTypeSupported('audio/mp4')
              ? 'audio/mp4'
              : '';
          const recorder = mimeType
            ? new MediaRecorder(stream, { mimeType })
            : new MediaRecorder(stream);

          chunksRef.current = [];
          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) {
              chunksRef.current.push(ev.data);
            }
          };

          recorder.onstop = async () => {
            stream.getTracks().forEach((t) => t.stop());
            singleStreamRef.current = null;
            setIsRecording(false);

            const finalMime = recorder.mimeType || mimeType || 'audio/webm';
            const blob = new Blob(chunksRef.current, { type: finalMime });
            await transcribeAudioBlob(blob, finalMime);
          };

          mediaRecorderRef.current = recorder;
          recorder.start();
          setIsRecording(true);
          return;
        }
      } catch (err) {
        const info = classifyMicError(err, agentLangRef.current);
        if (info.blocked) setMicPermissionBlocked(true);
        onErrorRef.current?.(info.message);
        return;
      }
    }

    const SpeechRec =
      typeof window !== 'undefined'
        ? (
            window as unknown as {
              SpeechRecognition?: new () => unknown;
              webkitSpeechRecognition?: new () => unknown;
            }
          ).SpeechRecognition ||
          (window as unknown as { webkitSpeechRecognition?: new () => unknown })
            .webkitSpeechRecognition
        : undefined;

    if (SpeechRec) {
      const rec = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      rec.lang =
        agentLangRef.current === 'ru'
          ? 'ru-RU'
          : agentLangRef.current === 'en'
            ? 'en-US'
            : 'uz-UZ';
      rec.interimResults = false;
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        if (transcript.trim()) {
          onTranscriptRef.current(transcript.trim());
        }
      };
      rec.onerror = () => {
        setIsRecording(false);
        setMicPermissionBlocked(true);
        onErrorRef.current?.(
          agentLangRef.current === 'uz'
            ? 'Mikrofonga ruxsat berilmadi. Yangi oynada ochib ruxsat bering.'
            : agentLangRef.current === 'ru'
              ? 'Нет доступа к микрофону. Откройте приложение в новой вкладке.'
              : 'Microphone permission denied. Open in a new tab to allow access.'
        );
      };
      rec.onend = () => setIsRecording(false);
      recognitionRef.current = rec;
      setIsRecording(true);
      rec.start();
      return;
    }

    setMicPermissionBlocked(true);
    onErrorRef.current?.(
      agentLangRef.current === 'uz'
        ? 'Mikrofon ushbu oynada cheklangan. Ruxsat berish uchun ilovani yangi oynada oching.'
        : agentLangRef.current === 'ru'
          ? 'Микрофон ограничен в этом окне. Откройте приложение в новой вкладке.'
          : 'Microphone is restricted in this frame. Open in a new tab to allow recording.'
    );
  }, [stopSpeaking, transcribeAudioBlob]);

  const toggleRecording = useCallback(() => {
    if (isVoiceModeRef.current) {
      if (isSpeakingRef.current) {
        stopLiveAudioPlayback();
      } else {
        stopVoiceMode();
      }
      return;
    }
    if (isRecording) {
      stopRecording();
    } else {
      void startRecording();
    }
  }, [isRecording, startRecording, stopLiveAudioPlayback, stopRecording, stopVoiceMode]);

  useEffect(() => {
    return () => {
      stopVoiceMode();
      if (singleStreamRef.current) {
        singleStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      stopSpeaking();
    };
  }, [stopSpeaking, stopVoiceMode]);

  const voiceState: VoiceState = isHearingSpeech || isRecording
    ? 'hearing'
    : isTranscribing || isExternalBusy
      ? 'thinking'
      : isSpeaking
        ? 'speaking'
        : isVoiceMode
          ? 'listening'
          : 'idle';

  return {
    isRecording,
    isTranscribing,
    isSpeaking,
    isVoiceMode,
    isHearingSpeech,
    voiceState,
    micLevel,
    micPermissionBlocked,
    toggleRecording,
    toggleVoiceMode,
    stopVoiceMode,
    speakText,
    stopSpeaking,
  };
}
