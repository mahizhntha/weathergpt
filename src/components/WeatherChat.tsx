import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  VolumeX,
  Copy,
  Check,
  RotateCcw,
  MapPin,
  CloudSun,
  ArrowUp,
  SquarePen,
  PanelLeft,
  ChevronDown,
  Share2,
  ThumbsUp,
  ThumbsDown,
  Paperclip,
  Radar,
  BarChart3,
  Zap,
  Database,
  Activity,
  Maximize2,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Thermometer,
  Wind,
  Sun,
  Moon,
  Umbrella,
  CloudRain,
  Droplets,
  Globe,
  Loader2,
  Clock,
  Home,
  Menu,
  X,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import {
  GlobalLocation,
  LiveWeatherData,
  ChatMessage,
  WeatherUnit,
  ThemeMode,
  LanguageCode,
  WeatherAdvisoryMode,
} from '../types/weather';
import {
  speakWeatherText,
  stopSpeaking,
  formatTemp,
  formatSafeTime,
  translateWeatherText,
} from '../services/weatherService';
import { TRANSLATIONS, SUPPORTED_LANGUAGES } from '../utils/translations';
import { ShareModal } from './ShareModal';
import { WeatherChatEmptyHub } from './WeatherChatEmptyHub';
import { WeatherTelemetryDock } from './WeatherTelemetryDock';
import { WeatherRiskBadge } from './WeatherRiskBadge';
import { WeatherAnswerModal } from './WeatherAnswerModal';
import { WeatherAlertModal } from './WeatherAlertModal';
import { WeatherBackground } from './WeatherBackground';
import { evaluateRiskLevel, cleanMessageContent } from '../utils/riskEvaluator';

interface WeatherChatProps {
  currentLocation: GlobalLocation;
  weatherData: LiveWeatherData | null;
  messages: ChatMessage[];
  onSendMessage: (msg: string, model?: 'gpt-4o' | 'o1-met') => void;
  isLoading: boolean;
  unit: WeatherUnit;
  onToggleUnit?: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenLocationModal: () => void;
  onToggleSidebar: () => void;
  isSidebarOpen?: boolean;
  onNewChat: () => void;
  onSelectView?: (view: 'chat' | 'dashboard' | 'radar') => void;
  advisoryMode?: WeatherAdvisoryMode;
  onAdvisoryModeChange?: (mode: WeatherAdvisoryMode) => void;
  onOpenStorageModal?: () => void;
  atmosphereScene?: any;
  daytimeOverride?: boolean | null;
  onOpenAtmosphereModal?: () => void;
}

// Supported Voice Speech Languages (with Tanglish, Tamil, Hinglish, and world languages)
interface SpeechLanguageOption {
  code: string;
  name: string;
  native: string;
  flag: string;
  example: string;
}

const VOICE_SPEECH_LANGUAGES: SpeechLanguageOption[] = [
  { code: 'auto', name: 'Auto-Detect / Tanglish', native: 'Tanglish / தமிழ் / English', flag: '🌐', example: 'inniku mazhai varuma? / weather epdi iruku?' },
  { code: 'ta-IN', name: 'Tamil (தமிழ்)', native: 'தமிழ்நாடு / இந்தியா', flag: '🇮🇳', example: 'இன்று மழை பெய்யுமா? / வானிலை எப்படி இருக்கிறது?' },
  { code: 'en-IN', name: 'English (India)', native: 'English (India)', flag: '🇮🇳', example: 'Will it rain today in Chennai?' },
  { code: 'en-US', name: 'English (Global / US)', native: 'English (US)', flag: '🇺🇸', example: 'What is the 7-day weather outlook?' },
  { code: 'hi-IN', name: 'Hindi (हिन्दी / Hinglish)', native: 'हिन्दी / भारत', flag: '🇮🇳', example: 'आज बारिश होगी क्या? / mausam kaisa hai?' },
  { code: 'te-IN', name: 'Telugu (తెలుగు)', native: 'తెలుగు / ఆంధ్ర & తెలంగాణ', flag: '🇮🇳', example: 'ఈ రోజు వర్షం పడుతుందా?' },
  { code: 'ml-IN', name: 'Malayalam (മലയാളം)', native: 'കേരളം', flag: '🇮🇳', example: 'ഇന്ന് മഴ പെയ്യുമോ?' },
  { code: 'kn-IN', name: 'Kannada (ಕನ್ನಡ)', native: 'ಕರ್ನಾಟಕ', flag: '🇮🇳', example: 'ಇಂದು ಮಳೆ ಬರುತ್ತಾ?' },
  { code: 'es-ES', name: 'Spanish (Español)', native: 'Español', flag: '🇪🇸', example: '¿Va a llover hoy?' },
  { code: 'fr-FR', name: 'French (Français)', native: 'Français', flag: '🇫🇷', example: 'Quel temps fera-t-il aujourd’hui?' },
  { code: 'de-DE', name: 'German (Deutsch)', native: 'Deutsch', flag: '🇩🇪', example: 'Wie wird das Wetter heute?' },
  { code: 'ja-JP', name: 'Japanese (日本語)', native: '日本語', flag: '🇯🇵', example: '今日の天気はどうですか？' },
  { code: 'ar-SA', name: 'Arabic (العربية)', native: 'العربية', flag: '🇸🇦', example: 'كيف هو الطقس اليوم؟' },
];

