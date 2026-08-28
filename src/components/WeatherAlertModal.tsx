import React, { useEffect } from 'react';
import {
  X,
  AlertOctagon,
  AlertTriangle,
  ShieldCheck,
  Radar,
  CloudRain,
  Wind,
  Thermometer,
  Bell,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import {
  GlobalLocation,
  LiveWeatherData,
  ThemeMode,
  WeatherUnit,
} from '../types/weather';
import { evaluateRiskLevel } from '../utils/riskEvaluator';
import { WeatherRiskBadge } from './WeatherRiskBadge';

interface WeatherAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: GlobalLocation;
  weatherData?: LiveWeatherData | null;
  unit: WeatherUnit;
  theme?: ThemeMode;
  latestMessageContent?: string;
  onOpenRadar?: () => void;
  onAskAiPrompt?: (prompt: string) => void;
}

export const WeatherAlertModal: React.FC<WeatherAlertModalProps> = ({
  isOpen,
  onClose,
  location,
  weatherData,
  theme = 'light',
  latestMessageContent = '',
  onOpenRadar,
  onAskAiPrompt,
}) => {
  const isLight = theme === 'light';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cur = weatherData?.current;
  const precip = cur?.precipitation ?? 0;
  const wind = cur?.wind_speed_10m ?? 12;
  const temp = cur?.temperature_2m ?? 22;
  const assessment = evaluateRiskLevel(latestMessageContent || '', weatherData, location);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/75 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-3xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[92vh] ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/50'
            : 'bg-[#212121] border-[#383838] text-white shadow-black/60'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0 ${
            assessment.level === 'very_risk'
              ? isLight
                ? 'bg-rose-50 border-rose-200 text-rose-950'
                : 'bg-rose-950/40 border-rose-900/50 text-rose-100'
              : assessment.level === 'risk'
              ? isLight
                ? 'bg-orange-50 border-orange-200 text-orange-950'
                : 'bg-orange-950/40 border-orange-900/50 text-orange-100'
              : assessment.level === 'moderate'
              ? isLight
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-amber-950/40 border-amber-900/50 text-amber-100'
              : isLight
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-emerald-950/40 border-emerald-900/50 text-emerald-100'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-xs ${
                assessment.level === 'very_risk'
                  ? 'bg-rose-600'
                  : assessment.level === 'risk'
                  ? 'bg-orange-500'
                  : assessment.level === 'moderate'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-emerald-600'
              }`}
            >
              {assessment.level === 'very_risk' ? (
                <AlertOctagon className="w-5 h-5" />
              ) : assessment.level === 'risk' ? (
                <AlertTriangle className="w-5 h-5" />
              ) : assessment.level === 'moderate' ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold">
                  Meteorological Alerts & Hazard Center
                </h2>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {location.name}, {location.country}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              isLight ? 'hover:bg-slate-200 text-slate-600' : 'hover:bg-white/10 text-slate-300'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Risk Level Badge Matrix */}
          <WeatherRiskBadge assessment={assessment} theme={theme} />

          {/* Current Threat Breakdown */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Atmospheric Threat Metrics
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Rain & Flood */}
              <div
                className={`p-3.5 rounded-2xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#2a2a2a] border-[#383838]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <CloudRain className="w-4 h-4 text-cyan-500" />
                    <span>Precipitation</span>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      precip > 15
                        ? 'bg-rose-500/20 text-rose-400'
                        : precip > 2
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {precip > 15 ? 'Very Risk' : precip > 2 ? 'Moderate' : 'Normal'}
                  </span>
                </div>
                <div className="text-lg font-bold">
                  {precip} <span className="text-xs font-normal text-slate-400">mm/h</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {precip > 0 ? 'Active rain gauge telemetry' : 'No flood accumulation observed'}
                </div>
              </div>

              {/* Wind & Gusts */}
              <div
                className={`p-3.5 rounded-2xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#2a2a2a] border-[#383838]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <Wind className="w-4 h-4 text-blue-500" />
                    <span>Wind & Gusts</span>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      wind > 55
                        ? 'bg-rose-500/20 text-rose-400'
                        : wind > 30
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {wind > 55 ? 'High Risk' : wind > 30 ? 'Moderate' : 'Normal'}
                  </span>
                </div>
                <div className="text-lg font-bold">
                  {Math.round(wind)} <span className="text-xs font-normal text-slate-400">km/h</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {wind > 40 ? 'Gale caution for high-profile vehicles' : 'Nominal surface wind field'}
                </div>
              </div>

              {/* Thermal Comfort */}
              <div
                className={`p-3.5 rounded-2xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#2a2a2a] border-[#383838]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <Thermometer className="w-4 h-4 text-amber-500" />
                    <span>Temperature</span>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      temp > 38 || temp < -10
                        ? 'bg-rose-500/20 text-rose-400'
                        : temp > 32 || temp < 0
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {temp > 38 || temp < -10 ? 'Elevated Risk' : 'Normal'}
                  </span>
                </div>
                <div className="text-lg font-bold">
                  {Math.round(temp)}°C
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {temp > 32 ? 'Hydration & sun protection needed' : 'Equilibrium comfort band'}
                </div>
              </div>
            </div>
          </div>

          {/* Actionable Safety Protocol & Decision Checklist */}
          <div
            className={`p-4 rounded-2xl border ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#383838]'
            }`}
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Actionable Disaster & Safety Protocols
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Travel & Commute:</strong>{' '}
                  {assessment.level === 'very_risk'
                    ? 'Cease all non-essential transit. Avoid low-lying underpasses and coastal roads.'
                    : assessment.level === 'risk'
                    ? 'Allow extra commuting time, drive with headlights on during showers, and monitor live road status.'
                    : 'Clear transit conditions across arterial highways and aviation corridors.'}
                </span>
              </div>

              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Agro & Construction:</strong>{' '}
                  {assessment.level === 'very_risk'
                    ? 'Secure loose outdoor machinery, halt crane operations, and ensure field drainage channels are open.'
                    : 'Optimal window for irrigation management, sowing, and standard outdoor construction.'}
                </span>
              </div>

              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Marine & Coastal:</strong>{' '}
                  {assessment.level === 'very_risk' || assessment.level === 'risk'
                    ? 'Small craft advisory active. Fishermen are advised not to venture into deep sea areas.'
                    : 'Calm swell and gentle sea breeze suitable for standard coastal navigation.'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick AI Consultation Shortcuts */}
          {onAskAiPrompt && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Instant AI Disaster & Advisory Queries
              </h3>
              <div className="flex flex-wrap gap-2">
                {[
                  `Give me a complete disaster safety briefing for ${location.name}`,
                  `What is the flash flood and storm risk in ${location.name} today?`,
                  `Provide agricultural irrigation and crop heat advice for ${location.name}`,
                  `Show marine wave height and coastal squall forecast for ${location.name}`,
                ].map((promptText, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      onAskAiPrompt(promptText);
                      onClose();
                    }}
                    className={`text-xs px-3 py-2 rounded-xl border text-left transition-colors flex items-center gap-1.5 ${
                      isLight
                        ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-800'
                        : 'bg-[#2a2a2a] hover:bg-[#333333] border-[#3d3d3d] text-slate-200'
                    }`}
                  >
                    <span>{promptText}</span>
                    <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className={`px-5 py-3 border-t flex items-center justify-between gap-3 shrink-0 ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#383838]'
          }`}
        >
          {onOpenRadar && (
            <button
              onClick={() => {
                onOpenRadar();
                onClose();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Radar className="w-4 h-4" />
              <span>Inspect Live Doppler Radar</span>
            </button>
          )}

          <button
            onClick={onClose}
            className={`px-4 py-1.5 rounded-xl border text-xs font-semibold ml-auto transition-colors ${
              isLight
                ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-700'
                : 'bg-[#333333] hover:bg-[#3d3d3d] border-[#454545] text-slate-200'
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
