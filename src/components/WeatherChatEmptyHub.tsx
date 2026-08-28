import React from 'react';
import {
  Radar,
  BarChart3,
  Calendar,
  CloudRain,
  MapPin,
} from 'lucide-react';
import {
  GlobalLocation,
  LiveWeatherData,
  WeatherUnit,
  ThemeMode,
  LanguageCode,
  WeatherAdvisoryMode,
} from '../types/weather';
import { formatTemp } from '../services/weatherService';
import { TRANSLATIONS, getLocalizedWeatherCondition } from '../utils/translations';
import { WeatherIcon } from './WeatherIcon';
import { AdvisoryFocusContent } from './AdvisoryFocusContent';

interface WeatherChatEmptyHubProps {
  currentLocation: GlobalLocation;
  weatherData: LiveWeatherData | null;
  unit: WeatherUnit;
  theme: ThemeMode;
  language: LanguageCode;
  advisoryMode: WeatherAdvisoryMode;
  onAdvisoryModeChange?: (mode: WeatherAdvisoryMode) => void;
  onSendMessage: (msg: string) => void;
  onOpenLocationModal: () => void;
  onSelectView?: (view: 'chat' | 'dashboard' | 'radar') => void;
}

export const WeatherChatEmptyHub: React.FC<WeatherChatEmptyHubProps> = ({
  currentLocation,
  weatherData,
  unit,
  theme,
  language,
  advisoryMode,
  onAdvisoryModeChange,
  onSendMessage,
  onOpenLocationModal,
  onSelectView,
}) => {
  const isLight = theme === 'light';
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const current = weatherData?.current;
  const hourly = weatherData?.hourly;

  const condition = current
    ? getLocalizedWeatherCondition(current.weather_code, language)
    : null;

  // Next 12 hours slice for synoptic micro-bar
  const next12Hours = hourly?.time
    ? hourly.time.slice(0, 12).map((timeStr, idx) => {
        const date = new Date(timeStr);
        const hourLabel = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
        return {
          time: hourLabel,
          temp: hourly.temperature_2m?.[idx] ?? 0,
          code: hourly.weather_code?.[idx] ?? 0,
          pop: hourly.precipitation_probability?.[idx] ?? 0,
          wind: hourly.wind_speed_10m?.[idx] ?? 0,
        };
      })
    : [];

  const advisoryModesList: Array<{ mode: WeatherAdvisoryMode; icon: string; label: string; desc: string }> = [
    { mode: 'general', icon: '🌍', label: t.generalForecast || 'General Forecast', desc: 'Synoptic NWP & Biometeorology' },
    { mode: 'agriculture', icon: '🌾', label: t.agricultureAdvisory || 'Agrometeorology (Kisan)', desc: 'Soil moisture, irrigation & pest windows' },
    { mode: 'disaster', icon: '🚨', label: t.disasterAlerts || 'Disaster Alerts (CAP)', desc: 'Severe storm, flash flood & emergency alerts' },
    { mode: 'marine', icon: '⚓', label: t.marineFisheries || 'Marine & Fisheries', desc: 'Offshore wave spectra, tides & squalls' },
    { mode: 'aviation', icon: '✈️', label: t.aviationAirfield || 'Aviation & Airfield', desc: 'ICAO METAR, TAF, cloud ceilings & crosswinds' },
    { mode: 'climate', icon: '🌡️', label: t.climateNormals || 'Climate Normals', desc: 'WMO 30-yr baselines & decadal anomalies' },
  ];

  const activeFocusItem = advisoryModesList.find((m) => m.mode === advisoryMode) || advisoryModesList[0];

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Top Hero Section: Dynamic Weather-Adaptive Atmospheric Scenery & High-Contrast Daylight Banner */}
      <div
        className={`weather-card-graded flex flex-col lg:flex-row lg:items-center justify-between gap-5 p-6 sm:p-7 rounded-3xl border transition-all shadow-sm relative overflow-hidden ${
          isLight
            ? condition?.category === 'thunderstorm'
              ? 'bg-gradient-to-r from-indigo-100/95 via-purple-100/80 to-blue-100/90 border-indigo-200/90 shadow-indigo-100/50'
              : condition?.category === 'rain'
              ? 'bg-gradient-to-r from-cyan-100/95 via-blue-100/85 to-slate-100/90 border-cyan-200/90 shadow-cyan-100/50'
              : condition?.category === 'snow'
              ? 'bg-gradient-to-r from-blue-100/95 via-cyan-50/90 to-slate-100/90 border-blue-200/90 shadow-blue-100/50'
              : condition?.category === 'cloudy'
              ? 'bg-gradient-to-r from-slate-100/95 via-sky-100/80 to-cyan-50/95 border-slate-200/90 shadow-slate-100/50'
              : condition?.category === 'fog'
              ? 'bg-gradient-to-r from-slate-100/90 via-teal-50/80 to-slate-200/80 border-slate-200/90 shadow-slate-100/50'
              : 'bg-gradient-to-r from-sky-100/95 via-amber-50/85 to-blue-100/90 border-sky-200/90 shadow-sky-100/50'
            : 'bg-gradient-to-r from-slate-900/95 via-slate-900 to-cyan-950/40 border-slate-800'
        }`}
      >
        {/* Ambient Atmospheric Scenery Overlay Elements */}
        {isLight && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-12 -right-12 w-80 h-80 rounded-full bg-gradient-to-br from-cyan-300/20 via-amber-300/15 to-transparent blur-3xl" />
            <div className="absolute -bottom-10 left-1/3 w-64 h-64 rounded-full bg-gradient-to-tr from-blue-200/25 to-transparent blur-2xl" />
          </div>
        )}

        <div className="space-y-2.5 z-10 max-w-2xl">
          {/* Location Identification Tag */}
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
              isLight
                ? 'bg-white/90 text-cyan-900 border-cyan-300/80 shadow-2xs'
                : 'bg-slate-950/80 text-cyan-300 border-cyan-800/80'
            }`}>
              <MapPin className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>Location: {currentLocation.name}{currentLocation.admin1 ? `, ${currentLocation.admin1}` : ''} ({currentLocation.country})</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20 shrink-0">
              <WeatherIcon
                code={current?.weather_code ?? 0}
                isDay={current?.is_day ?? 1}
                className="w-6 h-6"
              />
            </div>
            <div>
              <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {t.welcomeTitle(currentLocation.name)}
              </h1>
            </div>
          </div>

          {/* High-contrast crisp subtitle */}
          <p className={`text-xs sm:text-sm font-semibold leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
            {t.welcomeSubtitle}
          </p>
        </div>

        {/* Location & Quick Actions Ribbon */}
        <div className="flex flex-wrap items-center gap-2.5 z-10 shrink-0">
          <button
            onClick={onOpenLocationModal}
            title={`Change active location: Current is ${currentLocation.name}`}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-bold transition-all shadow-xs hover:scale-[1.02] ${
              isLight
                ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-900 shadow-slate-200/60'
                : 'bg-slate-900 hover:bg-slate-850 border-slate-700 text-slate-100'
            }`}
          >
            <span className="text-base">{currentLocation.flag || '📍'}</span>
            <span className={`font-black text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {currentLocation.name || 'Select Location'}
            </span>
            {current && (
              <span className={`font-mono font-extrabold border-l pl-2 ${isLight ? 'text-cyan-800 border-slate-300' : 'text-cyan-400 border-slate-700'}`}>
                {formatTemp(current.temperature_2m, unit)} • {condition?.description}
              </span>
            )}
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
              isLight
                ? 'text-cyan-800 bg-cyan-50 border-cyan-200'
                : 'text-cyan-300 bg-cyan-950/60 border-cyan-800'
            }`}>
              Change
            </span>
          </button>

          {onSelectView && (
            <>
              <button
                onClick={() => onSelectView('dashboard')}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border text-xs font-bold transition-all hover:scale-[1.02] shadow-xs ${
                  isLight
                    ? 'bg-white/90 hover:bg-white border-slate-300/80 text-slate-800 hover:text-cyan-700'
                    : 'bg-slate-900 hover:bg-slate-850 border-slate-700 text-slate-200 hover:text-cyan-400'
                }`}
              >
                <BarChart3 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span className="hidden sm:inline">{t.viewDashboard}</span>
              </button>

              <button
                onClick={() => onSelectView('radar')}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border text-xs font-bold transition-all hover:scale-[1.02] shadow-xs ${
                  isLight
                    ? 'bg-white/90 hover:bg-white border-slate-300/80 text-slate-800 hover:text-cyan-700'
                    : 'bg-slate-900 hover:bg-slate-850 border-slate-700 text-slate-200 hover:text-cyan-400'
                }`}
              >
                <Radar className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span className="hidden sm:inline">{t.viewRadar}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 24-Hour / 12-Hour Synoptic Micro-Bar (Scrollable Hourly Forecast for Active Location) */}
      {next12Hours.length > 0 && (
        <div
          className={`weather-card-graded p-4 sm:p-5 rounded-3xl border transition-all ${
            isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/80 border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
              <h2 className={`text-xs sm:text-sm font-black tracking-wide ${isLight ? 'text-slate-900' : 'text-white'}`}>
                12-Hour Synoptic Hourly Projection • GPS ({currentLocation.lat.toFixed(2)}°, {currentLocation.lon.toFixed(2)}°)
              </h2>
            </div>
            <span className={`text-[11px] font-bold shrink-0 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>High-Res NWP Model</span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2 overflow-x-auto pb-1 scrollbar-thin">
            {next12Hours.map((h, i) => (
              <button
                key={i}
                onClick={() =>
                  onSendMessage(
                    `Give me the precise forecast conditions for ${h.time} in ${currentLocation.name}.`
                  )
                }
                className={`p-2.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-between gap-1.5 hover:scale-[1.04] ${
                  isLight
                    ? 'bg-slate-50 hover:bg-cyan-50 border-slate-200 hover:border-cyan-400 text-slate-900 shadow-2xs'
                    : 'bg-slate-950/60 hover:bg-cyan-950/40 border-slate-800 hover:border-cyan-800 text-slate-100'
                }`}
              >
                <span className={`text-[10px] font-bold whitespace-nowrap ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>{h.time}</span>
                <WeatherIcon code={h.code} isDay={1} className="w-5 h-5 my-0.5" />
                <span className="text-xs font-bold font-mono text-cyan-700 dark:text-cyan-400">
                  {formatTemp(h.temp, unit)}
                </span>
                <span className="text-[9px] text-blue-600 dark:text-blue-400 font-bold flex items-center gap-0.5">
                  <CloudRain className="w-2.5 h-2.5 inline" />
                  {h.pop}%
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Advisory Domain Quick Switch Bar (All 6 Specialized Modes - Below 12-Hour Projection) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs font-black uppercase tracking-wider ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {t.advisoryFocus || 'Advisory Focus'}:
            </span>
            <span className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              • Active: {activeFocusItem.icon} {activeFocusItem.label} ({activeFocusItem.desc})
            </span>
          </div>
        </div>

        {onAdvisoryModeChange && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {advisoryModesList.map((item) => {
              const isActive = advisoryMode === item.mode;
              return (
                <button
                  key={item.mode}
                  onClick={() => onAdvisoryModeChange(item.mode)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl text-center transition-all hover:scale-[1.02] border ${
                    isActive
                      ? isLight
                        ? 'bg-cyan-700 text-white font-black shadow-sm border-cyan-700 ring-2 ring-cyan-500/20'
                        : 'bg-cyan-500 text-slate-950 font-black shadow-sm border-cyan-500 ring-2 ring-cyan-400/30'
                      : isLight
                      ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800 font-bold shadow-2xs'
                      : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-200 font-semibold'
                  }`}
                >
                  <span className="text-xl mb-1">{item.icon}</span>
                  <span className="text-xs leading-snug break-words">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Dynamic Content for the Selected Advisory Focus (Telemetry Grid + Bento Cards + Inquiries) */}
      <AdvisoryFocusContent
        advisoryMode={advisoryMode}
        currentLocation={currentLocation}
        weatherData={weatherData}
        unit={unit}
        theme={theme}
        language={language}
        onSendMessage={onSendMessage}
      />
    </div>
  );
};
