import React from 'react';
import { Sparkles, Sun, Moon, CloudRain, Zap, Snowflake, CloudFog, Cloud, Wind, Check, X, Globe, Eye } from 'lucide-react';
import { DynamicWeatherType } from './WeatherBackground';
import { ThemeMode } from '../types/weather';

export interface WeatherAtmosphereModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentType: DynamicWeatherType | 'auto';
  onSelectType: (type: DynamicWeatherType | 'auto') => void;
  daytimeOverride: boolean | null;
  onSelectDaytimeOverride: (val: boolean | null) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  activeCityName?: string;
  activeWeatherCodeDesc?: string;
}

interface SceneOption {
  id: DynamicWeatherType | 'auto';
  label: string;
  desc: string;
  icon: React.ReactNode;
  badgeBg: string;
}

export const WeatherAtmosphereModal: React.FC<WeatherAtmosphereModalProps> = ({
  isOpen,
  onClose,
  currentType,
  onSelectType,
  daytimeOverride,
  onSelectDaytimeOverride,
  theme,
  onToggleTheme,
  activeCityName = 'Selected City',
  activeWeatherCodeDesc = 'Clear Sky',
}) => {
  if (!isOpen) return null;

  const isLight = theme === 'light';

  const scenes: SceneOption[] = [
    {
      id: 'auto',
      label: 'Live Real-Time GPS (Auto)',
      desc: `Reflecting live Open-Meteo satellite feed for ${activeCityName} (${activeWeatherCodeDesc})`,
      icon: <Globe className="w-5 h-5 text-cyan-400" />,
      badgeBg: 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300',
    },
    {
      id: 'clear',
      label: 'Clear Skies & Radiant Sun / Stars',
      desc: 'Golden sunbeam flares & sun-dust motes in Day; diamond stars & lunar aura at Night',
      icon: <Sun className="w-5 h-5 text-amber-400" />,
      badgeBg: 'bg-amber-500/20 border-amber-500/40 text-amber-300',
    },
    {
      id: 'rain',
      label: 'Rain & Showers',
      desc: 'Angled high-contrast falling droplets with ground ripple splash rings',
      icon: <CloudRain className="w-5 h-5 text-blue-400" />,
      badgeBg: 'bg-blue-500/20 border-blue-500/40 text-blue-300',
    },
    {
      id: 'thunderstorm',
      label: 'Severe Thunderstorm & Lightning',
      desc: 'Dramatic storm clouds with dynamic full-screen electric lightning flashes & purple vortex',
      icon: <Zap className="w-5 h-5 text-purple-400" />,
      badgeBg: 'bg-purple-500/20 border-purple-500/40 text-purple-300',
    },
    {
      id: 'snow',
      label: 'Winter Snow Blizzard',
      desc: 'Layered crystalline snowflakes with depth physics, drift shadows, and frost mist',
      icon: <Snowflake className="w-5 h-5 text-sky-300" />,
      badgeBg: 'bg-sky-500/20 border-sky-500/40 text-sky-200',
    },
    {
      id: 'cloudy',
      label: 'Overcast & Volumetric Clouds',
      desc: 'Multi-altitude 3D cloud masses drifting smoothly across the horizon',
      icon: <Cloud className="w-5 h-5 text-slate-300" />,
      badgeBg: 'bg-slate-500/20 border-slate-500/40 text-slate-200',
    },
    {
      id: 'fog',
      label: 'Atmospheric Fog & Mist',
      desc: 'Layered horizontal mist haze and low-altitude ground fog banks',
      icon: <CloudFog className="w-5 h-5 text-teal-300" />,
      badgeBg: 'bg-teal-500/20 border-teal-500/40 text-teal-200',
    },
    {
      id: 'windy',
      label: 'High Wind & Squall Streaks',
      desc: 'Aerodynamic wind ribbons and airborne atmospheric velocity particles',
      icon: <Wind className="w-5 h-5 text-emerald-400" />,
      badgeBg: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-all animate-in zoom-in-95 duration-150 ${
          isLight
            ? 'bg-white/95 text-slate-900 border-slate-200 shadow-slate-900/20'
            : 'bg-slate-950/95 text-slate-100 border-slate-800 shadow-black/60'
        }`}
      >
        {/* Header */}
        <div className={`p-4 sm:p-5 border-b flex items-center justify-between ${isLight ? 'border-slate-100 bg-slate-50/50' : 'border-slate-800/80 bg-slate-900/40'}`}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-slate-950 font-bold shadow-md shadow-cyan-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                Atmospheric Background Engine
              </h2>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Active in both Day & Dark modes with live weather or custom scenes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              isLight ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Day / Night & Theme Fast Controls */}
          <div className={`p-3.5 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/70 border-slate-800'}`}>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Illumination & Theme Mode</span>
                </div>
                <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  Background effects dynamically adapt for Day light and Dark themes
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={onToggleTheme}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs ${
                    isLight
                      ? 'bg-amber-100/70 border-amber-300 text-amber-900 hover:bg-amber-100'
                      : 'bg-indigo-950/60 border-indigo-700 text-indigo-200 hover:bg-indigo-900/60'
                  }`}
                >
                  {isLight ? <Sun className="w-3.5 h-3.5 text-amber-600" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
                  <span>{isLight ? 'Day Mode (Light)' : 'Dark Mode'}</span>
                </button>
              </div>
            </div>

            {/* Solar Cycle Override Pills */}
            <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Sun Cycle:</span>
              <button
                onClick={() => onSelectDaytimeOverride(null)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  daytimeOverride === null
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                Auto (GPS)
              </button>
              <button
                onClick={() => onSelectDaytimeOverride(true)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                  daytimeOverride === true
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <Sun className="w-3 h-3" />
                <span>Daytime</span>
              </button>
              <button
                onClick={() => onSelectDaytimeOverride(false)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                  daytimeOverride === false
                    ? 'bg-indigo-500 text-white shadow-sm'
                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <Moon className="w-3 h-3" />
                <span>Nighttime</span>
              </button>
            </div>
          </div>

          {/* Atmospheric Scene Selection List */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Select Background Scene
            </div>
            <div className="grid grid-cols-1 gap-2">
              {scenes.map((scene) => {
                const isSelected = currentType === scene.id;
                return (
                  <button
                    key={scene.id}
                    onClick={() => {
                      onSelectType(scene.id);
                    }}
                    className={`w-full p-3 rounded-2xl border text-left flex items-start justify-between gap-3 transition-all ${
                      isSelected
                        ? 'border-cyan-500 bg-cyan-500/10 shadow-md ring-1 ring-cyan-500/30'
                        : isLight
                        ? 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
                        : 'border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-900 text-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2.5 rounded-xl border shrink-0 ${scene.badgeBg}`}>
                        {scene.icon}
                      </div>
                      <div>
                        <div className="text-xs sm:text-sm font-bold flex items-center gap-2">
                          <span>{scene.label}</span>
                          {scene.id === 'auto' && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                              DEFAULT
                            </span>
                          )}
                        </div>
                        <div className={`text-[11px] mt-0.5 leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                          {scene.desc}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 pt-1">
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center font-bold">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <div className={`w-5 h-5 rounded-full border ${isLight ? 'border-slate-300' : 'border-slate-700'}`} />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={`p-3.5 sm:p-4 border-t flex items-center justify-between ${isLight ? 'border-slate-100 bg-slate-50' : 'border-slate-800/80 bg-slate-900/60'}`}>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {currentType === 'auto' ? (
              <span>Currently synced with <strong>{activeCityName}</strong></span>
            ) : (
              <span>Previewing custom <strong>{currentType.toUpperCase()}</strong> scene</span>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md transition-all active:scale-95"
          >
            Apply & Close
          </button>
        </div>
      </div>
    </div>
  );
};
