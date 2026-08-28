import React from 'react';
import {
  ThermometerSun,
  Wind,
  Gauge,
  Sunrise,
  Radar,
  BarChart3,
  Calendar,
  X,
  Activity,
} from 'lucide-react';
import {
  GlobalLocation,
  LiveWeatherData,
  WeatherUnit,
  ThemeMode,
  LanguageCode,
  WeatherAdvisoryMode,
} from '../types/weather';
import { formatTemp, formatWind } from '../services/weatherService';
import { TRANSLATIONS, getLocalizedWeatherCondition } from '../utils/translations';
import { WeatherIcon } from './WeatherIcon';

interface WeatherTelemetryDockProps {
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
  onClose?: () => void;
}

export const WeatherTelemetryDock: React.FC<WeatherTelemetryDockProps> = ({
  currentLocation,
  weatherData,
  unit,
  theme,
  language,
  onOpenLocationModal,
  onSelectView,
  onClose,
}) => {
  const isLight = theme === 'light';
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const current = weatherData?.current;
  const daily = weatherData?.daily;

  const condition = current
    ? getLocalizedWeatherCondition(current.weather_code, language)
    : null;

  return (
    <aside
      className={`w-80 2xl:w-96 h-full flex flex-col shrink-0 border-l overflow-y-auto p-4 space-y-4 transition-colors z-10 ${
        isLight
          ? 'bg-slate-50 border-slate-200 text-slate-900'
          : 'bg-[#1e1e1e] border-[#2e2e2e] text-slate-100'
      }`}
    >
      {/* Dock Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-500" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {t.liveTelemetryDock}
          </span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            title={t.collapseDock}
            className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors ${
              isLight ? 'hover:bg-slate-200/60' : 'hover:bg-white/10'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Active City Overview Card */}
      <div
        className={`p-3.5 rounded-2xl border transition-colors relative overflow-hidden ${
          isLight
            ? 'bg-white border-slate-200/90 shadow-2xs'
            : 'bg-[#242424] border-[#333333]'
        }`}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <span>{currentLocation.flag || '📍'}</span>
              <span className="truncate max-w-[130px]">{currentLocation.name}</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {currentLocation.admin1 || currentLocation.country}
            </div>
          </div>
          <button
            onClick={onOpenLocationModal}
            className="text-[10px] text-cyan-600 dark:text-cyan-400 hover:underline font-semibold"
          >
            {t.changeCity}
          </button>
        </div>

        {current && (
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-[#2f2f2f]">
            <div className="flex items-center gap-2">
              <WeatherIcon
                code={current.weather_code}
                isDay={current.is_day}
                className="w-8 h-8 text-cyan-500"
              />
              <div>
                <div className="text-2xl font-bold font-mono text-cyan-600 dark:text-cyan-400 leading-none">
                  {formatTemp(current.temperature_2m, unit)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {condition?.description}
                </div>
              </div>
            </div>
            <div className="text-right text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <div>{t.feelsLike} {formatTemp(current.apparent_temperature, unit)}</div>
              <div>{current.relative_humidity_2m}% RH</div>
            </div>
          </div>
        )}
      </div>

      {/* Live Atmospheric Gauge Matrix */}
      {current && (
        <div className="grid grid-cols-2 gap-2">
          {/* Barometric Pressure */}
          <div
            className={`p-2.5 rounded-xl border text-xs ${
              isLight ? 'bg-white border-slate-200/80' : 'bg-[#242424] border-[#333333]'
            }`}
          >
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[10px] uppercase font-semibold">{t.atmPressure}</span>
              <Gauge className="w-3.5 h-3.5 text-indigo-500" />
            </div>
            <div className="font-bold font-mono text-indigo-600 dark:text-indigo-400 text-sm">
              {current.surface_pressure} <span className="text-[10px] font-normal">hPa</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">MSL {current.pressure_msl}</div>
          </div>

          {/* Wind Speed & Gusts */}
          <div
            className={`p-2.5 rounded-xl border text-xs ${
              isLight ? 'bg-white border-slate-200/80' : 'bg-[#242424] border-[#333333]'
            }`}
          >
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[10px] uppercase font-semibold">{t.windSpeed}</span>
              <Wind className="w-3.5 h-3.5 text-teal-500" />
            </div>
            <div className="font-bold font-mono text-teal-600 dark:text-teal-400 text-sm">
              {formatWind(current.wind_speed_10m, unit)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5 truncate">
              {t.gustsUpTo(formatWind(current.wind_gusts_10m, unit))}
            </div>
          </div>

          {/* UV Peak Exposure */}
          <div
            className={`p-2.5 rounded-xl border text-xs ${
              isLight ? 'bg-white border-slate-200/80' : 'bg-[#242424] border-[#333333]'
            }`}
          >
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[10px] uppercase font-semibold">{t.uvPeak}</span>
              <ThermometerSun className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <div className="font-bold font-mono text-amber-600 dark:text-amber-400 text-sm">
              {daily?.uv_index_max?.[0] ?? 5.2}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              {(daily?.uv_index_max?.[0] ?? 5) > 6 ? t.highExposure : t.moderateExposure}
            </div>
          </div>

          {/* Ephemeris Sunrise & Sunset */}
          <div
            className={`p-2.5 rounded-xl border text-xs ${
              isLight ? 'bg-white border-slate-200/80' : 'bg-[#242424] border-[#333333]'
            }`}
          >
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-[10px] uppercase font-semibold">{t.ephemeris}</span>
              <Sunrise className="w-3.5 h-3.5 text-orange-500" />
            </div>
            <div className="text-[11px] font-mono text-slate-700 dark:text-slate-300">
              <div>↑ {daily?.sunrise?.[0]?.split('T')[1] || '06:12'}</div>
              <div>↓ {daily?.sunset?.[0]?.split('T')[1] || '18:45'}</div>
            </div>
          </div>
        </div>
      )}

      {/* 7-Day Synoptic Mini Forecast Curve */}
      {daily?.time && (
        <div
          className={`p-3 rounded-2xl border space-y-2 text-xs ${
            isLight ? 'bg-white border-slate-200/80 shadow-2xs' : 'bg-[#242424] border-[#333333]'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-cyan-500" />
              <span>{t.synopticTrajectory7Day}</span>
            </span>
            <span className="text-[10px] text-slate-400">NWP</span>
          </div>

          <div className="space-y-1.5">
            {daily.time.slice(0, 5).map((dateStr, idx) => {
              const dayDate = new Date(dateStr);
              const dayName = idx === 0 ? t.today : idx === 1 ? t.tomorrow : dayDate.toLocaleDateString(language, { weekday: 'short' });
              const maxT = daily.temperature_2m_max?.[idx] ?? 0;
              const minT = daily.temperature_2m_min?.[idx] ?? 0;
              const pop = daily.precipitation_probability_max?.[idx] ?? 0;
              const code = daily.weather_code?.[idx] ?? 0;

              return (
                <div
                  key={dateStr}
                  className="flex items-center justify-between py-1 text-[11px] border-b border-slate-100 dark:border-[#2f2f2f] last:border-0"
                >
                  <span className="w-14 font-medium text-slate-600 dark:text-slate-400 truncate">{dayName}</span>
                  <WeatherIcon code={code} isDay={1} className="w-4 h-4 mx-1" />
                  <span className="text-[10px] text-blue-500 font-semibold w-8 text-right">
                    {pop > 0 ? `${pop}%` : '-'}
                  </span>
                  <div className="font-mono text-right w-20 text-[11px]">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatTemp(maxT, unit)}
                    </span>{' '}
                    <span className="text-slate-400">
                      {formatTemp(minT, unit)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Launch Radar & Dashboard */}
      {onSelectView && (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => onSelectView('radar')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-800'
                : 'bg-[#2b2b2b] hover:bg-[#383838] border-[#3d3d3d] text-slate-200'
            }`}
          >
            <Radar className="w-3.5 h-3.5 text-cyan-500" />
            <span>{t.viewRadar}</span>
          </button>

          <button
            onClick={() => onSelectView('dashboard')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-800'
                : 'bg-[#2b2b2b] hover:bg-[#383838] border-[#3d3d3d] text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-cyan-500" />
            <span>{t.viewDashboard}</span>
          </button>
        </div>
      )}
    </aside>
  );
};
