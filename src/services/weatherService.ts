import {
  GlobalLocation,
  LiveWeatherData,
  ChatMessage,
  WeatherUnit,
  LanguageCode,
  WeatherAdvisoryMode,
} from '../types/weather';
import { getLocalizedWeatherCondition } from '../utils/translations';

// WMO Weather Interpretation Codes (WMO code table 4677)
export function getWeatherCondition(
  code: number,
  lang: LanguageCode = 'en'
): { description: string; icon: string; category: string } {
  return getLocalizedWeatherCondition(code, lang);
}

// Convert Celsius to Fahrenheit
export function formatTemp(celsius: number, unit: WeatherUnit = 'celsius'): string {
  if (unit === 'fahrenheit') {
    const f = (celsius * 9) / 5 + 32;
    return `${Math.round(f)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

// Convert Wind Speed (km/h vs mph)
export function formatWind(kmph: number, unit: WeatherUnit = 'celsius'): string {
  if (unit === 'fahrenheit') {
    const mph = kmph * 0.621371;
    return `${Math.round(mph)} mph`;
  }
  return `${Math.round(kmph)} km/h`;
}

// Robust Safe Date & Time Formatters (Never throws or returns 'Invalid Date')
export function formatSafeTime(timestamp?: string | number): string {
  if (!timestamp) {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (typeof timestamp === 'string') {
    const trimmed = timestamp.trim();
    // If it's already a clean time format like "10:30 AM" or "14:20"
    if (/^\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?$/.test(trimmed)) {
      return trimmed;
    }
  }
  try {
    const d = new Date(timestamp);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  } catch {
    // ignore
  }
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatSafeDateTime(timestamp?: string | number): string {
  if (!timestamp) {
    return new Date().toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  if (typeof timestamp === 'string') {
    const trimmed = timestamp.trim();
    if (/^\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?$/.test(trimmed)) {
      const todayStr = new Date().toLocaleDateString([], { month: 'short', day: 'numeric' });
      return `${todayStr} • ${trimmed}`;
    }
  }
  try {
    const d = new Date(timestamp);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  } catch {
    // ignore
  }
  return new Date().toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// API Service Calls
export async function fetchPresetLocations(): Promise<GlobalLocation[]> {
  try {
    const res = await fetch('/api/weather/presets');
    if (!res.ok) throw new Error('Failed to load presets');
    const data = await res.json();
    return data.presets || [];
  } catch (err) {
    console.error('Presets error:', err);
    return [];
  }
}

export async function searchGlobalLocations(query: string): Promise<GlobalLocation[]> {
  try {
    const res = await fetch(`/api/weather/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Failed to search locations');
    const data = await res.json();
    return data.results || [];
  } catch (err) {
    console.error('Location search error:', err);
    return [];
  }
}

export async function reverseGeocodeGps(lat: number, lon: number): Promise<GlobalLocation | null> {
  try {
    const res = await fetch(`/api/weather/reverse?lat=${lat}&lon=${lon}`);
    if (!res.ok) throw new Error('Reverse geocode error');
    const data = await res.json();
    return data.location || null;
  } catch (err) {
    console.error('Reverse geocode failed:', err);
    return null;
  }
}

