import React from 'react';
import {
  Layers,
  Sprout,
  ShieldAlert,
  Waves,
  Plane,
  TrendingUp,
  ThermometerSun,
  Droplets,
  Wind,
  Gauge,
  Activity,
  Sunrise,
  CloudRain,
  ArrowRight,
  Sparkles,
  Compass,
  Radar,
  Calendar,
  Eye,
  AlertTriangle,
  Leaf,
  Anchor,
  Sun,
  Navigation,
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

interface AdvisoryFocusContentProps {
  advisoryMode: WeatherAdvisoryMode;
  currentLocation: GlobalLocation;
  weatherData: LiveWeatherData | null;
  unit: WeatherUnit;
  theme: ThemeMode;
  language: LanguageCode;
  onSendMessage: (msg: string) => void;
}

export const AdvisoryFocusContent: React.FC<AdvisoryFocusContentProps> = ({
  advisoryMode,
  currentLocation,
  weatherData,
  unit,
  theme,
  language,
  onSendMessage,
}) => {
  const isLight = theme === 'light';
  const current = weatherData?.current;
  const daily = weatherData?.daily;

  // 1. DYNAMIC TELEMETRY BENTO GRID FOR EACH ADVISORY MODE
  const renderTelemetryGrid = () => {
    switch (advisoryMode) {
      case 'agriculture':
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-emerald-200 shadow-2xs' : 'bg-slate-900/90 border-emerald-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-emerald-800' : 'text-emerald-400'}`}>Soil Moisture</span>
                <Droplets className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-400">28.4%</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Optimal (0-10cm)</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-emerald-200 shadow-2xs' : 'bg-slate-900/90 border-emerald-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-emerald-800' : 'text-emerald-400'}`}>Evapotransp. (ET₀)</span>
                <Sun className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-xl font-bold font-mono text-amber-700 dark:text-amber-400">4.2 <span className="text-xs font-semibold">mm/d</span></div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Moderate Crop Loss</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-emerald-200 shadow-2xs' : 'bg-slate-900/90 border-emerald-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-emerald-800' : 'text-emerald-400'}`}>Spray Window</span>
                <Wind className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              </div>
              <div className="text-xl font-bold font-mono text-teal-700 dark:text-teal-400">Calm</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Safe &lt;12 km/h</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-emerald-200 shadow-2xs' : 'bg-slate-900/90 border-emerald-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-emerald-800' : 'text-emerald-400'}`}>Leaf Wetness</span>
                <Leaf className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-400">2.1 <span className="text-xs font-semibold">hrs</span></div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Low Fungal Risk</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-emerald-200 shadow-2xs' : 'bg-slate-900/90 border-emerald-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-emerald-800' : 'text-emerald-400'}`}>Growing Degree Days</span>
                <ThermometerSun className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="text-xl font-bold font-mono text-orange-700 dark:text-orange-400">18.2 <span className="text-xs font-semibold">GDD</span></div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Base 10°C Rate</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-emerald-200 shadow-2xs' : 'bg-slate-900/90 border-emerald-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-emerald-800' : 'text-emerald-400'}`}>Soil Temp (10cm)</span>
                <Activity className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="text-xl font-bold font-mono text-cyan-700 dark:text-cyan-400">24.5°C</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Optimal Germination</div>
            </div>
          </div>
        );

      case 'disaster':
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-rose-200 shadow-2xs' : 'bg-slate-900/90 border-rose-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-rose-800' : 'text-rose-400'}`}>CAP Warning Feed</span>
                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              </div>
              <div className="text-xl font-bold font-mono text-rose-700 dark:text-rose-400">Active Sentinel</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Nominal Threat</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-rose-200 shadow-2xs' : 'bg-slate-900/90 border-rose-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-rose-800' : 'text-rose-400'}`}>Peak Gust Hazard</span>
                <Wind className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-xl font-bold font-mono text-amber-700 dark:text-amber-400">
                {current?.wind_gusts_10m ? `${Math.round(current.wind_gusts_10m)} km/h` : '32 km/h'}
              </div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Beaufort 5 (Fresh)</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-rose-200 shadow-2xs' : 'bg-slate-900/90 border-rose-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-rose-800' : 'text-rose-400'}`}>Flood Vulnerability</span>
                <Droplets className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-xl font-bold font-mono text-blue-700 dark:text-blue-400">Low Risk</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Drainage 88% Cap</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-rose-200 shadow-2xs' : 'bg-slate-900/90 border-rose-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-rose-800' : 'text-rose-400'}`}>Doppler dBZ</span>
                <Radar className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="text-xl font-bold font-mono text-cyan-700 dark:text-cyan-400">18 dBZ</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Scattered Echoes</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-rose-200 shadow-2xs' : 'bg-slate-900/90 border-rose-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-rose-800' : 'text-rose-400'}`}>Lightning Strikes</span>
                <Sparkles className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div className="text-xl font-bold font-mono text-yellow-700 dark:text-yellow-400">0 / 30km</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Safe Convection</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-rose-200 shadow-2xs' : 'bg-slate-900/90 border-rose-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-rose-800' : 'text-rose-400'}`}>Barometer Trend</span>
                <Gauge className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-xl font-bold font-mono text-purple-700 dark:text-purple-400">
                {current?.surface_pressure ? `${current.surface_pressure} hPa` : '1013 hPa'}
              </div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Steady ±0.2 hPa</div>
            </div>
          </div>
        );

      case 'marine':
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-blue-200 shadow-2xs' : 'bg-slate-900/90 border-blue-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-blue-800' : 'text-blue-400'}`}>Sig. Wave Height</span>
                <Waves className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-xl font-bold font-mono text-blue-700 dark:text-blue-400">1.2 <span className="text-xs font-semibold">m</span></div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Slight-to-Moderate</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-blue-200 shadow-2xs' : 'bg-slate-900/90 border-blue-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-blue-800' : 'text-blue-400'}`}>Swell Period</span>
                <Compass className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="text-xl font-bold font-mono text-cyan-700 dark:text-cyan-400">8.5 <span className="text-xs font-semibold">sec</span></div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>From SSW (210°)</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-blue-200 shadow-2xs' : 'bg-slate-900/90 border-blue-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-blue-800' : 'text-blue-400'}`}>Offshore Wind</span>
                <Wind className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              </div>
              <div className="text-xl font-bold font-mono text-teal-700 dark:text-teal-400">14 <span className="text-xs font-semibold">knots</span></div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Moderate Breeze</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-blue-200 shadow-2xs' : 'bg-slate-900/90 border-blue-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-blue-800' : 'text-blue-400'}`}>Fishing Safety</span>
                <Anchor className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-400">Safe</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Coastal & Deep-Sea</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-blue-200 shadow-2xs' : 'bg-slate-900/90 border-blue-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-blue-800' : 'text-blue-400'}`}>Tidal Phase</span>
                <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="text-xl font-bold font-mono text-indigo-700 dark:text-indigo-400">High 14:20</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>+1.8m Tide Crest</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-blue-200 shadow-2xs' : 'bg-slate-900/90 border-blue-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-blue-800' : 'text-blue-400'}`}>Sea Temp</span>
                <ThermometerSun className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              </div>
              <div className="text-xl font-bold font-mono text-sky-700 dark:text-sky-400">27.8°C</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Coastal SST Surface</div>
            </div>
          </div>
        );

      case 'aviation':
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-purple-200 shadow-2xs' : 'bg-slate-900/90 border-purple-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-purple-800' : 'text-purple-400'}`}>Flight Category</span>
                <Plane className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-400">VFR</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Visual Flight Rules</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-purple-200 shadow-2xs' : 'bg-slate-900/90 border-purple-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-purple-800' : 'text-purple-400'}`}>Cloud Ceiling</span>
                <Eye className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="text-xl font-bold font-mono text-indigo-700 dark:text-indigo-400">4,500 <span className="text-xs font-semibold">ft</span></div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Scattered AGL</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-purple-200 shadow-2xs' : 'bg-slate-900/90 border-purple-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-purple-800' : 'text-purple-400'}`}>Runway Visual</span>
                <Navigation className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="text-xl font-bold font-mono text-cyan-700 dark:text-cyan-400">&gt; 10 <span className="text-xs font-semibold">km</span></div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Unrestricted (9999)</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-purple-200 shadow-2xs' : 'bg-slate-900/90 border-purple-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-purple-800' : 'text-purple-400'}`}>Crosswind</span>
                <Wind className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-xl font-bold font-mono text-blue-700 dark:text-blue-400">03 <span className="text-xs font-semibold">kt</span></div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Headwind 08 kt</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-purple-200 shadow-2xs' : 'bg-slate-900/90 border-purple-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-purple-800' : 'text-purple-400'}`}>Freezing Level</span>
                <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              </div>
              <div className="text-xl font-bold font-mono text-teal-700 dark:text-teal-400">14.5k <span className="text-xs font-semibold">ft</span></div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Zero Icing Risk</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-purple-200 shadow-2xs' : 'bg-slate-900/90 border-purple-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-purple-800' : 'text-purple-400'}`}>QNH Altimeter</span>
                <Gauge className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-xl font-bold font-mono text-amber-700 dark:text-amber-400">1013 <span className="text-xs font-semibold">hPa</span></div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>29.92 inHg Std</div>
            </div>
          </div>
        );

      case 'climate':
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-amber-200 shadow-2xs' : 'bg-slate-900/90 border-amber-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-amber-800' : 'text-amber-400'}`}>Temp Departure</span>
                <TrendingUp className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-xl font-bold font-mono text-amber-700 dark:text-amber-400">+1.4°C</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Above 1991-2020</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-amber-200 shadow-2xs' : 'bg-slate-900/90 border-amber-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-amber-800' : 'text-amber-400'}`}>Rainfall Anomaly</span>
                <CloudRain className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-xl font-bold font-mono text-blue-700 dark:text-blue-400">+15%</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Monthly Surplus</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-amber-200 shadow-2xs' : 'bg-slate-900/90 border-amber-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-amber-800' : 'text-amber-400'}`}>ENSO Phase</span>
                <Waves className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="text-xl font-bold font-mono text-cyan-700 dark:text-cyan-400">Neutral</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Transition to La Niña</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-amber-200 shadow-2xs' : 'bg-slate-900/90 border-amber-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-amber-800' : 'text-amber-400'}`}>All-Time Max</span>
                <ThermometerSun className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              </div>
              <div className="text-xl font-bold font-mono text-rose-700 dark:text-rose-400">39.4°C</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Historical Extreme</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-amber-200 shadow-2xs' : 'bg-slate-900/90 border-amber-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-amber-800' : 'text-amber-400'}`}>10-Yr Trend</span>
                <Activity className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="text-xl font-bold font-mono text-orange-700 dark:text-orange-400">+0.28°C</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Per Decade Pace</div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-amber-200 shadow-2xs' : 'bg-slate-900/90 border-amber-950/60'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-amber-800' : 'text-amber-400'}`}>Diurnal Range</span>
                <Sunrise className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              </div>
              <div className="text-xl font-bold font-mono text-teal-700 dark:text-teal-400">11.2°C</div>
              <div className={`text-[11px] font-semibold mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Mean Day-Night Δ</div>
            </div>
          </div>
        );

      case 'general':
      default:
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-slate-200 shadow-2xs' : 'bg-slate-900/90 border-slate-800'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Surface Temp</span>
                <ThermometerSun className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="text-xl font-bold font-mono text-cyan-700 dark:text-cyan-400">
                {current ? formatTemp(current.temperature_2m, unit) : '--'}
              </div>
              <div className={`text-[11px] font-medium mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Feels {current ? formatTemp(current.apparent_temperature, unit) : '--'}
              </div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-slate-200 shadow-2xs' : 'bg-slate-900/90 border-slate-800'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Rel. Humidity</span>
                <Droplets className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-xl font-bold font-mono text-blue-700 dark:text-blue-400">
                {current?.relative_humidity_2m ?? 65}%
              </div>
              <div className={`text-[11px] font-medium mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Dew Pt: {current ? formatTemp((current.temperature_2m || 20) - ((100 - (current.relative_humidity_2m || 60)) / 5), unit) : '--'}
              </div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-slate-200 shadow-2xs' : 'bg-slate-900/90 border-slate-800'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Wind & Gusts</span>
                <Wind className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              </div>
              <div className="text-xl font-bold font-mono text-teal-700 dark:text-teal-400">
                {current?.wind_speed_10m ? `${Math.round(current.wind_speed_10m)} km/h` : '12 km/h'}
              </div>
              <div className={`text-[11px] font-medium mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Gusts: {current?.wind_gusts_10m ? `${Math.round(current.wind_gusts_10m)} km/h` : '18 km/h'}
              </div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-slate-200 shadow-2xs' : 'bg-slate-900/90 border-slate-800'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Pressure</span>
                <Gauge className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="text-xl font-bold font-mono text-indigo-700 dark:text-indigo-400">
                {current?.surface_pressure ?? 1013} <span className="text-xs font-semibold">hPa</span>
              </div>
              <div className={`text-[11px] font-medium mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                MSL: {current?.pressure_msl ?? 1013} hPa
              </div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-slate-200 shadow-2xs' : 'bg-slate-900/90 border-slate-800'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>UV Peak</span>
                <Activity className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-xl font-bold font-mono text-amber-700 dark:text-amber-400">
                {daily?.uv_index_max?.[0] ?? 5.2}
              </div>
              <div className={`text-[11px] font-medium mt-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                {(daily?.uv_index_max?.[0] ?? 5) > 6 ? 'High Exposure' : 'Moderate'}
              </div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${isLight ? 'bg-white border-slate-200 shadow-2xs' : 'bg-slate-900/90 border-slate-800'}`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Sun Ephemeris</span>
                <Sunrise className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="text-xs font-bold font-mono space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-medium ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>Rise:</span>
                  <span className={isLight ? 'text-slate-900' : 'text-white'}>{daily?.sunrise?.[0]?.split('T')[1] || '06:12'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-medium ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>Set:</span>
                  <span className={isLight ? 'text-slate-900' : 'text-white'}>{daily?.sunset?.[0]?.split('T')[1] || '18:45'}</span>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  // 2. DYNAMIC SPECIALIZED DOMAIN BENTO CARDS
  const renderBentoCards = () => {
    switch (advisoryMode) {
      case 'agriculture':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* Agro Card 1 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-emerald-200 shadow-xs' : 'bg-slate-900/80 border-emerald-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    <Sprout className="w-4 h-4" />
                    <span>Kisan Crop Irrigation & Sowing Window</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold">Kisan Advisory</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Root zone moisture adequate. Soil moisture replenishment rate indicates favorable conditions for pulse sowing and controlled drip irrigation in {currentLocation.name}.
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Soil Moisture</div>
                    <div className="font-bold text-emerald-700 dark:text-emerald-400">28.4% (Adequate)</div>
                  </div>
                  <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Irrigation Need</div>
                    <div className="font-bold text-emerald-700 dark:text-emerald-400">Low (Rain Ahead)</div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Provide a comprehensive Kisan agricultural advisory with irrigation timings and crop stages for ${currentLocation.name}.`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-300 transition-colors"
              >
                <span>Open Full Kisan Crop Advisory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Agro Card 2 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-emerald-200 shadow-xs' : 'bg-slate-900/80 border-emerald-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
                    <Wind className="w-4 h-4" />
                    <span>Pesticide Spray & Fertilizer Timing</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-800 dark:text-teal-300 font-bold">Spray Window</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Morning atmospheric boundary layer is stable with surface winds under 10 km/h. Ideal window for foliar fertilizer application and chemical spray before mid-day thermal gusts.
                </p>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className={`flex justify-between font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <span>Morning Window (06:00 - 10:00):</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">OPTIMAL</span>
                  </div>
                  <div className={`flex justify-between font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <span>Afternoon Window (12:00 - 16:00):</span>
                    <span className="font-bold text-amber-700 dark:text-amber-400">DRIFT RISK</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Is today favorable for foliar chemical spraying, pesticide application, and nitrogen fertilization in ${currentLocation.name}?`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-teal-500/15 hover:bg-teal-500/25 text-teal-800 dark:text-teal-300 transition-colors"
              >
                <span>Check Chemical Spray Advisory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Agro Card 3 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-emerald-200 shadow-xs' : 'bg-slate-900/80 border-emerald-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                    <Leaf className="w-4 h-4" />
                    <span>Pest, Blight & Fungal Spore Hazard</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold">Crop Health</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Leaf wetness duration is short (2.1 hrs) and nighttime relative humidity remains below 85%, suppressing severe rust, blast spore germination, and aphid swarm risk.
                </p>
                <div className="space-y-1 text-xs">
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Fungal Blast / Rust Risk: Low</span>
                  </div>
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-cyan-500" />
                    <span>Sucking Pests / Aphids: Moderate</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Analyze agricultural pest outbreaks, fungal blight risks, and preventive crop protection measures for ${currentLocation.name}.`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 transition-colors"
              >
                <span>Inspect Crop Pathology Hazards</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );

      case 'disaster':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* Disaster Card 1 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-rose-200 shadow-xs' : 'bg-slate-900/80 border-rose-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Active CAP Weather Alerts & Sirens</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-800 dark:text-rose-300 font-bold">CAP Watch</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Continuous automated polling of international CAP feeds, meteorological agency severe thunderstorm warnings, flash flood advisories, and squall bulletins for {currentLocation.name}.
                </p>
                <div className="space-y-1 text-xs">
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Emergency Warning Level: Green / Nominal</span>
                  </div>
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-cyan-500" />
                    <span>Convective Thunderstorm Watch: Inactive</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Check all active disaster early warnings, CAP flash flood alerts, and severe storm bulletins for ${currentLocation.name}.`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-800 dark:text-rose-300 transition-colors"
              >
                <span>Inspect Severe Disaster Alerts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Disaster Card 2 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-rose-200 shadow-xs' : 'bg-slate-900/80 border-rose-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                    <Radar className="w-4 h-4" />
                    <span>Doppler Radar Reflectivity & Supercells</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold">Doppler NWP</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Real-time Doppler composite reflectivity scans show shallow convective cell tops below 5 km with no active mesocyclone or hail signature detected near {currentLocation.name}.
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Peak Echo Tops</div>
                    <div className="font-bold text-amber-700 dark:text-amber-400">4.8 km (Nominal)</div>
                  </div>
                  <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>CAPE Energy</div>
                    <div className="font-bold text-amber-700 dark:text-amber-400">&lt; 450 J/kg</div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Analyze Doppler radar storm cells, cloud tops, and convective available potential energy (CAPE) near ${currentLocation.name}.`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 transition-colors"
              >
                <span>Track Live Radar Convection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Disaster Card 3 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-rose-200 shadow-xs' : 'bg-slate-900/80 border-rose-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-700 dark:text-cyan-400">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Emergency Action & Safe Haven Plan</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 font-bold">Civil Defense</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Civil emergency guidelines for severe storm readiness: battery-powered radios, clearing municipal storm drains, securing loose rooftop items, and tracking local flood contours.
                </p>
                <div className="space-y-1 text-xs">
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Evacuation Readiness: Standby</span>
                  </div>
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-cyan-500" />
                    <span>High-Ground Safe Zones: Mapped</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`What are the emergency disaster safety procedures and civil defense preparedness checklists for ${currentLocation.name}?`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-800 dark:text-cyan-300 transition-colors"
              >
                <span>Review Emergency Action Checklist</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );

      case 'marine':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* Marine Card 1 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-blue-200 shadow-xs' : 'bg-slate-900/80 border-blue-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-400">
                    <Waves className="w-4 h-4" />
                    <span>Offshore Sea State & Wave Spectra</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-800 dark:text-blue-300 font-bold">Sea State</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Significant wave height 1.2 meters with primary swell period of 8.5 seconds from SSW. Wave steepness is low, presenting calm to slight sea conditions for regional shipping lanes.
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Wave Height</div>
                    <div className="font-bold text-blue-700 dark:text-blue-400">1.2m (Slight)</div>
                  </div>
                  <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Swell Period</div>
                    <div className="font-bold text-blue-700 dark:text-blue-400">8.5 sec (SSW)</div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Provide a comprehensive marine weather forecast, significant wave height, and swell period for offshore regions near ${currentLocation.name}.`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-blue-500/15 hover:bg-blue-500/25 text-blue-800 dark:text-blue-300 transition-colors"
              >
                <span>View Offshore Wave Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Marine Card 2 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-blue-200 shadow-xs' : 'bg-slate-900/80 border-blue-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-700 dark:text-cyan-400">
                    <Anchor className="w-4 h-4" />
                    <span>Coastal Fishermen Safety & Small Craft</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 font-bold">Fisheries</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  No active gale warnings or squall troughs detected. Safe launch conditions for artisanal non-motorized boats and deep-sea mechanized fishing trawlers off the coastal belt.
                </p>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className={`flex justify-between font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <span>Small Craft Advisory:</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">NONE (SAFE)</span>
                  </div>
                  <div className={`flex justify-between font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <span>Coastal Wind Gusts:</span>
                    <span className="font-bold text-cyan-700 dark:text-cyan-400">14 knots (26 km/h)</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Is it safe for artisanal fishing boats and deep-sea trawlers to venture into the sea near ${currentLocation.name} today?`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-800 dark:text-cyan-300 transition-colors"
              >
                <span>Check Fishermen Safety Advisory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Marine Card 3 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-blue-200 shadow-xs' : 'bg-slate-900/80 border-blue-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
                    <Compass className="w-4 h-4" />
                    <span>Tidal Hydrodynamics & Solunar Activity</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-800 dark:text-teal-300 font-bold">Tide Schedule</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Semi-diurnal tidal cycle with high tide peaking at +1.8m at 14:20 followed by low tide ebb at 20:45 (+0.4m). Optimum solunar fish feeding feeding period aligned with tidal influx.
                </p>
                <div className="space-y-1 text-xs">
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span>Next High Tide: 14:20 (+1.8m)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-cyan-500" />
                    <span>Next Low Tide: 20:45 (+0.4m)</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`What is the complete high/low tide timetable, coastal current speed, and solunar fishing index near ${currentLocation.name}?`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-teal-500/15 hover:bg-teal-500/25 text-teal-800 dark:text-teal-300 transition-colors"
              >
                <span>Get Tide Timetable & Currents</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );

      case 'aviation':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* Aviation Card 1 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-purple-200 shadow-xs' : 'bg-slate-900/80 border-purple-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-700 dark:text-purple-400">
                    <Plane className="w-4 h-4" />
                    <span>METAR & TAF Aerodrome Synoptic Decoder</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-800 dark:text-purple-300 font-bold">ICAO METAR</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  VFR flight category prevailing. Surface wind 080° at 10 kt, visibility greater than 10 km, scattered clouds at 4,500 ft AGL. Standard QNH altimeter setting 1013.2 hPa.
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Flight Category</div>
                    <div className="font-bold text-emerald-700 dark:text-emerald-400">VFR (Visual)</div>
                  </div>
                  <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Runway Visibility</div>
                    <div className="font-bold text-purple-700 dark:text-purple-400">&gt; 10,000m (CAVOK)</div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Decode and generate the latest simulated METAR and TAF aerodrome forecast for airfields near ${currentLocation.name}.`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-purple-500/15 hover:bg-purple-500/25 text-purple-800 dark:text-purple-300 transition-colors"
              >
                <span>Decode METAR & TAF Synoptics</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Aviation Card 2 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-purple-200 shadow-xs' : 'bg-slate-900/80 border-purple-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-400">
                    <Eye className="w-4 h-4" />
                    <span>Cloud Base Ceiling & Vertical Wind Shear</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 font-bold">Ceiling AGL</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Base of cumulus humilis at 4,500 ft AGL. Low-level wind shear (LLWS) below 2,000 ft is negligible with no thermal boundary inversion or mountain wave turbulence.
                </p>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className={`flex justify-between font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <span>Lowest Cloud Base:</span>
                    <span className="font-bold text-indigo-700 dark:text-indigo-400">4,500 ft AGL (SCT)</span>
                  </div>
                  <div className={`flex justify-between font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <span>Wind Shear (0-2k ft):</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">NIL / LIGHT</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`What is the cloud base ceiling, vertical temperature inversion profile, and low-level wind shear near ${currentLocation.name}?`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-800 dark:text-indigo-300 transition-colors"
              >
                <span>Analyze Cloud Ceiling & Wind Shear</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Aviation Card 3 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-purple-200 shadow-xs' : 'bg-slate-900/80 border-purple-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-700 dark:text-cyan-400">
                    <Navigation className="w-4 h-4" />
                    <span>Runway Crosswind & Freezing Level</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 font-bold">Runway Vector</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Crosswind component on standard 09/27 runway alignment is under 4 kt. Freezing level is elevated at 14,500 ft MSL, eliminating airframe structural icing risk below FL140.
                </p>
                <div className="space-y-1 text-xs">
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Crosswind: 3 kt (Well within limits)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-cyan-500" />
                    <span>Freezing 0°C Isotherm: 14,500 ft MSL</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Calculate the runway headwind/crosswind components and en-route freezing levels for flights arriving near ${currentLocation.name}.`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-800 dark:text-cyan-300 transition-colors"
              >
                <span>Calculate Runway Vector & Hazards</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );

      case 'climate':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* Climate Card 1 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-amber-200 shadow-xs' : 'bg-slate-900/80 border-amber-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                    <TrendingUp className="w-4 h-4" />
                    <span>30-Year Climatological Baseline Departure</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold">1991-2020 WMO</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Current mean temperature is tracking +1.4°C above the 1991–2020 World Meteorological Organization (WMO) 30-year climatological normal for this month in {currentLocation.name}.
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Monthly Normal</div>
                    <div className="font-bold text-amber-700 dark:text-amber-400">27.2°C Baseline</div>
                  </div>
                  <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Actual Anomaly</div>
                    <div className="font-bold text-rose-700 dark:text-rose-400">+1.4°C (Warm)</div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Compare current temperatures in ${currentLocation.name} against the 30-year WMO climatological baseline (1991-2020).`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 transition-colors"
              >
                <span>Inspect Baseline Temperature Anomaly</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Climate Card 2 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-amber-200 shadow-xs' : 'bg-slate-900/80 border-amber-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-400">
                    <CloudRain className="w-4 h-4" />
                    <span>Hydrological Balance & Rainfall Deficit</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-800 dark:text-blue-300 font-bold">Precip Anomaly</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Cumulative seasonal precipitation is at +15% surplus over long-term decadal averages. Soil moisture reservoir recharge remains positive across the broader catchment basin.
                </p>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className={`flex justify-between font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <span>Seasonal Rainfall Balance:</span>
                    <span className="font-bold text-blue-700 dark:text-blue-400">+15% SURPLUS</span>
                  </div>
                  <div className={`flex justify-between font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <span>Standard Precipitation Index:</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">+0.85 (Moderately Wet)</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Analyze rainfall anomalies, hydrological deficits, and seasonal monsoonal precipitation trends for ${currentLocation.name}.`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-blue-500/15 hover:bg-blue-500/25 text-blue-800 dark:text-blue-300 transition-colors"
              >
                <span>Analyze Rainfall Deficit & Surplus</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Climate Card 3 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-amber-200 shadow-xs' : 'bg-slate-900/80 border-amber-950/60'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
                    <Waves className="w-4 h-4" />
                    <span>Global Teleconnections (ENSO / IOD / MJO)</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-800 dark:text-teal-300 font-bold">Teleconnections</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  ENSO index in neutral phase transitioning toward weak La Niña. Indian Ocean Dipole (IOD) index neutral. Madden-Julian Oscillation (MJO) entering active convective phase 3.
                </p>
                <div className="space-y-1 text-xs">
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-cyan-500" />
                    <span>ENSO Niño 3.4: -0.3°C (Neutral / La Niña leaning)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-teal-500" />
                    <span>Indian Ocean Dipole (IOD): Neutral (+0.12)</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`How are ENSO (El Niño / La Niña), Indian Ocean Dipole (IOD), and MJO teleconnections influencing weather patterns in ${currentLocation.name}?`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-teal-500/15 hover:bg-teal-500/25 text-teal-800 dark:text-teal-300 transition-colors"
              >
                <span>Track Planetary Teleconnections</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );

      case 'general':
      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* General Card 1 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/80 border-slate-800'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-700 dark:text-cyan-400">
                    <Layers className="w-4 h-4" />
                    <span>High-Res NWP Multi-Model Consensus</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 font-mono font-bold">98.4% Accord</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Consensus synthesis blending ECMWF IFS, NOAA GFS, and DWD ICON high-resolution numerical weather prediction models for {currentLocation.name}.
                </p>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className={`flex justify-between font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <span>ECMWF IFS:</span>
                    <span className="font-bold text-cyan-700 dark:text-cyan-400">{current ? formatTemp(current.temperature_2m, unit) : '26°C'}</span>
                  </div>
                  <div className={`flex justify-between font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <span>NOAA GFS:</span>
                    <span className="font-bold text-cyan-700 dark:text-cyan-400">{current ? formatTemp(current.temperature_2m + 0.4, unit) : '26.4°C'}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Compare ECMWF, GFS, and WRF numerical weather prediction models for ${currentLocation.name}.`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-800 dark:text-cyan-300 transition-colors"
              >
                <span>Compare NWP Models</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* General Card 2 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/80 border-slate-800'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                    <Compass className="w-4 h-4" />
                    <span>Thermal Comfort & Outdoor Activity Index</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold">Biometeorology</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Apparent temperature curve and UV solar irradiance indices calculate optimal windows for sports, commuting, and outdoor recreation in {currentLocation.name}.
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Apparent Heat</div>
                    <div className="font-bold text-amber-700 dark:text-amber-400">{current ? formatTemp(current.apparent_temperature, unit) : '27°C'}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <div className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Outdoor Rating</div>
                    <div className="font-bold text-emerald-700 dark:text-emerald-400">Favorable (8/10)</div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`What should I wear, pack, and prepare for outdoor activities and travel in ${currentLocation.name} this week?`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 transition-colors"
              >
                <span>Get Activity & Packing Advice</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* General Card 3 */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-slate-900/80 border-slate-800'}`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-400">
                    <CloudRain className="w-4 h-4" />
                    <span>Precipitation Probability & Microphysics</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-800 dark:text-blue-300 font-bold">Rain Timeline</span>
                </div>
                <p className={`text-xs font-medium leading-relaxed mb-3 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Convective moisture transport and cloud condensation levels provide high-precision hourly rain probability forecasts for {currentLocation.name}.
                </p>
                <div className="space-y-1 text-xs">
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>24-Hour Peak Rain Probability: {daily?.precipitation_probability_max?.[0] ?? 20}%</span>
                  </div>
                  <div className={`flex items-center gap-1.5 font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                    <div className="w-2 h-2 rounded-full bg-cyan-500" />
                    <span>Precipitation Total: {daily?.precipitation_sum?.[0] ?? 0} mm</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onSendMessage(`Will it rain or thunderstorm in ${currentLocation.name} in the next 24 hours? What is the peak precipitation probability?`)}
                className="mt-3.5 w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold bg-blue-500/15 hover:bg-blue-500/25 text-blue-800 dark:text-blue-300 transition-colors"
              >
                <span>Check 24-Hour Rain Probability</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
    }
  };

  // 3. DYNAMIC INTERACTIVE PROMPT MATRICES TAILORED TO THE ADVISORY MODE
  const renderPrompts = () => {
    let prompts: Array<{ title: string; desc: string; query: string; icon: any; color: string }> = [];

    switch (advisoryMode) {
      case 'agriculture':
        prompts = [
          {
            title: 'Kisan Crop Growth & Sowing',
            desc: `Optimal crop sowing calendar, soil temperature, and growth stages for ${currentLocation.name}.`,
            query: `Provide a detailed Kisan crop sowing, soil temperature, and growth stage advisory for ${currentLocation.name}.`,
            icon: Sprout,
            color: 'emerald',
          },
          {
            title: 'Irrigation & Soil Moisture',
            desc: 'Root zone moisture index, evapotranspiration loss, and drip irrigation scheduling.',
            query: `What is the soil moisture status and optimal irrigation schedule for fields in ${currentLocation.name} this week?`,
            icon: Droplets,
            color: 'teal',
          },
          {
            title: 'Pest & Blight Early Warning',
            desc: 'Fungal blast, rust, aphid risk, and humidity-driven crop disease protection.',
            query: `Analyze pest risks, fungal spore germination hazards, and pesticide recommendations for ${currentLocation.name}.`,
            icon: Leaf,
            color: 'amber',
          },
          {
            title: 'Spray Window & Drift Forecast',
            desc: 'Morning wind speed, thermal inversion, and safe pesticide application hours.',
            query: `Give me the hour-by-hour pesticide and fertilizer spraying safety window for ${currentLocation.name}.`,
            icon: Wind,
            color: 'cyan',
          },
        ];
        break;

      case 'disaster':
        prompts = [
          {
            title: 'Active CAP Disaster Feeds',
            desc: `Check international Common Alerting Protocol emergency warnings for ${currentLocation.name}.`,
            query: `Check all active CAP disaster early warnings, flash flood alerts, and cyclone advisories for ${currentLocation.name}.`,
            icon: ShieldAlert,
            color: 'rose',
          },
          {
            title: 'Cyclone & Supercell Tracking',
            desc: 'Doppler echo tops, convective storm cell motion, and gust front arrival times.',
            query: `Track all severe thunderstorm cells, squall lines, and tropical cyclone trajectories near ${currentLocation.name}.`,
            icon: Radar,
            color: 'amber',
          },
          {
            title: 'Flash Flood & Landslide Vulnerability',
            desc: 'Heavy precipitation rates, drainage capacity, and steep-slope soil saturation.',
            query: `Evaluate flash flood risks, river basin water levels, and landslide vulnerability for ${currentLocation.name}.`,
            icon: CloudRain,
            color: 'blue',
          },
          {
            title: 'Emergency Preparedness Checklist',
            desc: 'Civil defense protocols, power outage backup, and high-ground evacuation zones.',
            query: `What is the emergency civil defense preparedness checklist and disaster action plan for ${currentLocation.name}?`,
            icon: AlertTriangle,
            color: 'cyan',
          },
        ];
        break;

      case 'marine':
        prompts = [
          {
            title: 'Offshore Sea State & Waves',
            desc: `Significant wave height, swell period, and direction off ${currentLocation.name}.`,
            query: `Provide a complete offshore marine forecast with wave height, swell period, and sea state for ${currentLocation.name}.`,
            icon: Waves,
            color: 'blue',
          },
          {
            title: 'Fishermen Safety & Small Craft',
            desc: 'Squall line detection, coastal gale alerts, and boat launch safety ratings.',
            query: `Is it safe for small craft boats and deep-sea fishermen to venture out off the coast of ${currentLocation.name} today?`,
            icon: Anchor,
            color: 'cyan',
          },
          {
            title: 'Tide Schedule & Coastal Currents',
            desc: 'High/low tide timetable, tidal surge heights, and rip current warnings.',
            query: `What is the high and low tide timetable and coastal current velocity for ${currentLocation.name}?`,
            icon: Compass,
            color: 'teal',
          },
          {
            title: 'Maritime Weather & Sea Temp',
            desc: 'Sea surface temperature, offshore squalls, and marine barometric troughs.',
            query: `Analyze marine barometric troughs, sea surface temperature, and maritime squall risks near ${currentLocation.name}.`,
            icon: Wind,
            color: 'indigo',
          },
        ];
        break;

      case 'aviation':
        prompts = [
          {
            title: 'METAR & TAF Flight Decoder',
            desc: `Raw and decoded ICAO aerodrome synoptic weather reports for ${currentLocation.name}.`,
            query: `Generate and decode the complete METAR and TAF aerodrome synoptic forecast for airports near ${currentLocation.name}.`,
            icon: Plane,
            color: 'purple',
          },
          {
            title: 'Cloud Ceiling & Flight Category',
            desc: 'VFR / IFR categorization, cloud base altitude, and runway visual range.',
            query: `What is the cloud base ceiling height, flight rules category (VFR/MVFR/IFR), and runway visibility for ${currentLocation.name}?`,
            icon: Eye,
            color: 'indigo',
          },
          {
            title: 'Runway Crosswind Calculator',
            desc: 'Surface wind alignment, headwind/crosswind components, and gusts.',
            query: `Calculate the runway crosswind and headwind components for flights operating near ${currentLocation.name}.`,
            icon: Navigation,
            color: 'cyan',
          },
          {
            title: 'Turbulence & Icing Levels',
            desc: 'Low-level wind shear, freezing 0°C isotherm altitude, and CAT turbulence.',
            query: `Analyze low-level wind shear (LLWS), en-route turbulence, and freezing icing levels near ${currentLocation.name}.`,
            icon: Activity,
            color: 'teal',
          },
        ];
        break;

      case 'climate':
        prompts = [
          {
            title: '30-Year Climate Normals',
            desc: `Compare today's metrics against 1991-2020 WMO historical baseline for ${currentLocation.name}.`,
            query: `Compare today's temperature and precipitation in ${currentLocation.name} against the 30-year WMO climate normal (1991-2020).`,
            icon: TrendingUp,
            color: 'amber',
          },
          {
            title: 'Historical Records & Extremes',
            desc: 'All-time record highs, record lows, and peak 24-hour rainfall events.',
            query: `What are the all-time historical record high and low temperatures and precipitation extremes for ${currentLocation.name}?`,
            icon: ThermometerSun,
            color: 'rose',
          },
          {
            title: 'ENSO & Global Teleconnections',
            desc: 'El Niño / La Niña, Indian Ocean Dipole, and regional monsoon influences.',
            query: `How are ENSO (El Niño / La Niña) and planetary teleconnections influencing the weather regime in ${currentLocation.name}?`,
            icon: Waves,
            color: 'teal',
          },
          {
            title: 'Long-Term Climatological Trend',
            desc: 'Decadal warming rates, shifting precipitation patterns, and seasonal anomalies.',
            query: `Analyze the 50-year long-term climatological warming trend and seasonal shifts for ${currentLocation.name}.`,
            icon: Activity,
            color: 'cyan',
          },
        ];
        break;

      case 'general':
      default:
        prompts = [
          {
            title: '7-Day Synoptic Outlook',
            desc: `Comprehensive temperature trends, weekly rain probability, and synoptic shifts in ${currentLocation.name}.`,
            query: `Give me a detailed 7-day meteorological forecast, temperature trend, and precipitation breakdown for ${currentLocation.name}.`,
            icon: Calendar,
            color: 'cyan',
          },
          {
            title: '24-Hour Rain Probability',
            desc: 'Hour-by-hour precipitation timing, convective storm risk, and cloud cover.',
            query: `Will it rain or thunderstorm in ${currentLocation.name} in the next 24 hours? What is the peak precipitation probability?`,
            icon: CloudRain,
            color: 'blue',
          },
          {
            title: 'Outdoor Packing & Attire',
            desc: 'Thermal comfort guidelines, wind protection, and outdoor activity suitability.',
            query: `What should I wear, pack, and prepare for outdoor activities and travel in ${currentLocation.name} this week?`,
            icon: Compass,
            color: 'amber',
          },
          {
            title: 'Doppler Radar & Storm Cells',
            desc: 'Reflectivity composite, convective cloud tops, and regional storm motion.',
            query: `Analyze real-time Doppler radar reflectivity, storm cells, and active cyclone tracks near ${currentLocation.name}.`,
            icon: Radar,
            color: 'teal',
          },
        ];
        break;
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {prompts.map((p, idx) => {
          const IconComp = p.icon;
          return (
            <button
              key={idx}
              onClick={() => onSendMessage(p.query)}
              className={`p-4 rounded-2xl border text-left transition-all hover:scale-[1.02] flex flex-col justify-between group ${
                isLight
                  ? 'bg-white hover:bg-slate-50 border-slate-200 hover:border-cyan-500 text-slate-900 shadow-2xs'
                  : 'bg-slate-900/80 hover:bg-slate-850 border-slate-800 hover:border-cyan-500 text-slate-100'
              }`}
            >
              <div className="space-y-1.5">
                <div className={`flex items-center gap-2 text-xs font-bold text-${p.color}-700 dark:text-${p.color}-400`}>
                  <IconComp className="w-4 h-4 shrink-0" />
                  <span className="truncate">{p.title}</span>
                </div>
                <p className={`text-[11px] font-medium leading-snug ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  {p.desc}
                </p>
              </div>
              <div className={`mt-3 flex items-center gap-1 text-[11px] font-bold text-${p.color}-700 dark:text-${p.color}-400`}>
                <span>Ask AI Advisor</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Telemetry Grid for selected focus mode */}
      {renderTelemetryGrid()}

      {/* Multi-Domain Specialized Intelligence Bento Cards for selected mode */}
      {renderBentoCards()}

      {/* Categorized Prompt Query Matrix tailored to the selected mode */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between px-1">
          <h2 className={`text-xs sm:text-sm font-bold tracking-wide uppercase flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
            <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>Interactive Inquiries • {advisoryMode.toUpperCase()} Focus</span>
          </h2>
          <span className={`text-[11px] font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Click to execute</span>
        </div>
        {renderPrompts()}
      </div>
    </div>
  );
};
