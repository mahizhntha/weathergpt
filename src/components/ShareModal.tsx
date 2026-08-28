import React, { useState } from 'react';
import {
  X,
  Copy,
  Check,
  Share2,
  ExternalLink,
  MessageCircle,
  Twitter,
  Linkedin,
  Facebook,
  Mail,
  Send,
  Download,
} from 'lucide-react';
import { GlobalLocation, LiveWeatherData, WeatherUnit } from '../types/weather';
import { formatTemp } from '../services/weatherService';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  shareText: string;
  shareUrl?: string;
  currentLocation?: GlobalLocation;
  weatherData?: LiveWeatherData | null;
  unit?: WeatherUnit;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  title,
  shareText,
  shareUrl,
  currentLocation,
  weatherData,
  unit = 'celsius',
}) => {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  if (!isOpen) return null;

  const appUrl = shareUrl || (typeof window !== 'undefined' ? window.location.href : '');
  const encodedUrl = encodeURIComponent(appUrl);
  const encodedText = encodeURIComponent(
    `${shareText}\n\nLive Weather Forecast & Doppler Radar: `
  );
  const fullShareMessage = `${shareText}\n\n${appUrl}`;

  // Native Web Share API
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: title || 'WeatherGPT Forecast',
          text: shareText,
          url: appUrl,
        });
      } catch (err) {
        // User cancelled or share failed
      }
    } else {
      handleCopy();
    }
  };

  // Copy to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(fullShareMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Download transcript as text file
  const handleDownloadTranscript = () => {
    const blob = new Blob([fullShareMessage], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `weathergpt-forecast-${currentLocation?.name || 'report'}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  // Share Platform Configurations
  const platforms = [
    {
      name: 'WhatsApp',
      icon: '💬',
      bg: 'bg-emerald-500 hover:bg-emerald-600 text-white',
      url: `https://api.whatsapp.com/send?text=${encodeURIComponent(fullShareMessage)}`,
    },
    {
      name: 'Telegram',
      icon: '✈️',
      bg: 'bg-sky-500 hover:bg-sky-600 text-white',
      url: `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(shareText)}`,
    },
    {
      name: 'X (Twitter)',
      icon: '𝕏',
      bg: 'bg-black hover:bg-neutral-800 text-white border border-neutral-700',
      url: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    },
    {
      name: 'LinkedIn',
      icon: '💼',
      bg: 'bg-blue-700 hover:bg-blue-800 text-white',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      name: 'Facebook',
      icon: '👤',
      bg: 'bg-blue-600 hover:bg-blue-700 text-white',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      name: 'Reddit',
      icon: '🌐',
      bg: 'bg-orange-600 hover:bg-orange-700 text-white',
      url: `https://reddit.com/submit?url=${encodedUrl}&title=${encodeURIComponent(title)}`,
    },
    {
      name: 'Email',
      icon: '✉️',
      bg: 'bg-slate-700 hover:bg-slate-800 text-white',
      url: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(fullShareMessage)}`,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#212121] border border-slate-200 dark:border-[#383838] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 dark:border-[#2e2e2e]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white leading-tight">
                Share WeatherGPT Forecast
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Broadcast current forecast & radar analysis to any social app or platform
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Live Preview Card */}
          {currentLocation && (
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#282828] border border-slate-200/80 dark:border-[#383838] flex items-center justify-between">
              <div className="flex items-center gap-2.5 truncate">
                <span className="text-xl">{currentLocation.flag || '📍'}</span>
                <div className="truncate">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {currentLocation.name}, {currentLocation.country}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Live Meteorological Telemetry & Doppler Composite
                  </div>
                </div>
              </div>
              {weatherData?.current && (
                <span className="font-mono font-bold text-sm text-cyan-600 dark:text-cyan-400 px-2 py-0.5 rounded-lg bg-cyan-500/10 shrink-0">
                  {formatTemp(weatherData.current.temperature_2m, unit)}
                </span>
              )}
            </div>
          )}

          {/* Social Platform Grid */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Share to Platforms
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {platforms.map((platform) => (
                <a
                  key={platform.name}
                  href={platform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl text-center transition-transform hover:scale-105 shadow-xs ${platform.bg}`}
                >
                  <span className="text-xl mb-1">{platform.icon}</span>
                  <span className="text-xs font-medium truncate w-full">{platform.name}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Direct Copy Link & Native Share Bar */}
          <div className="space-y-2 pt-2 border-t border-slate-200/80 dark:border-[#2e2e2e]">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Copy Link & Transcript
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#282828] border border-slate-200 dark:border-[#383838] text-xs font-mono text-slate-600 dark:text-slate-300 truncate">
                <span className="truncate">{appUrl}</span>
              </div>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-all shrink-0 shadow-xs"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Bottom Actions: Native System Share & Export */}
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleNativeShare}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-[#383838] hover:bg-slate-50 dark:hover:bg-[#282828] text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors"
              >
                <Send className="w-3.5 h-3.5 text-cyan-500" />
                <span>System Share Sheet</span>
              </button>

              <button
                onClick={handleDownloadTranscript}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-[#383838] hover:bg-slate-50 dark:hover:bg-[#282828] text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors"
              >
                {downloaded ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 text-cyan-500" />
                    <span>Export Text (.txt)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