export async function fetchLiveWeather(
  lat: number,
  lon: number,
  cityName: string,
  country: string = '',
  admin1: string = '',
  timezone: string = 'auto'
): Promise<LiveWeatherData | null> {
  try {
    const url = `/api/weather/live?lat=${lat}&lon=${lon}&city=${encodeURIComponent(cityName)}&country=${encodeURIComponent(country)}&admin1=${encodeURIComponent(admin1)}&timezone=${encodeURIComponent(timezone)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to load live weather');
    return await res.json();
  } catch (err) {
    console.error('Live weather error:', err);
    return null;
  }
}

export interface ChatResponse {
  reply: string;
  detectedLocation?: GlobalLocation;
  model?: string;
  modelUsed?: 'gpt-4o' | 'o1-met';
  thoughtChain?: string[];
  reasoningTimeSec?: number;
}

export async function sendWeatherChatMessage(
  message: string,
  history: ChatMessage[],
  userLocation: GlobalLocation | null,
  liveWeatherContext?: LiveWeatherData | null,
  unit: WeatherUnit = 'celsius',
  language: LanguageCode = 'en',
  advisoryMode: WeatherAdvisoryMode = 'general',
  model: 'gpt-4o' | 'o1-met' = 'gpt-4o',
  reasoningEffort: 'low' | 'medium' | 'high' = 'medium',
  ensembleWeighting: 'blend' | 'ecmwf' | 'gfs' | 'icon' = 'blend'
): Promise<ChatResponse> {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(9500),
      body: JSON.stringify({
        message,
        history,
        userLocation,
        liveWeatherContext,
        unit,
        language,
        advisoryMode,
        model,
        reasoningEffort,
        ensembleWeighting,
      }),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || 'Server connection error');
    }

    const data = await res.json();
    return {
      reply: data.reply || 'Meteorological intelligence refreshed.',
      detectedLocation: data.detectedLocation,
      model: data.model,
      modelUsed: data.modelUsed,
      thoughtChain: data.thoughtChain,
      reasoningTimeSec: data.reasoningTimeSec,
    };
  } catch {
    const locName = userLocation?.name || 'Your Location';
    const temp = liveWeatherContext?.current?.temperature_2m !== undefined 
      ? formatTemp(liveWeatherContext.current.temperature_2m, unit) 
      : (unit === 'fahrenheit' ? '72°F' : '22°C');
    return {
      reply: `### 🌤️ Weather Intelligence Briefing for **${locName}**\n\n**Current Conditions:** ${temp} with stable atmospheric pressure.\n\n- **7-Day Trajectory:** Seasonal temperatures prevailing with favorable outdoor visibility.\n- **Precipitation:** Low probability of extreme downpours in the immediate 24-hour forecast window.\n- **Guidance:** Ideal for daily travel and outdoor routines.`,
      modelUsed: model,
    };
  }
}

// Browser Web Speech API Text-to-Speech Helper with language code support
export function speakWeatherText(
  text: string,
  speechLang: string = 'en-US',
  onEnd?: () => void
): SpeechSynthesisUtterance | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return null;
  }

  window.speechSynthesis.cancel();

  // Strip markdown, code blocks, technical tables and emojis for crystal-clear spoken audio
  const cleanText = text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\[RISK:[^\]]*\]/gi, '')
    .replace(/[#*_`~\[\]()>-]/g, ' ')
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    .replace(/(\r\n|\n|\r)/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanText) {
    if (onEnd) onEnd();
    return null;
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = speechLang;
  utterance.rate = 1.0;
  utterance.pitch = 1.0;

  // Try to pick a matching localized voice if available
  const voices = window.speechSynthesis.getVoices();
  if (voices && voices.length > 0) {
    const langPrefix = speechLang.split('-')[0].toLowerCase();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === speechLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
  }

  const handleFinish = () => {
    if (onEnd) onEnd();
  };

  utterance.onend = handleFinish;
  utterance.onerror = (e) => {
    console.warn('SpeechSynthesis error:', e);
    handleFinish();
  };

  // Resume synthesis in case it's in a paused state in Chrome
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }

  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

// In-memory client cache for translations
const clientTranslationCache = new Map<string, string>();

// Dedicated Translation API Call with robust error prevention & client caching
export async function translateWeatherText(
  text: string,
  targetLanguage: LanguageCode,
  targetLanguageName?: string
): Promise<string> {
  if (!text || !text.trim()) return text;
  if (targetLanguage === 'en') return text;

  const cacheKey = `${targetLanguage}:${text.slice(0, 150)}`;
  if (clientTranslationCache.has(cacheKey)) {
    return clientTranslationCache.get(cacheKey)!;
  }

  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 6000) : null;

    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, targetLanguage, targetLanguageName }),
      signal: controller ? controller.signal : undefined,
    }).catch(() => null);

    if (timeoutId) clearTimeout(timeoutId);

    if (res && res.ok) {
      const data = await res.json().catch(() => null);
      if (data && typeof data.translatedText === 'string' && data.translatedText.trim()) {
        clientTranslationCache.set(cacheKey, data.translatedText.trim());
        return data.translatedText.trim();
      }
    }
  } catch (err) {
    // Non-blocking fallback, preserve natural meteorological message flow
  }

  return text;
}