export const WeatherChat: React.FC<WeatherChatProps> = ({
  currentLocation,
  weatherData,
  messages,
  onSendMessage,
  isLoading,
  unit,
  onToggleUnit,
  theme,
  onToggleTheme,
  language,
  onLanguageChange,
  onOpenLocationModal,
  onToggleSidebar,
  onNewChat,
  onSelectView,
  advisoryMode = 'general',
  onAdvisoryModeChange,
  onOpenStorageModal,
  atmosphereScene = 'auto',
  daytimeOverride = null,
  onOpenAtmosphereModal,
}) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [isAdvisoryDropdownOpen, setIsAdvisoryDropdownOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState<'gpt-4o' | 'o1-met'>('gpt-4o');
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [feedbackState, setFeedbackState] = useState<Record<string, 'up' | 'down'>>({});
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [activeShareText, setActiveShareText] = useState('');
  const [activeShareTitle, setActiveShareTitle] = useState('WeatherGPT Forecast');
  
  // Translation state for in-place message translation
  const [translatedMessages, setTranslatedMessages] = useState<
    Record<string, { text: string; lang: LanguageCode }>
  >({});
  const [translatingMsgId, setTranslatingMsgId] = useState<string | null>(null);
  const [activeMsgLangPicker, setActiveMsgLangPicker] = useState<string | null>(null);

  // Pop-up & Modal Inspectors
  const [activeAnswerModalMessage, setActiveAnswerModalMessage] = useState<ChatMessage | null>(null);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  // Desktop Telemetry Dock visibility (Default open on wide screens, toggleable on mobile)
  const [isTelemetryDockOpen, setIsTelemetryDockOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isUserScrollingRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const modelDropdownRef = useRef<HTMLDivElement>(null);
  const advisoryDropdownRef = useRef<HTMLDivElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const toolsMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const isLight = theme === 'light';
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const currentLangInfo = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  // Container-scoped Smooth Scroll to bottom (prevents parent window or upper page jumping)
  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior,
      });
    }
  };

  // Auto-scroll chat to bottom safely inside scroll container only
  useEffect(() => {
    if (messages.length > 0 && !isUserScrollingRef.current) {
      // Use requestAnimationFrame to ensure DOM rendering completes before scrolling
      requestAnimationFrame(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTo({
            top: scrollContainerRef.current.scrollHeight,
            behavior: 'smooth',
          });
        }
      });
    }
  }, [messages, isLoading]);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    const isFar = distanceFromBottom > 160;
    setShowScrollBottom(isFar);
    isUserScrollingRef.current = isFar;
  };

  // Auto-resize textarea safely without jumping container
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  // Close popovers on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(e.target as Node)) {
        setIsModelDropdownOpen(false);
      }
      if (advisoryDropdownRef.current && !advisoryDropdownRef.current.contains(e.target as Node)) {
        setIsAdvisoryDropdownOpen(false);
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setIsLangDropdownOpen(false);
      }
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(e.target as Node)) {
        setIsToolsMenuOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setIsMobileMenuOpen(false);
      }
      // If clicking outside any message translation picker
      if (!(e.target as HTMLElement)?.closest('.msg-lang-picker-container')) {
        setActiveMsgLangPicker(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onOpenLocationModal();
      } else if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        onNewChat();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [onOpenLocationModal, onNewChat]);

  // Dual-Engine Speech Recognition & Audio Dictation (Web Speech API + HTML5 MediaRecorder Gemini Fallback)
  const [isPushToTalk, setIsPushToTalk] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isTranscribingAudio, setIsTranscribingAudio] = useState(false);
  const [audioVolumeLevel, setAudioVolumeLevel] = useState(0);
  const [selectedSpeechLang, setSelectedSpeechLang] = useState<string>('auto');
  const [isSpeechLangOpen, setIsSpeechLangOpen] = useState(false);

  const pushToTalkStartTimeRef = useRef<number>(0);
  const isHoldingRef = useRef<boolean>(false);
  const currentTranscriptRef = useRef<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Clean up audio streams on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current) {
        try {
          audioContextRef.current.close();
        } catch {}
      }
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  const setupAudioMeter = (stream: MediaStream) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const loop = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        const normalized = Math.min(100, Math.round((avg / 100) * 100));
        setAudioVolumeLevel(normalized);
        animationFrameRef.current = requestAnimationFrame(loop);
      };
      loop();
    } catch (e) {
      console.warn('Audio meter init note:', e);
    }
  };

  const startVoiceEngine = (isHold = false) => {
    setMicNotice(null);
    setInterimTranscript('');
    currentTranscriptRef.current = '';
    audioChunksRef.current = [];
    pushToTalkStartTimeRef.current = Date.now();
    isHoldingRef.current = isHold;
    setIsListening(true);
    if (isHold) setIsPushToTalk(true);

    // 1. Immediately start Web Speech API synchronously in the user-gesture context
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        if (recognitionRef.current) {
          try {
            recognitionRef.current.abort();
          } catch {}
        }
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;

        const effectiveLang =
          selectedSpeechLang === 'auto'
            ? currentLangInfo.speechCode || 'ta-IN'
            : selectedSpeechLang;

        recognition.lang = effectiveLang;
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event: any) => {
          let finalStr = '';
          let interimStr = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const item = event.results[i];
            if (item.isFinal) {
              finalStr += item[0].transcript + ' ';
            } else {
              interimStr += item[0].transcript;
            }
          }
          if (finalStr) {
            currentTranscriptRef.current = (currentTranscriptRef.current + ' ' + finalStr).trim();
          }
          setInterimTranscript(interimStr || currentTranscriptRef.current);
        };

        recognition.onerror = (event: any) => {
          console.warn('Web Speech error:', event?.error);
          if (event?.error === 'not-allowed') {
            setMicNotice('Microphone permission blocked. Please allow microphone in your browser address bar.');
          }
        };

        recognition.onend = () => {
          // Keep state consistent
        };

        recognition.start();
      } catch (err) {
        console.warn('Web Speech API start error:', err);
      }
    }

    // 2. In parallel, start MediaRecorder & Audio Meter asynchronously without blocking gesture execution
    if (navigator?.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          audioStreamRef.current = stream;
          setupAudioMeter(stream);

          let mimeType = 'audio/webm';
          if (!MediaRecorder.isTypeSupported('audio/webm')) {
            if (MediaRecorder.isTypeSupported('audio/mp4')) mimeType = 'audio/mp4';
            else if (MediaRecorder.isTypeSupported('audio/ogg')) mimeType = 'audio/ogg';
            else mimeType = '';
          }

          try {
            const recorder = mimeType
              ? new MediaRecorder(stream, { mimeType })
              : new MediaRecorder(stream);
            mediaRecorderRef.current = recorder;
            recorder.ondataavailable = (e) => {
              if (e.data && e.data.size > 0) {
                audioChunksRef.current.push(e.data);
              }
            };
            recorder.start(100);
          } catch (recErr) {
            console.warn('MediaRecorder init notice:', recErr);
          }
        })
        .catch((err: any) => {
          console.warn('Microphone stream access note:', err?.message);
          if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
            setMicNotice('Microphone access blocked. Please enable microphone permission in browser settings.');
          }
        });
    }
  };

  const stopVoiceEngine = async (autoSendIfHeld = false) => {
    setIsListening(false);
    setIsPushToTalk(false);

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch {}
      audioContextRef.current = null;
    }
    setAudioVolumeLevel(0);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }

    const holdDuration = Date.now() - pushToTalkStartTimeRef.current;
    const webSpeechSpoken = currentTranscriptRef.current.trim() || interimTranscript.trim();

    // Collect recorded audio blob from MediaRecorder
    let recordedBlob: Blob | null = null;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      await new Promise<void>((resolve) => {
        if (!mediaRecorderRef.current) return resolve();
        mediaRecorderRef.current.onstop = () => {
          if (audioChunksRef.current.length > 0) {
            recordedBlob = new Blob(audioChunksRef.current, {
              type: mediaRecorderRef.current?.mimeType || 'audio/webm',
            });
          }
          resolve();
        };
        try {
          mediaRecorderRef.current.stop();
        } catch {
          resolve();
        }
      });
    }

    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = null;
    }

    let finalQueryText = webSpeechSpoken;

    // If Web Speech API produced no transcript and we have audio recorded, transcribe via Gemini server-side
    if (!finalQueryText && recordedBlob && (recordedBlob as Blob).size > 1500) {
      setIsTranscribingAudio(true);
      try {
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve) => {
          reader.onloadend = () => resolve(reader.result as string);
        });
        reader.readAsDataURL(recordedBlob);
        const base64Data = await base64Promise;

        const resp = await fetch('/api/transcribe-audio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64: base64Data,
            mimeType: (recordedBlob as Blob).type || 'audio/webm',
            languageHint: selectedSpeechLang,
          }),
        });

        if (resp.ok) {
          const data = await resp.json();
          if (data.transcript && typeof data.transcript === 'string') {
            finalQueryText = data.transcript.trim();
          }
        }
      } catch (transcribeErr) {
        console.warn('Gemini audio transcription fallback error:', transcribeErr);
      } finally {
        setIsTranscribingAudio(false);
      }
    }

    if (finalQueryText) {
      if (autoSendIfHeld && (isHoldingRef.current || holdDuration > 450)) {
        stopSpeaking();
        setSpeakingMessageId(null);
        setInput('');
        setInterimTranscript('');
        currentTranscriptRef.current = '';
        isHoldingRef.current = false;
        onSendMessage(finalQueryText, selectedModel);
        setTimeout(() => scrollToBottom('smooth'), 60);
      } else {
        setInput((prev) => (prev ? `${prev} ${finalQueryText}` : finalQueryText));
        setInterimTranscript('');
        currentTranscriptRef.current = '';
        isHoldingRef.current = false;
      }
    } else {
      setInterimTranscript('');
      currentTranscriptRef.current = '';
      isHoldingRef.current = false;
      if (holdDuration > 800) {
        setMicNotice('No speech captured. Tap the mic to try speaking again, or type below.');
      }
    }
  };

  const handleCancelVoice = () => {
    isHoldingRef.current = false;
    currentTranscriptRef.current = '';
    setInterimTranscript('');
    stopVoiceEngine(false);
  };

  const toggleListening = () => {
    if (isListening) {
      stopVoiceEngine(true);
    } else {
      startVoiceEngine(false);
    }
  };

  const handleSpeak = (id: string, text: string) => {
    if (speakingMessageId === id) {
      stopSpeaking();
      setSpeakingMessageId(null);
      return;
    }

    setSpeakingMessageId(id);
    speakWeatherText(
      text,
      currentLangInfo.speechCode || 'en-US',
      () => {
        setSpeakingMessageId(null);
      }
    );
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFeedback = (id: string, type: 'up' | 'down') => {
    setFeedbackState((prev) => ({
      ...prev,
      [id]: prev[id] === type ? (null as any) : type,
    }));
  };

  const handleRegenerate = (lastUserMsgText?: string) => {
    if (isLoading) return;
    if (lastUserMsgText) {
      onSendMessage(lastUserMsgText);
    } else {
      const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
      if (lastUserMsg) {
        onSendMessage(lastUserMsg.content);
      }
    }
  };

  const handleShare = () => {
    const transcript = messages
      .map((m) => `${m.role === 'user' ? 'User' : 'WeatherGPT'}: ${m.content}`)
      .join('\n\n');
    const shareText = `WeatherGPT Meteorological Report for ${currentLocation.name}, ${currentLocation.country}:\n\n` + transcript;
    setActiveShareTitle(`WeatherGPT Forecast - ${currentLocation.name}`);
    setActiveShareText(shareText);
    setIsShareModalOpen(true);
  };

  const handleShareMessage = (content: string) => {
    const shareText = `WeatherGPT Intelligence for ${currentLocation.name}, ${currentLocation.country}:\n\n${content}`;
    setActiveShareTitle(`Weather Analysis - ${currentLocation.name}`);
    setActiveShareText(shareText);
    setIsShareModalOpen(true);
  };

  const handleTranslateMessage = async (msgId: string, text: string, targetLangCode: LanguageCode) => {
    setActiveMsgLangPicker(null);
    setTranslatingMsgId(msgId);
    try {
      const selectedLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === targetLangCode);
      const res = await translateWeatherText(text, targetLangCode, selectedLangObj?.name);
      setTranslatedMessages((prev) => ({
        ...prev,
        [msgId]: { text: res, lang: targetLangCode },
      }));
    } catch (err) {
      console.error('Translation failed:', err);
    } finally {
      setTranslatingMsgId(null);
    }
  };

  const handleRevertTranslation = (msgId: string) => {
    setTranslatedMessages((prev) => {
      const next = { ...prev };
      delete next[msgId];
      return next;
    });
  };

  const handleFormSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;
    stopSpeaking();
    setSpeakingMessageId(null);
    const sentText = input.trim();
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    isUserScrollingRef.current = false;
    onSendMessage(sentText, selectedModel);
    setTimeout(() => {
      scrollToBottom('smooth');
    }, 60);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleFormSubmit();
    }
  };

  return (
    <div
      className={`flex-1 flex flex-col h-full relative overflow-hidden transition-colors ${
        isLight ? 'bg-slate-50/75 text-slate-900' : 'bg-[#212121]/80 text-slate-100'
      }`}
    >
      {/* Live Atmospheric Weather-Condition Background Animation (Rain, Snow, Lightning, Sunbeams, Stars, Mist) */}
      <WeatherBackground
        weatherData={weatherData}
        theme={theme}
        overrideType={atmosphereScene}
        overrideDaytime={daytimeOverride}
      />

      {/* Top Header Bar */}
      <header
        className={`h-14 px-2.5 sm:px-5 flex items-center justify-between sticky top-0 z-30 shrink-0 transition-colors ${
          isLight
            ? 'bg-white/95 border-b border-slate-200/80 backdrop-blur-md'
            : 'bg-[#212121]/95 border-b border-[#2e2e2e] backdrop-blur-md'
        }`}
      >
        {/* Left Header Actions: Sidebar Toggle, Home, Location Pill, Desktop Selectors */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          {/* Sidebar Toggle Button */}
          <button
            onClick={onToggleSidebar}
            className={`p-2 rounded-xl transition-colors shrink-0 ${
              isLight
                ? 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            title="Toggle Sidebar"
            aria-label="Toggle Sidebar"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          {/* Top Home Page Button */}
          <button
            onClick={onNewChat}
            title="Return to Home / Weather Hub"
            aria-label="Home"
            className={`p-2 rounded-xl border transition-all shrink-0 ${
              isLight
                ? 'bg-cyan-50 hover:bg-cyan-100 text-cyan-900 border-cyan-200 shadow-2xs'
                : 'bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-300 border-cyan-800'
            }`}
          >
            <Home className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          </button>

          {/* Active Location Indicator (Always accessible) */}
          <button
            onClick={onOpenLocationModal}
            title={`Active Location: ${currentLocation.name}, ${currentLocation.country} — Click to change`}
            aria-label="Location"
            className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl border text-xs font-bold transition-all hover:scale-[1.02] shadow-2xs truncate ${
              isLight
                ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-900 shadow-slate-200/50'
                : 'bg-[#2f2f2f] hover:bg-[#383838] border-[#424242] text-slate-200'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span className={`font-extrabold max-w-[85px] xs:max-w-[120px] sm:max-w-[180px] truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {currentLocation.name || 'Set Location'}
            </span>
            {weatherData?.current && (
              <span className={`font-mono font-bold border-l pl-1 sm:pl-1.5 text-[11px] sm:text-xs shrink-0 ${isLight ? 'text-cyan-800 border-slate-300' : 'text-cyan-400 border-slate-700'}`}>
                {formatTemp(weatherData.current.temperature_2m, unit)}
              </span>
            )}
          </button>

          {/* Desktop Selectors (Model, Advisory, Language) */}
          <div className="hidden md:flex items-center gap-1.5">
            {/* Model Selector */}
            <div className="relative" ref={modelDropdownRef}>
              <button
                onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                className={`p-2 rounded-xl border transition-colors flex items-center justify-center ${
                  selectedModel === 'o1-met'
                    ? isLight
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                    : isLight
                    ? 'bg-slate-100 hover:bg-slate-150 border-slate-200 text-slate-800'
                    : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
                }`}
                title={`AI Engine: ${selectedModel === 'gpt-4o' ? 'WeatherGPT 4o (Fast Omni)' : 'WeatherGPT o1 (Deep Synoptic)'}`}
                aria-label="AI Model Selector"
              >
                {selectedModel === 'gpt-4o' ? (
                  <Sparkles className="w-4 h-4 text-cyan-500" />
                ) : (
                  <Zap className="w-4 h-4 text-amber-500" />
                )}
              </button>

              {/* Model Dropdown Menu */}
              {isModelDropdownOpen && (
                <div
                  className={`absolute left-0 top-full mt-1.5 w-72 p-2 rounded-2xl border shadow-xl z-50 animate-in fade-in-50 zoom-in-95 ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/50'
                      : 'bg-[#2f2f2f] border-[#424242] text-white shadow-black/60'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-2 py-1 uppercase tracking-wider">
                    {t.modelFastOmni || 'Model Intelligence'}
                  </div>

                  <button
                    onClick={() => {
                      setSelectedModel('gpt-4o');
                      setIsModelDropdownOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl text-xs flex items-start justify-between transition-colors ${
                      selectedModel === 'gpt-4o'
                        ? isLight
                          ? 'bg-slate-100 font-semibold'
                          : 'bg-white/10 font-semibold'
                        : isLight
                        ? 'hover:bg-slate-50'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
                        <span className="font-semibold text-sm">WeatherGPT 4o</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                        Fast, multimodal meteorological analysis with real-time numerical models.
                      </div>
                    </div>
                    {selectedModel === 'gpt-4o' && <Check className="w-4 h-4 text-cyan-500 mt-0.5" />}
                  </button>

                  <button
                    onClick={() => {
                      setSelectedModel('o1-met');
                      setIsModelDropdownOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl text-xs flex items-start justify-between mt-1 transition-colors ${
                      selectedModel === 'o1-met'
                        ? isLight
                          ? 'bg-slate-100 font-semibold'
                          : 'bg-white/10 font-semibold'
                        : isLight
                        ? 'hover:bg-slate-50'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-amber-500" />
                        <span className="font-semibold text-sm">WeatherGPT o1</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                        Deep synoptic reasoning for severe storms, cyclones, and atmospheric dynamics.
                      </div>
                    </div>
                    {selectedModel === 'o1-met' && <Check className="w-4 h-4 text-cyan-500 mt-0.5" />}
                  </button>
                </div>
              )}
            </div>

            {/* Advisory Mode Selector */}
            {onAdvisoryModeChange && (
              <div className="relative" ref={advisoryDropdownRef}>
                <button
                  onClick={() => setIsAdvisoryDropdownOpen(!isAdvisoryDropdownOpen)}
                  className={`p-2 rounded-xl border transition-colors flex items-center justify-center ${
                    advisoryMode === 'agriculture'
                      ? isLight
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : advisoryMode === 'disaster'
                      ? isLight
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                      : advisoryMode === 'marine'
                      ? isLight
                        ? 'bg-blue-50 text-blue-800 border-blue-200'
                        : 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                      : advisoryMode === 'aviation'
                      ? isLight
                        ? 'bg-purple-50 text-purple-800 border-purple-200'
                        : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                      : advisoryMode === 'climate'
                      ? isLight
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      : isLight
                      ? 'bg-slate-100 text-slate-800 border-slate-200'
                      : 'bg-white/10 text-white border-white/10'
                  }`}
                  title={`Advisory Intelligence Mode: ${advisoryMode.toUpperCase()}`}
                  aria-label="Advisory Mode Selector"
                >
                  <span className="text-sm">
                    {advisoryMode === 'agriculture'
                      ? '🌾'
                      : advisoryMode === 'disaster'
                      ? '🚨'
                      : advisoryMode === 'marine'
                      ? '⚓'
                      : advisoryMode === 'aviation'
                      ? '✈️'
                      : advisoryMode === 'climate'
                      ? '🌡️'
                      : '🌍'}
                  </span>
                </button>

                {/* Advisory Dropdown Menu */}
                {isAdvisoryDropdownOpen && (
                  <div
                    className={`absolute left-0 top-full mt-1.5 w-64 p-1.5 rounded-2xl border shadow-xl z-50 animate-in fade-in-50 zoom-in-95 ${
                      isLight
                        ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/50'
                        : 'bg-[#2f2f2f] border-[#424242] text-white shadow-black/60'
                    }`}
                  >
                    <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 px-2 py-1 uppercase tracking-wider">
                      Domain Advisory Mode
                    </div>
                    {[
                      { id: 'general', label: 'General Meteorological', icon: '🌍', desc: 'Standard daily forecast & outdoor guidance' },
                      { id: 'agriculture', label: 'Agrometeorology', icon: '🌾', desc: 'Crop windows, soil moisture & spray conditions' },
                      { id: 'disaster', label: 'Disaster Early Warning', icon: '🚨', desc: 'Flood, cyclone & severe storm checklists' },
                      { id: 'marine', label: 'Marine & Offshore', icon: '⚓', desc: 'Wave heights, squall warnings & fishing safety' },
                      { id: 'aviation', label: 'Aviation & Transport', icon: '✈️', desc: 'Cloud base ceiling, turbulence & runway visibility' },
                      { id: 'climate', label: 'Climate Anomalies', icon: '🌡️', desc: 'Teleconnections, ENSO & 30-year normal tracking' },
                    ].map((modeItem) => (
                      <button
                        key={modeItem.id}
                        onClick={() => {
                          onAdvisoryModeChange(modeItem.id as WeatherAdvisoryMode);
                          setIsAdvisoryDropdownOpen(false);
                        }}
                        className={`w-full text-left p-2 rounded-xl text-xs flex items-start gap-2.5 transition-colors ${
                          advisoryMode === modeItem.id
                            ? isLight
                              ? 'bg-slate-100 font-semibold text-slate-900'
                              : 'bg-white/10 font-semibold text-white'
                            : isLight
                            ? 'hover:bg-slate-50 text-slate-700'
                            : 'hover:bg-white/5 text-slate-300'
                        }`}
                      >
                        <span className="text-base mt-0.5">{modeItem.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-xs">{modeItem.label}</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{modeItem.desc}</div>
                        </div>
                        {advisoryMode === modeItem.id && <Check className="w-3.5 h-3.5 text-cyan-500 mt-1 shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Quick Header Language Selector */}
            <div className="relative" ref={langDropdownRef}>
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className={`p-2 rounded-xl border transition-colors flex items-center justify-center ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-150 border-slate-200 text-slate-800'
                    : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
                }`}
                title={`Language: ${currentLangInfo.name} (${currentLangInfo.nativeName})`}
                aria-label="Language Selector"
              >
                <span className="text-sm">{currentLangInfo.flag}</span>
              </button>

              {isLangDropdownOpen && (
                <div
                  className={`absolute left-0 top-full mt-1.5 w-64 max-h-80 overflow-y-auto p-1.5 rounded-2xl border shadow-2xl z-50 animate-in fade-in-50 zoom-in-95 ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/60'
                      : 'bg-[#2b2b2b] border-[#424242] text-white shadow-black/80'
                  }`}
                >
                  <div className="text-[10px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider">
                    Select Language
                  </div>
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        onLanguageChange(l.code);
                        setIsLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors ${
                        language === l.code
                          ? isLight
                            ? 'bg-cyan-100 font-bold text-cyan-950'
                            : 'bg-cyan-500/25 font-bold text-cyan-300'
                          : isLight
                          ? 'hover:bg-slate-100 text-slate-700'
                          : 'hover:bg-white/10 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span>{l.flag}</span>
                        <span className="truncate">{l.nativeName}</span>
                        <span className="text-[10px] text-slate-400 font-normal truncate">
                          ({l.name.split('(')[0]})
                        </span>
                      </div>
                      {language === l.code && <Check className="w-3.5 h-3.5 text-cyan-500" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Header Actions: Alert Center + Desktop Tools / Mobile Hamburger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Quick Alert & Hazard Pop-up Modal Button (Always directly accessible) */}
          {(() => {
            const latestAiMsg = [...messages].reverse().find((m) => m.role === 'model' || m.role === 'assistant');
            const currentRisk = evaluateRiskLevel(latestAiMsg?.content || '', weatherData, currentLocation);
            const riskLevel = currentRisk.level;
            return (
              <button
                onClick={() => setIsAlertModalOpen(true)}
                title={`Meteorological Alerts & Hazard Center (${riskLevel.toUpperCase()})`}
                aria-label="Alerts Center"
                className={`p-2 rounded-xl border transition-all flex items-center justify-center shrink-0 ${
                  riskLevel === 'very_risk'
                    ? isLight
                      ? 'bg-rose-100 hover:bg-rose-200 text-rose-900 border-rose-300 animate-pulse shadow-rose-200/50 shadow-xs'
                      : 'bg-rose-500/25 hover:bg-rose-500/35 text-rose-200 border-rose-500/50 animate-pulse'
                    : riskLevel === 'risk'
                    ? isLight
                      ? 'bg-orange-100 hover:bg-orange-200 text-orange-900 border-orange-300 shadow-orange-200/50 shadow-xs'
                      : 'bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 border-orange-500/40'
                    : riskLevel === 'moderate'
                    ? isLight
                      ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300 shadow-amber-200/50 shadow-xs'
                      : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40'
                    : isLight
                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-300 shadow-emerald-200/50 shadow-xs'
                    : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
                }`}
              >
                {riskLevel === 'very_risk' ? (
                  <AlertOctagon className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                ) : riskLevel === 'risk' ? (
                  <AlertTriangle className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                ) : riskLevel === 'moderate' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                )}
              </button>
            );
          })()}

          {/* Desktop Only Extra Buttons */}
          <div className="hidden md:flex items-center gap-1.5 sm:gap-2">
            {/* Atmospheric Background Scene Controller */}
            {onOpenAtmosphereModal && (
              <button
                onClick={onOpenAtmosphereModal}
                title={`Atmospheric Background Scene: ${atmosphereScene === 'auto' ? 'Live GPS' : atmosphereScene} — Click to customize Day/Night & Weather Effects`}
                aria-label="Atmospheric Background Engine"
                className={`p-2 rounded-xl border transition-all ${
                  atmosphereScene && atmosphereScene !== 'auto'
                    ? isLight
                      ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300 shadow-2xs'
                      : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40'
                    : isLight
                    ? 'bg-slate-100 hover:bg-slate-150 border-slate-200 text-slate-700'
                    : 'bg-[#2f2f2f] hover:bg-[#383838] border-[#424242] text-slate-300'
                }`}
              >
                <Sparkles className={`w-4 h-4 ${atmosphereScene && atmosphereScene !== 'auto' ? 'text-amber-500' : 'text-cyan-500'}`} />
              </button>
            )}

            {/* Storage & Architecture Inspector Button */}
            {onOpenStorageModal && (
              <button
                onClick={onOpenStorageModal}
                title="Inspect WeatherGPT Architecture & Storage Engine"
                aria-label="Storage Architecture"
                className={`p-2 rounded-xl border transition-colors ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-150 border-slate-200 text-slate-700'
                    : 'bg-white/10 hover:bg-white/15 border-white/10 text-slate-300'
                }`}
              >
                <Database className="w-4 h-4 text-cyan-500" />
              </button>
            )}

            {/* Toggle Right Telemetry Dock */}
            <button
              onClick={() => setIsTelemetryDockOpen(!isTelemetryDockOpen)}
              title={isTelemetryDockOpen ? 'Hide Atmospheric Telemetry Dock' : 'Show Atmospheric Telemetry Dock'}
              aria-label="Toggle Telemetry Dock"
              className={`p-2 rounded-xl border transition-all ${
                isTelemetryDockOpen
                  ? isLight
                    ? 'bg-cyan-50 text-cyan-800 border-cyan-200 shadow-2xs'
                    : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                  : isLight
                  ? 'bg-slate-100 hover:bg-slate-150 border-slate-200 text-slate-700'
                  : 'bg-[#2f2f2f] hover:bg-[#383838] border-[#424242] text-slate-300'
              }`}
            >
              <Activity className={`w-4 h-4 ${isTelemetryDockOpen ? 'text-cyan-500 animate-pulse' : 'text-slate-400'}`} />
            </button>

            {/* Share Transcript Button */}
            {messages.length > 0 && (
              <button
                onClick={handleShare}
                title={t.share}
                aria-label="Share Transcript"
                className={`p-2 rounded-xl border transition-colors ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-150 border-slate-200 text-slate-700'
                    : 'bg-white/10 hover:bg-white/15 border-white/10 text-slate-300'
                }`}
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}

            {/* New Chat Top Shortcut */}
            <button
              onClick={onNewChat}
              title={`${t.newChat} (⌘N)`}
              aria-label="New Chat"
              className={`p-2 rounded-xl border transition-colors ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-150 border-slate-200 text-slate-700'
                  : 'bg-white/10 hover:bg-white/15 border-white/10 text-slate-300'
              }`}
            >
              <SquarePen className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile-Only Hamburger Menu Button & Dropdown */}
          <div className="relative md:hidden" ref={mobileMenuRef}>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              title="Open Navigation Menu"
              aria-label="Navigation Menu"
              className={`p-2 rounded-xl border transition-all flex items-center justify-center shrink-0 ${
                isMobileMenuOpen
                  ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40 ring-1 ring-cyan-500/30'
                  : isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                  : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
              }`}
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            {/* Mobile Hamburger Dropdown Drawer */}
            {isMobileMenuOpen && (
              <div
                className={`absolute right-0 top-full mt-2 w-72 max-h-[80vh] overflow-y-auto rounded-2xl p-3 shadow-2xl border backdrop-blur-xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 ${
                  isLight
                    ? 'bg-white/98 border-slate-200 text-slate-900 shadow-slate-400/50'
                    : 'bg-[#262626]/98 border-[#3d3d3d] text-white shadow-black/80'
                }`}
              >
                {/* Header */}
                <div className="px-2 py-1 mb-2 text-[11px] font-bold tracking-wider uppercase text-cyan-500 flex items-center justify-between border-b border-slate-100 dark:border-white/10 pb-2">
                  <span>WeatherGPT Navigation</span>
                  <span className="text-[10px] text-slate-400 font-mono font-normal">SIH 2026</span>
                </div>

                {/* Quick Action Grid */}
                <div className="grid grid-cols-2 gap-1.5 py-1">
                  <button
                    onClick={() => {
                      onNewChat();
                      setIsMobileMenuOpen(false);
                    }}
                    className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                      isLight ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'
                    }`}
                  >
                    <SquarePen className="w-3.5 h-3.5 text-cyan-400" />
                    <span>New Chat</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsTelemetryDockOpen(!isTelemetryDockOpen);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                      isTelemetryDockOpen
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 font-semibold'
                        : isLight ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{isTelemetryDockOpen ? 'Hide Dock' : 'Show Dock'}</span>
                  </button>

                  {onOpenStorageModal && (
                    <button
                      onClick={() => {
                        onOpenStorageModal();
                        setIsMobileMenuOpen(false);
                      }}
                      className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                        isLight ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'
                      }`}
                    >
                      <Database className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Architecture</span>
                    </button>
                  )}

                  {messages.length > 0 && (
                    <button
                      onClick={() => {
                        handleShare();
                        setIsMobileMenuOpen(false);
                      }}
                      className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                        isLight ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'
                      }`}
                    >
                      <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Share Chat</span>
                    </button>
                  )}
                </div>

                {/* AI Model Selection */}
                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-white/10">
                  <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Intelligence Model</div>
                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        setSelectedModel('gpt-4o');
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs ${
                        selectedModel === 'gpt-4o'
                          ? 'bg-cyan-500/20 text-cyan-400 font-bold'
                          : isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>WeatherGPT 4o (Fast)</span>
                      </div>
                      {selectedModel === 'gpt-4o' && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                    </button>
                    <button
                      onClick={() => {
                        setSelectedModel('o1-met');
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs ${
                        selectedModel === 'o1-met'
                          ? 'bg-amber-500/20 text-amber-300 font-bold'
                          : isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                        <span>WeatherGPT o1 (Deep Synoptic)</span>
                      </div>
                      {selectedModel === 'o1-met' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                    </button>
                  </div>
                </div>

                {/* Advisory Modes */}
                {onAdvisoryModeChange && (
                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-white/10">
                    <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Advisory Focus Mode</div>
                    <div className="grid grid-cols-2 gap-1">
                      {[
                        { id: 'general', label: 'General', icon: '🌍' },
                        { id: 'agriculture', label: 'Agro', icon: '🌾' },
                        { id: 'disaster', label: 'Disaster', icon: '🚨' },
                        { id: 'marine', label: 'Marine', icon: '⚓' },
                        { id: 'aviation', label: 'Aviation', icon: '✈️' },
                        { id: 'climate', label: 'Climate', icon: '🌡️' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => {
                            onAdvisoryModeChange(m.id as WeatherAdvisoryMode);
                            setIsMobileMenuOpen(false);
                          }}
                          className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-xs transition-all ${
                            advisoryMode === m.id
                              ? 'bg-cyan-500/20 text-cyan-400 font-bold ring-1 ring-cyan-500/30'
                              : isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-slate-300'
                          }`}
                        >
                          <span>{m.icon}</span>
                          <span className="truncate">{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interface Language */}
                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-white/10">
                  <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Interface Language</div>
                  <div className="grid grid-cols-2 gap-1 max-h-36 overflow-y-auto pr-1">
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <button
                        key={l.code}
                        onClick={() => {
                          onLanguageChange(l.code);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`flex items-center justify-between px-2 py-1 rounded-xl text-[11px] truncate ${
                          language === l.code
                            ? 'bg-cyan-500/20 text-cyan-400 font-bold'
                            : isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/10 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <span>{l.flag}</span>
                          <span className="truncate">{l.name.split('(')[0]}</span>
                        </div>
                        {language === l.code && <Check className="w-3 h-3 text-cyan-400 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area: Responsive Multi-Pane */}
      <div className="flex-1 flex overflow-hidden w-full relative">
        {/* Left / Center Conversation Stream */}
        <div className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4 w-full pb-28 sm:pb-32 space-y-3.5 sm:space-y-4 scroll-smooth"
          >
            {messages.length === 0 ? (
              /* Full-Width Empty State Meteorological Command Center */
              <WeatherChatEmptyHub
                currentLocation={currentLocation}
                weatherData={weatherData}
                unit={unit}
                theme={theme}
                language={language}
                advisoryMode={advisoryMode}
                onAdvisoryModeChange={onAdvisoryModeChange}
                onSendMessage={onSendMessage}
                onOpenLocationModal={onOpenLocationModal}
                onSelectView={onSelectView}
              />
            ) : (
              /* Active Conversation Stream (Expansive responsive container) */
              <div className="w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto space-y-3.5 sm:space-y-4">
                {messages.map((msg, idx) => {
                  const isUser = msg.role === 'user';
                  const isSpeaking = speakingMessageId === msg.id;
                  const isCopied = copiedId === msg.id;
                  const feedback = feedbackState[msg.id];
                  const isTranslating = translatingMsgId === msg.id;
                  const translatedObj = translatedMessages[msg.id];
                  const isPickerOpen = activeMsgLangPicker === msg.id;

                  // Active message content (translated or original)
                  const displayRawContent = translatedObj ? translatedObj.text : msg.content;

                  // Meteorological Risk Evaluation for AI responses
                  const riskAssessment = !isUser
                    ? evaluateRiskLevel(displayRawContent, weatherData, currentLocation)
                    : null;
                  const cleanText = !isUser ? cleanMessageContent(displayRawContent) : displayRawContent;
                  const formattedTime = formatSafeTime(msg.timestamp);

                  return (
                    <div
                      key={msg.id}
                      className={`w-full group ${isUser ? 'flex justify-end' : 'flex justify-start gap-2.5 sm:gap-3 md:gap-4'} animate-in fade-in duration-150`}
                    >
                      {/* Assistant Avatar */}
                      {!isUser && (
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-cyan-600 via-blue-500 to-indigo-600 flex items-center justify-center text-white shrink-0 mt-0.5 shadow-xs">
                          <CloudSun className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                        </div>
                      )}

                      {/* Message Content */}
                      <div className={`${isUser ? 'max-w-[88%] sm:max-w-[78%]' : 'flex-1 min-w-0'}`}>
                        {isUser ? (
                          <div className="flex flex-col items-end gap-1">
                            <div
                              className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl sm:rounded-3xl text-sm leading-normal whitespace-pre-wrap ${
                                isLight
                                  ? 'bg-[#f4f4f4] text-slate-900 shadow-2xs'
                                  : 'bg-[#2f2f2f] text-white shadow-2xs'
                              }`}
                            >
                              {msg.content}
                            </div>
                            <span className="text-[10px] text-slate-400 px-1">{formattedTime}</span>
                          </div>
                        ) : (
                          <div className="space-y-2 sm:space-y-2.5">
                            {/* Translation Notification Banner */}
                            {translatedObj && (
                              <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-800 dark:text-cyan-300 text-xs">
                                <div className="flex items-center gap-1.5">
                                  <Globe className="w-3.5 h-3.5 text-cyan-500" />
                                  <span>
                                    Translated into{' '}
                                    <strong className="font-semibold">
                                      {SUPPORTED_LANGUAGES.find((l) => l.code === translatedObj.lang)?.nativeName || translatedObj.lang}
                                    </strong>
                                  </span>
                                </div>
                                <button
                                  onClick={() => handleRevertTranslation(msg.id)}
                                  className="underline hover:no-underline font-medium text-[11px]"
                                >
                                  View Original
                                </button>
                              </div>
                            )}

                            {/* Standardized 4-Tier Risk Assessment Badge */}
                            {riskAssessment && (
                              <WeatherRiskBadge
                                assessment={riskAssessment}
                                theme={theme}
                                onOpenModal={() => setActiveAnswerModalMessage({ ...msg, content: displayRawContent })}
                              />
                            )}

                            {/* Formatted Markdown Assistant Text */}
                            <div
                              className={`text-sm sm:text-base leading-relaxed prose prose-sm sm:prose-base max-w-none break-words ${
                                isLight
                                  ? 'prose-slate text-slate-800 prose-headings:text-slate-900 prose-headings:font-bold prose-headings:mb-1.5 prose-headings:mt-2.5 prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5 prose-strong:text-cyan-800'
                                  : 'prose-invert text-slate-200 prose-headings:text-white prose-headings:font-bold prose-headings:mb-1.5 prose-headings:mt-2.5 prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5 prose-strong:text-cyan-300'
                              }`}
                            >
                              <ReactMarkdown>{cleanText}</ReactMarkdown>
                            </div>

                            {/* Action Buttons Bar (Icon-Only with Tooltips) */}
                            <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 pt-0.5 text-slate-400">
                              {/* Pop-up Inspect Button */}
                              <button
                                onClick={() => setActiveAnswerModalMessage({ ...msg, content: displayRawContent })}
                                title="Open Fullscreen Answer Pop-up Modal"
                                aria-label="Pop-up View"
                                className={`p-1 sm:p-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                  isLight
                                    ? 'hover:bg-cyan-100 text-cyan-800'
                                    : 'hover:bg-cyan-500/25 text-cyan-300'
                                }`}
                              >
                                <Maximize2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Copy button */}
                              <button
                                onClick={() => handleCopy(msg.id, cleanText)}
                                title={t.copy}
                                aria-label="Copy"
                                className={`p-1 sm:p-1.5 rounded-lg transition-colors ${
                                  isLight ? 'hover:bg-slate-100 hover:text-slate-800' : 'hover:bg-white/10 hover:text-white'
                                }`}
                              >
                                {isCopied ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>

                              {/* Read Aloud button */}
                              <button
                                onClick={() => handleSpeak(msg.id, cleanText)}
                                title={isSpeaking ? t.stopAudio : t.listen}
                                aria-label="Read Aloud"
                                className={`p-1 sm:p-1.5 rounded-lg transition-colors ${
                                  isSpeaking
                                    ? 'text-cyan-500 font-bold'
                                    : isLight
                                    ? 'hover:bg-slate-100 hover:text-slate-800'
                                    : 'hover:bg-white/10 hover:text-white'
                                }`}
                              >
                                {isSpeaking ? (
                                  <VolumeX className="w-3.5 h-3.5 animate-pulse" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5" />
                                )}
                              </button>

                              {/* Share button */}
                              <button
                                onClick={() => handleShareMessage(cleanText)}
                                title={t.share}
                                aria-label="Share"
                                className={`p-1 sm:p-1.5 rounded-lg transition-colors ${
                                  isLight ? 'hover:bg-slate-100 hover:text-slate-800' : 'hover:bg-white/10 hover:text-white'
                                }`}
                              >
                                <Share2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Thumbs Up feedback */}
                              <button
                                onClick={() => handleFeedback(msg.id, 'up')}
                                title="Helpful analysis"
                                className={`p-1 sm:p-1.5 rounded-lg transition-colors ${
                                  feedback === 'up'
                                    ? 'text-emerald-500 font-bold'
                                    : isLight
                                    ? 'hover:bg-slate-100 hover:text-slate-800'
                                    : 'hover:bg-white/10 hover:text-white'
                                }`}
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                              </button>

                              {/* Thumbs Down feedback */}
                              <button
                                onClick={() => handleFeedback(msg.id, 'down')}
                                title="Poor response"
                                className={`p-1 sm:p-1.5 rounded-lg transition-colors ${
                                  feedback === 'down'
                                    ? 'text-rose-500 font-bold'
                                    : isLight
                                    ? 'hover:bg-slate-100 hover:text-slate-800'
                                    : 'hover:bg-white/10 hover:text-white'
                                }`}
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                              </button>

                              {/* Regenerate button */}
                              {idx === messages.length - 1 && (
                                <button
                                  onClick={() => handleRegenerate()}
                                  title="Regenerate response"
                                  className={`p-1 sm:p-1.5 rounded-lg transition-colors ${
                                    isLight ? 'hover:bg-slate-100 hover:text-slate-800' : 'hover:bg-white/10 hover:text-white'
                                  }`}
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Timestamp */}
                              <span className="text-[10px] text-slate-400 ml-auto flex items-center gap-1 font-mono">
                                <Clock className="w-2.5 h-2.5" />
                                {formattedTime}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* AI Streaming Indicator (Placed cleanly right below the last message) */}
                {isLoading && (
                  <div className="w-full flex justify-start gap-2.5 sm:gap-3 md:gap-4 pt-1 animate-in fade-in duration-150">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-cyan-600 via-blue-500 to-indigo-600 flex items-center justify-center text-white shrink-0 mt-0.5 shadow-xs">
                      <CloudSun className="w-4 h-4 sm:w-4.5 sm:h-4.5 animate-pulse" />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 py-1 font-medium">
                      <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" />
                      <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce [animation-delay:0.2s]" />
                      <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce [animation-delay:0.4s]" />
                      <span className="ml-1">{t.analyzingAi(currentLocation.name)}</span>
                    </div>
                  </div>
                )}

                {/* Minimal bottom spacer ensuring clean clearance over bottom input */}
                <div className="h-6 sm:h-8 shrink-0 pointer-events-none" />
              </div>
            )}
          </div>

          {/* Floating Scroll to Bottom Jump Button */}
          {showScrollBottom && (
            <div className="absolute bottom-24 sm:bottom-28 left-1/2 -translate-x-1/2 z-30 animate-in fade-in slide-in-from-bottom-2">
              <button
                onClick={() => scrollToBottom('smooth')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full shadow-lg border text-xs font-semibold backdrop-blur-md transition-transform hover:scale-105 ${
                  isLight
                    ? 'bg-white/90 border-slate-300 text-slate-800 hover:bg-white'
                    : 'bg-[#2f2f2f]/90 border-slate-700 text-slate-200 hover:bg-[#383838]'
                }`}
              >
                <span>Latest Answers</span>
                <ChevronDown className="w-3.5 h-3.5 text-cyan-500" />
              </button>
            </div>
          )}

          {/* Bottom Floating Input Bar (Responsive Width) */}
          <div
            className={`absolute bottom-0 inset-x-0 px-3 sm:px-6 lg:px-8 pt-3 pb-5 z-20 transition-colors pointer-events-none ${
              isLight
                ? 'bg-gradient-to-t from-white via-white/95 to-transparent'
                : 'bg-gradient-to-t from-[#212121] via-[#212121]/95 to-transparent'
            }`}
          >
            <div className="w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto space-y-2 pointer-events-auto">
              {/* Mic Notice if any */}
              {micNotice && (
                <div
                  className={`px-3.5 py-1.5 rounded-xl border text-xs flex items-center justify-between gap-2 shadow-lg ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-700'
                      : 'bg-[#2f2f2f] border-[#424242] text-slate-300'
                  }`}
                >
                  <span>{micNotice}</span>
                  <button
                    onClick={() => setMicNotice(null)}
                    className="text-xs px-1 opacity-60 hover:opacity-100"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Input Capsule */}
              <form
                onSubmit={handleFormSubmit}
                className={`relative flex items-end rounded-[26px] border shadow-md transition-all p-1.5 sm:p-2 gap-2 focus-within:ring-2 focus-within:ring-cyan-500/20 ${
                  isLight
                    ? 'bg-[#f4f4f4] border-slate-200/90 focus-within:border-slate-400 focus-within:bg-white'
                    : 'bg-[#2f2f2f] border-[#383838] focus-within:border-[#525252]'
                }`}
              >
                {/* Weather Tools & Quick Meteorological Actions Menu Button */}
                <div className="relative" ref={toolsMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsToolsMenuOpen(!isToolsMenuOpen)}
                    title="Meteorological Tools & Quick Actions"
                    aria-label="Meteorological Tools"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                      isLight
                        ? 'hover:bg-cyan-50 text-cyan-700'
                        : 'hover:bg-cyan-950/40 text-cyan-400'
                    }`}
                  >
                    <CloudSun className="w-4.5 h-4.5" />
                  </button>

                  {/* Weather Tools Popup Menu */}
                  {isToolsMenuOpen && (
                    <div
                      className={`absolute left-0 bottom-full mb-2 w-72 p-2 rounded-2xl border shadow-xl z-50 animate-in fade-in-50 zoom-in-95 ${
                        isLight
                          ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/60'
                          : 'bg-[#282828] border-[#3d3d3d] text-white shadow-black/80'
                      }`}
                    >
                      <div className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-[#333] mb-1">
                        Meteorological Tools & Actions
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onOpenLocationModal();
                          setIsToolsMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-slate-200'
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                        <span className="truncate">{t.changeLocation} ({currentLocation.name})</span>
                      </button>

                      {onSelectView && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectView('radar');
                              setIsToolsMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                              isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-slate-200'
                            }`}
                          >
                            <Radar className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                            <span>{t.openDopplerRadarMap}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onSelectView('dashboard');
                              setIsToolsMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                              isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-slate-200'
                            }`}
                          >
                            <BarChart3 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            <span>{t.openSynopticForecastHub}</span>
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setIsAlertModalOpen(true);
                          setIsToolsMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-slate-200'
                        }`}
                      >
                        <ShieldAlert className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>Meteorological Alerts & Hazards</span>
                      </button>

                      <div className="my-1 border-t border-slate-100 dark:border-[#333]" />

                      {/* Instant Weather Inquiries */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsToolsMenuOpen(false);
                          onSendMessage(`What is the hourly temperature, precipitation probability, and weather trend for the next 24 hours in ${currentLocation.name}?`);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-slate-200'
                        }`}
                      >
                        <Thermometer className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span>24-Hour Hourly Forecast</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsToolsMenuOpen(false);
                          onSendMessage(`Will it rain today or tomorrow in ${currentLocation.name}? When will the precipitation start and stop?`);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-slate-200'
                        }`}
                      >
                        <CloudRain className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span>Precipitation & Rain Timing</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsToolsMenuOpen(false);
                          onSendMessage(`What should I wear today in ${currentLocation.name}? Do I need an umbrella, warm coat, or sun protection?`);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-slate-200'
                        }`}
                      >
                        <Umbrella className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span>Clothing & Packing Advisory</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsToolsMenuOpen(false);
                          onSendMessage(`What is the wind speed, gust forecast, and atmospheric pressure in ${currentLocation.name}?`);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-slate-200'
                        }`}
                      >
                        <Wind className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                        <span>Wind & Gusts Outlook</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Speech Language Selector Dropdown (Tamil, Tanglish, English, Hindi, etc.) */}
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsSpeechLangOpen(!isSpeechLangOpen)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-xs font-medium transition-all ${
                      isSpeechLangOpen
                        ? 'bg-cyan-500/20 text-cyan-400 ring-1 ring-cyan-500/30'
                        : isLight
                        ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                        : 'text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                    title="Choose Voice Recognition Language / Dialect (Tamil, Tanglish, English, Hindi, etc.)"
                  >
                    <span>
                      {VOICE_SPEECH_LANGUAGES.find((l) => l.code === selectedSpeechLang)?.flag || '🌐'}
                    </span>
                    <span className="hidden sm:inline text-[11px] font-semibold max-w-[80px] truncate">
                      {VOICE_SPEECH_LANGUAGES.find((l) => l.code === selectedSpeechLang)?.name.split(' ')[0] || 'Auto'}
                    </span>
                    <ChevronDown className="w-3 h-3 opacity-60" />
                  </button>

                  {isSpeechLangOpen && (
                    <div
                      className={`absolute bottom-full left-0 mb-2 w-72 max-h-80 overflow-y-auto rounded-2xl p-2 shadow-2xl z-50 border backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-150 ${
                        isLight
                          ? 'bg-white/95 border-slate-200 text-slate-900'
                          : 'bg-[#212121]/95 border-[#333] text-white'
                      }`}
                    >
                      <div className="px-2 py-1.5 text-[11px] font-bold tracking-wider uppercase text-cyan-400 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
                        <span>Voice Speech Language</span>
                        <span className="text-[10px] text-slate-400 font-normal">Dialect Agnostic</span>
                      </div>

                      <div className="py-1 space-y-0.5">
                        {VOICE_SPEECH_LANGUAGES.map((item) => {
                          const isSelected = selectedSpeechLang === item.code;
                          return (
                            <button
                              key={item.code}
                              type="button"
                              onClick={() => {
                                setSelectedSpeechLang(item.code);
                                setIsSpeechLangOpen(false);
                              }}
                              className={`w-full flex items-start gap-2.5 px-2.5 py-2 rounded-xl text-left transition-all ${
                                isSelected
                                  ? 'bg-cyan-500/15 text-cyan-400 font-semibold'
                                  : isLight
                                  ? 'hover:bg-slate-100 text-slate-700'
                                  : 'hover:bg-white/10 text-slate-300'
                              }`}
                            >
                              <span className="text-base shrink-0 pt-0.5">{item.flag}</span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-xs font-medium truncate">{item.name}</span>
                                  {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                                </div>
                                <span className="text-[10px] text-slate-400 block truncate font-mono">
                                  {item.example}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Push-to-Talk / Listening Active Waveform Banner or Expanding Textarea */}
                {isListening || isTranscribingAudio ? (
                  <div className="flex-1 flex items-center gap-2.5 py-1.5 px-2 min-h-[40px] overflow-hidden">
                    {/* Real-time Dynamic Audio Waveform Indicator */}
                    <div className="flex items-center gap-1 shrink-0 px-2 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
                      {isTranscribingAudio ? (
                        <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                      ) : (
                        <>
                          <span
                            className="w-1 bg-rose-500 rounded-full transition-all duration-75"
                            style={{ height: `${Math.max(6, Math.min(22, Math.round(audioVolumeLevel * 0.28 + 6)))}px` }}
                          />
                          <span
                            className="w-1 bg-rose-500 rounded-full transition-all duration-75"
                            style={{ height: `${Math.max(10, Math.min(26, Math.round(audioVolumeLevel * 0.35 + 10)))}px` }}
                          />
                          <span
                            className="w-1 bg-cyan-400 rounded-full transition-all duration-75"
                            style={{ height: `${Math.max(14, Math.min(28, Math.round(audioVolumeLevel * 0.4 + 14)))}px` }}
                          />
                          <span
                            className="w-1 bg-rose-500 rounded-full transition-all duration-75"
                            style={{ height: `${Math.max(8, Math.min(24, Math.round(audioVolumeLevel * 0.32 + 8)))}px` }}
                          />
                          <span
                            className="w-1 bg-rose-500 rounded-full transition-all duration-75"
                            style={{ height: `${Math.max(5, Math.min(18, Math.round(audioVolumeLevel * 0.22 + 5)))}px` }}
                          />
                        </>
                      )}
                    </div>

                    {/* Live Speech Recognition Transcript */}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-xs sm:text-sm truncate font-medium ${
                          interimTranscript
                            ? isLight
                              ? 'text-slate-900 font-semibold'
                              : 'text-white font-semibold'
                            : isLight
                            ? 'text-rose-600 animate-pulse'
                            : 'text-rose-400 animate-pulse'
                        }`}
                      >
                        {isTranscribingAudio
                          ? 'Transcribing voice in Tanglish / Tamil / English...'
                          : interimTranscript ||
                            (isPushToTalk
                              ? 'Listening... Release button to ask WeatherGPT'
                              : `Listening in ${VOICE_SPEECH_LANGUAGES.find((l) => l.code === selectedSpeechLang)?.name || 'Tanglish'}...`)}
                      </p>
                      <span className="text-[10px] text-slate-400 font-mono block truncate">
                        {isPushToTalk
                          ? '● PUSH-TO-TALK (HOLDING)'
                          : isTranscribingAudio
                          ? '● AI TRANSCRIBING AUDIO'
                          : '● VOICE ACTIVE — SPEAK CLEARLY'}
                      </span>
                    </div>

                    {/* Finish & Send Voice / Cancel Voice Input */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => stopVoiceEngine(true)}
                        className="px-2 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-all shadow-sm flex items-center gap-1"
                        title="Finish & Send Question"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Send</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelVoice}
                        className="text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors text-xs font-semibold"
                        title="Cancel voice input"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={t.inputPlaceholder(currentLocation.name)}
                    className={`flex-1 bg-transparent border-0 text-sm focus:outline-none resize-none max-h-40 py-2 px-1 leading-relaxed ${
                      isLight
                        ? 'text-slate-900 placeholder-slate-400'
                        : 'text-white placeholder-slate-400'
                    }`}
                  />
                )}

                {/* Voice Dictation Mic Button */}
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shrink-0 select-none cursor-pointer ${
                    isListening
                      ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/40 ring-4 ring-rose-500/30 scale-105 animate-pulse'
                      : isLight
                      ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-200 active:scale-95'
                      : 'text-slate-400 hover:text-white hover:bg-white/10 active:scale-95'
                  }`}
                  title={isListening ? "Stop & Send Voice" : "Tap to Speak (Tamil, Tanglish, English & more)"}
                  aria-label="Voice Input"
                >
                  {isListening ? (
                    <MicOff className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </button>

                {/* Circular Send Button */}
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0 ${
                    input.trim() && !isLoading
                      ? isLight
                        ? 'bg-slate-900 text-white hover:opacity-85 shadow-xs'
                        : 'bg-white text-slate-900 hover:opacity-85 shadow-xs'
                      : isLight
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-50'
                      : 'bg-[#424242] text-slate-500 cursor-not-allowed opacity-50'
                  }`}
                >
                  <ArrowUp className="w-4 h-4 stroke-[2.5]" />
                </button>
              </form>

              {/* Push to Talk Hint & Notice */}
              {micNotice && (
                <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs animate-in fade-in duration-150">
                  <span className="text-[11px] font-medium">{micNotice}</span>
                  <button
                    onClick={() => setMicNotice(null)}
                    className="text-amber-400 hover:text-white text-xs font-bold px-1"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Footer Disclaimer */}
              <p className="text-[11px] text-center text-slate-400 dark:text-slate-500">
                {t.footerDisclaimer}
              </p>
            </div>
          </div>
        </div>

        {/* Right Desktop Telemetry Dock (Visible on Large Screens) */}
        {isTelemetryDockOpen && (
          <div className="hidden lg:block h-full">
            <WeatherTelemetryDock
              currentLocation={currentLocation}
              weatherData={weatherData}
              unit={unit}
              theme={theme}
              language={language}
              advisoryMode={advisoryMode}
              onAdvisoryModeChange={onAdvisoryModeChange}
              onSendMessage={onSendMessage}
              onOpenLocationModal={onOpenLocationModal}
              onSelectView={onSelectView}
              onClose={() => setIsTelemetryDockOpen(false)}
            />
          </div>
        )}
      </div>

      {/* Mobile/Tablet Slide-over Telemetry Drawer */}
      {isTelemetryDockOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end animate-in fade-in duration-200">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setIsTelemetryDockOpen(false)}
          />
          <div className="relative w-84 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-right duration-250">
            <WeatherTelemetryDock
              currentLocation={currentLocation}
              weatherData={weatherData}
              unit={unit}
              theme={theme}
              language={language}
              advisoryMode={advisoryMode}
              onAdvisoryModeChange={onAdvisoryModeChange}
              onSendMessage={(msg) => {
                setIsTelemetryDockOpen(false);
                onSendMessage(msg);
              }}
              onOpenLocationModal={() => {
                setIsTelemetryDockOpen(false);
                onOpenLocationModal();
              }}
              onSelectView={(view) => {
                setIsTelemetryDockOpen(false);
                if (onSelectView) onSelectView(view);
              }}
              onClose={() => setIsTelemetryDockOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Multi-Platform Share Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title={activeShareTitle}
        shareText={activeShareText}
        currentLocation={currentLocation}
        weatherData={weatherData}
        unit={unit}
      />

      {/* Pop-up Weather Answer Fullscreen & Focus Inspector Modal */}
      {activeAnswerModalMessage && (
        <WeatherAnswerModal
          isOpen={!!activeAnswerModalMessage}
          onClose={() => setActiveAnswerModalMessage(null)}
          message={activeAnswerModalMessage}
          location={currentLocation}
          weatherData={weatherData}
          unit={unit}
          theme={theme}
          language={language}
          onShare={(content) => handleShareMessage(content)}
        />
      )}

      {/* Pop-up Meteorological Alert Center Modal */}
      {(() => {
        const latestAiMsg = [...messages].reverse().find((m) => m.role === 'model' || m.role === 'assistant');
        return (
          <WeatherAlertModal
            isOpen={isAlertModalOpen}
            onClose={() => setIsAlertModalOpen(false)}
            location={currentLocation}
            weatherData={weatherData}
            unit={unit}
            theme={theme}
            latestMessageContent={latestAiMsg?.content || ''}
            onOpenRadar={() => {
              if (onSelectView) onSelectView('radar');
              setIsAlertModalOpen(false);
            }}
            onAskAiPrompt={(query) => {
              onSendMessage(query);
              setIsAlertModalOpen(false);
            }}
          />
        );
      })()}
    </div>
  );
};
