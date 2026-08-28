import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  X,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Share2,
  Printer,
  Maximize2,
  Minimize2,
  Type,
  MapPin,
  Clock,
  Globe,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import {
  ChatMessage,
  GlobalLocation,
  LiveWeatherData,
  ThemeMode,
  WeatherUnit,
  LanguageCode,
} from '../types/weather';
import { evaluateRiskLevel, cleanMessageContent } from '../utils/riskEvaluator';
import { formatSafeDateTime, translateWeatherText } from '../services/weatherService';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from '../utils/translations';
import { WeatherRiskBadge } from './WeatherRiskBadge';

interface WeatherAnswerModalProps {
  isOpen: boolean;
  onClose: () => void;
  message: ChatMessage | null;
  location: GlobalLocation;
  weatherData?: LiveWeatherData | null;
  unit: WeatherUnit;
  theme?: ThemeMode;
  language?: LanguageCode;
  onShare?: (content: string) => void;
}

export const WeatherAnswerModal: React.FC<WeatherAnswerModalProps> = ({
  isOpen,
  onClose,
  message,
  location,
  weatherData,
  theme = 'light',
  language = 'en',
  onShare,
}) => {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [fontSizeLevel, setFontSizeLevel] = useState<'normal' | 'large' | 'xl'>('normal');
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [targetLang, setTargetLang] = useState<LanguageCode>(language);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);

  const isLight = theme === 'light';

  useEffect(() => {
    // Reset translated state when message changes
    setTranslatedText(null);
    setTargetLang(language);
  }, [message, language]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Cancel speech on modal close
  useEffect(() => {
    if (!isOpen && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [isOpen]);

  if (!isOpen || !message) return null;

  const rawContent = message.content;
  const activeContent = translatedText || rawContent;
  const cleanedContent = cleanMessageContent(activeContent);
  // Evaluate risk level on raw uncleaned active content to accurately capture any metadata tags
  const riskAssessment = evaluateRiskLevel(activeContent, weatherData, location);

  const handleCopy = () => {
    navigator.clipboard.writeText(cleanedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTranslate = async (langCode: LanguageCode) => {
    setTargetLang(langCode);
    setIsLangDropdownOpen(false);
    setIsTranslating(true);
    try {
      const selectedLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);
      const res = await translateWeatherText(rawContent, langCode, selectedLangObj?.name);
      setTranslatedText(res);
    } catch (err) {
      console.error('Translation failed:', err);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const plainText = cleanedContent
      .replace(/[*#_`~[\]]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const selectedLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === targetLang);
    const speechCode = selectedLangObj?.speechCode || 'en-US';

    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.lang = speechCode;
    utterance.rate = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const cycleFontSize = () => {
    setFontSizeLevel((prev) => (prev === 'normal' ? 'large' : prev === 'large' ? 'xl' : 'normal'));
  };

  const fontClass = {
    normal: 'text-sm leading-relaxed',
    large: 'text-base leading-relaxed',
    xl: 'text-lg leading-relaxed',
  }[fontSizeLevel];

  const formattedDateTime = formatSafeDateTime(message.timestamp);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/70 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className={`w-full flex flex-col rounded-3xl border shadow-2xl overflow-hidden transition-all duration-200 ${
          isFullScreen
            ? 'h-[98vh] max-w-[98vw]'
            : 'max-h-[92vh] max-w-4xl'
        } ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/50'
            : 'bg-[#212121] border-[#383838] text-white shadow-black/60'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div
          className={`px-4 sm:px-6 py-3.5 border-b flex items-center justify-between gap-3 shrink-0 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#383838]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-white shrink-0 shadow-xs">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate flex items-center gap-1.5">
                <span>{location.name}</span>
                <span className="text-xs font-normal text-slate-400">
                  {location.country ? `(${location.country})` : ''}
                </span>
              </h2>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1 font-medium">
                  <Clock className="w-3 h-3 text-cyan-500" />
                  {formattedDateTime}
                </span>
                <span>•</span>
                <span className="truncate">WeatherGPT Meteorological Pop-up Inspector</span>
              </div>
            </div>
          </div>

          {/* Action Tools */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Translate Button Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                title="Translate meteorological response"
                disabled={isTranslating}
                className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  translatedText
                    ? 'bg-cyan-500 text-white border-cyan-400'
                    : isLight
                    ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                    : 'bg-[#333333] hover:bg-[#3d3d3d] border-[#454545] text-slate-200'
                }`}
              >
                {isTranslating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Globe className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline text-[11px]">
                  {translatedText ? 'Translated' : 'Translate'}
                </span>
              </button>

              {/* Language Selection Popover */}
              {isLangDropdownOpen && (
                <div
                  className={`absolute right-0 top-full mt-1.5 w-60 max-h-72 overflow-y-auto p-1.5 rounded-2xl border shadow-2xl z-50 animate-in fade-in-50 zoom-in-95 ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/60'
                      : 'bg-[#2b2b2b] border-[#424242] text-white shadow-black/80'
                  }`}
                >
                  <div className="text-[10px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider">
                    Select Target Language
                  </div>
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => handleTranslate(l.code)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors ${
                        targetLang === l.code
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
                        <span className="text-[10px] text-slate-400 truncate font-normal">
                          ({l.name.split('(')[0]})
                        </span>
                      </div>
                      {targetLang === l.code && <Check className="w-3.5 h-3.5 text-cyan-500" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Revert Translation Button */}
            {translatedText && (
              <button
                onClick={() => setTranslatedText(null)}
                title="Show original version"
                className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-colors ${
                  isLight
                    ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'
                    : 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-500/40 text-amber-300'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden md:inline text-[10px]">Original</span>
              </button>
            )}

            {/* Font Size Adjuster */}
            <button
              onClick={cycleFontSize}
              title={`Adjust reading font size (Current: ${fontSizeLevel})`}
              aria-label="Text Size"
              className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                isLight
                  ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                  : 'bg-[#333333] hover:bg-[#3d3d3d] border-[#454545] text-slate-200'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[10px] text-slate-500 dark:text-slate-400 font-medium">Text:</span>
              <span className="uppercase text-[10px] font-bold">{fontSizeLevel}</span>
            </button>

            {/* Read Aloud */}
            <button
              onClick={handleSpeak}
              title={isSpeaking ? 'Stop speech' : 'Read answer aloud'}
              className={`p-2 rounded-xl border text-xs font-semibold transition-colors ${
                isSpeaking
                  ? 'bg-cyan-500 text-white border-cyan-400'
                  : isLight
                  ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                  : 'bg-[#333333] hover:bg-[#3d3d3d] border-[#454545] text-slate-200'
              }`}
            >
              {isSpeaking ? (
                <VolumeX className="w-3.5 h-3.5 animate-pulse" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Copy */}
            <button
              onClick={handleCopy}
              title="Copy to clipboard"
              className={`p-2 rounded-xl border text-xs font-semibold transition-colors ${
                isLight
                  ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                  : 'bg-[#333333] hover:bg-[#3d3d3d] border-[#454545] text-slate-200'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            {/* Share */}
            {onShare && (
              <button
                onClick={() => onShare(cleanedContent)}
                title="Share meteorological report"
                className={`p-2 rounded-xl border text-xs font-semibold transition-colors ${
                  isLight
                    ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                    : 'bg-[#333333] hover:bg-[#3d3d3d] border-[#454545] text-slate-200'
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Print */}
            <button
              onClick={handlePrint}
              title="Print briefing"
              className={`hidden sm:flex p-2 rounded-xl border text-xs font-semibold transition-colors ${
                isLight
                  ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                  : 'bg-[#333333] hover:bg-[#3d3d3d] border-[#454545] text-slate-200'
              }`}
            >
              <Printer className="w-3.5 h-3.5" />
            </button>

            {/* Full Screen Toggle */}
            <button
              onClick={() => setIsFullScreen(!isFullScreen)}
              title={isFullScreen ? 'Exit full screen' : 'Expand full screen'}
              className={`hidden md:flex p-2 rounded-xl border text-xs font-semibold transition-colors ${
                isLight
                  ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                  : 'bg-[#333333] hover:bg-[#3d3d3d] border-[#454545] text-slate-200'
              }`}
            >
              {isFullScreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              title="Close Pop-up (Esc)"
              className={`p-2 rounded-xl transition-colors ${
                isLight ? 'hover:bg-slate-200 text-slate-600' : 'hover:bg-white/10 text-slate-300'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* Active Translation Indicator Banner */}
          {translatedText && (
            <div className="flex items-center justify-between px-3.5 py-2 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-800 dark:text-cyan-300 text-xs">
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 shrink-0 text-cyan-500" />
                <span>
                  Translated into{' '}
                  <strong className="font-semibold">
                    {SUPPORTED_LANGUAGES.find((l) => l.code === targetLang)?.nativeName || targetLang}
                  </strong>
                </span>
              </div>
              <button
                onClick={() => setTranslatedText(null)}
                className="underline hover:no-underline font-medium text-[11px]"
              >
                View Original
              </button>
            </div>
          )}

          {/* Prominent Risk Level Assessment Banner */}
          <WeatherRiskBadge assessment={riskAssessment} theme={theme} />

          {/* Clean Markdown Meteorological Report */}
          <div
            className={`prose max-w-none ${fontClass} ${
              isLight
                ? 'prose-slate text-slate-800 prose-headings:text-slate-900 prose-headings:font-bold prose-headings:mb-2 prose-headings:mt-4 prose-p:my-2.5 prose-ul:my-2 prose-li:my-1 prose-strong:text-cyan-800'
                : 'prose-invert text-slate-200 prose-headings:text-white prose-headings:font-bold prose-headings:mb-2 prose-headings:mt-4 prose-p:my-2.5 prose-ul:my-2 prose-li:my-1 prose-strong:text-cyan-300'
            }`}
          >
            <ReactMarkdown>{cleanedContent}</ReactMarkdown>
          </div>
        </div>

        {/* Footer info bar */}
        <div
          className={`px-4 sm:px-6 py-2.5 border-t text-[11px] flex items-center justify-between text-slate-400 shrink-0 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#383838]'
          }`}
        >
          <span>WeatherGPT Meteorological Intelligence & Decision Engine</span>
          <span className="font-mono">Real-time Model Synthesis</span>
        </div>
      </div>
    </div>
  );
};
