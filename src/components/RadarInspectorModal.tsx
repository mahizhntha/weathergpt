import React from 'react';
import {
  X,
  Wind,
  Droplets,
  Gauge,
  Thermometer,
  Zap,
  Navigation,
  Compass,
  AlertTriangle,
  Sparkles,
  MapPin,
  Clock,
  ShieldCheck,
  Radio,
  Layers,
} from 'lucide-react';
import { ActiveStormSystem, GlobalLocation, LiveWeatherData, ThemeMode, WeatherUnit } from '../types/weather';
import { formatTemp, formatWind } from '../services/weatherService';

export type RadarProbeType = 'storm' | 'probe' | 'waypoint';

export interface RadarProbeData {
  type: RadarProbeType;
  storm?: ActiveStormSystem;
  lat: number;
  lon: number;
  locationName?: string;
  locationObject?: GlobalLocation;
  liveData?: LiveWeatherData | null;
  temp?: number;
  humidity?: number;
  pressure?: number;
  precipitation?: number;
  windSpeed?: number;
  windGusts?: number;
  windDirection?: number;
  waypointInfo?: {
    time: string;
    stage: string;
    windKmh: number;
  };
}

interface RadarInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: RadarProbeData | null;
  theme: ThemeMode;
  unit?: WeatherUnit;
  onAskAi?: (prompt: string, targetLoc?: GlobalLocation, liveContext?: LiveWeatherData | null) => void;
  onSelectLocation?: (loc: GlobalLocation) => void;
}

export const RadarInspectorModal: React.FC<RadarInspectorModalProps> = ({
  isOpen,
  onClose,
  data,
  theme,
  unit = 'celsius',
  onAskAi,
  onSelectLocation,
}) => {
  if (!isOpen || !data) return null;

  const isLight = theme === 'light';

  // 1. STORM TYPE INSPECTOR
  if (data.type === 'storm' && data.storm) {
    const storm = data.storm;
    const catColor =
      storm.category === 'Cat 5'
        ? 'bg-rose-500 text-white'
        : storm.category === 'Cat 4'
        ? 'bg-orange-500 text-white'
        : storm.category === 'Cat 3'
        ? 'bg-amber-500 text-slate-950 font-bold'
        : 'bg-blue-500 text-white';

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in-50">
        <div
          className={`w-full max-w-lg rounded-3xl border p-5 sm:p-6 shadow-2xl space-y-4 animate-in zoom-in-95 ${
            isLight
              ? 'bg-white border-slate-200 text-slate-900 shadow-slate-400/40'
              : 'bg-[#1e1e1e] border-[#383838] text-white shadow-black/80'
          }`}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b pb-3 border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-2xl shadow-md">
                🌀
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold tracking-tight">{storm.name}</h2>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${catColor}`}>
                    {storm.category}
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  {storm.type} • {storm.basin} Basin • {storm.status}
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Key Meteorological Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className={`p-3 rounded-2xl border text-center ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#3a3a3a]'}`}>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Max Winds</div>
              <div className="text-base font-bold text-rose-500 font-mono mt-0.5">
                {formatWind(storm.maxWindKmh, unit)}
              </div>
            </div>

            <div className={`p-3 rounded-2xl border text-center ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#3a3a3a]'}`}>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Peak Gusts</div>
              <div className="text-base font-bold text-orange-500 font-mono mt-0.5">
                {formatWind(storm.gustsKmh, unit)}
              </div>
            </div>

            <div className={`p-3 rounded-2xl border text-center ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#3a3a3a]'}`}>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Core Pressure</div>
              <div className="text-base font-bold text-cyan-400 font-mono mt-0.5">
                {storm.pressureHpa} hPa
              </div>
            </div>

            <div className={`p-3 rounded-2xl border text-center ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#3a3a3a]'}`}>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Forward Speed</div>
              <div className="text-base font-bold text-emerald-400 font-mono mt-0.5">
                {storm.movementSpeedKmh} km/h
              </div>
            </div>
          </div>

          {/* Storm Overview Summary */}
          <div className={`p-3.5 rounded-2xl border text-xs leading-relaxed ${isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-[#242424] border-[#333333] text-slate-300'}`}>
            <div className="font-bold text-[11px] text-cyan-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5" />
              Synoptic Telemetry & Forward Vector
            </div>
            <p>{storm.summary}</p>
            <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Bearing: {storm.movementDir}</span>
              <span>Eye Coordinates: {storm.lat.toFixed(2)}°N, {storm.lon.toFixed(2)}°E</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3 pt-1">
            {onSelectLocation && (
              <button
                onClick={() => {
                  const stormLoc: GlobalLocation = {
                    name: `${storm.name} Eye`,
                    country: storm.basin,
                    lat: storm.lat,
                    lon: storm.lon,
                    flag: '🌀',
                  };
                  onSelectLocation(stormLoc);
                  onClose();
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                  isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800' : 'bg-[#2a2a2a] hover:bg-[#333] border-white/10 text-white'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>Set as Active Target</span>
              </button>
            )}

            {onAskAi && (
              <button
                onClick={() => {
                  const stormLoc: GlobalLocation = {
                    name: `${storm.name} Eye`,
                    country: storm.basin,
                    lat: storm.lat,
                    lon: storm.lon,
                    flag: '🌀',
                  };
                  onAskAi(
                    `Perform deep synoptic trajectory and risk analysis for ${storm.name} (${storm.category}, winds ${storm.maxWindKmh} km/h, central pressure ${storm.pressureHpa} hPa in ${storm.basin}). Provide emergency evacuation recommendations, storm surge estimates, and landfall timeline.`,
                    stormLoc
                  );
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-lg flex items-center gap-1.5 transition-all active:scale-95"
              >
                <Sparkles className="w-4 h-4" />
                <span>Ask AI Synoptic Briefing</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2. COORDINATE PROBE TYPE INSPECTOR
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in-50">
      <div
        className={`w-full max-w-md rounded-3xl border p-5 shadow-2xl space-y-4 animate-in zoom-in-95 ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-400/40'
            : 'bg-[#1e1e1e] border-[#383838] text-white shadow-black/80'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Navigation className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight">Doppler Radar Probe</h2>
              <div className="text-[11px] font-mono text-slate-400">
                {data.lat.toFixed(3)}°N, {data.lon.toFixed(3)}°E
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Probed Atmospheric Telemetry */}
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className={`p-3 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#3a3a3a]'}`}>
            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase font-semibold">
              <Thermometer className="w-3.5 h-3.5 text-rose-400" />
              <span>Surface Temperature</span>
            </div>
            <div className="text-base font-bold font-mono mt-1 text-slate-900 dark:text-white">
              {data.temp !== undefined ? formatTemp(data.temp, unit) : '22°C'}
            </div>
          </div>

          <div className={`p-3 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#3a3a3a]'}`}>
            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase font-semibold">
              <Droplets className="w-3.5 h-3.5 text-blue-400" />
              <span>Relative Humidity</span>
            </div>
            <div className="text-base font-bold font-mono mt-1 text-slate-900 dark:text-white">
              {data.humidity !== undefined ? `${data.humidity}%` : '65%'}
            </div>
          </div>

          <div className={`p-3 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#3a3a3a]'}`}>
            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase font-semibold">
              <Wind className="w-3.5 h-3.5 text-cyan-400" />
              <span>Wind Velocity</span>
            </div>
            <div className="text-base font-bold font-mono mt-1 text-slate-900 dark:text-white">
              {data.windSpeed !== undefined ? formatWind(data.windSpeed, unit) : '14 km/h'}
            </div>
          </div>

          <div className={`p-3 rounded-2xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#282828] border-[#3a3a3a]'}`}>
            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase font-semibold">
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
              <span>Surface Pressure</span>
            </div>
            <div className="text-base font-bold font-mono mt-1 text-slate-900 dark:text-white">
              {data.pressure !== undefined ? `${Math.round(data.pressure)} hPa` : '1013 hPa'}
            </div>
          </div>
        </div>

        {/* Rain Rate / Estimated Echo */}
        <div className={`p-3 rounded-2xl border flex items-center justify-between text-xs ${isLight ? 'bg-cyan-50/60 border-cyan-200' : 'bg-cyan-950/30 border-cyan-800'}`}>
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-500" />
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">Reflectivity Status</div>
              <div className="text-[10px] text-slate-400">
                {data.precipitation && data.precipitation > 0
                  ? `Precipitation detected (${data.precipitation} mm/h)`
                  : 'Clear / No convective hail core'}
              </div>
            </div>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
            {data.precipitation && data.precipitation > 2 ? 'Active Echo ⚡' : 'Clear Scan 🟢'}
          </span>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2.5 pt-1">
          {onSelectLocation && (
            <button
              onClick={() => {
                const targetLoc: GlobalLocation = data.locationObject || {
                  name: data.locationName || `Point (${data.lat.toFixed(2)}°, ${data.lon.toFixed(2)}°)`,
                  country: 'Radar Point',
                  lat: data.lat,
                  lon: data.lon,
                  flag: '🎯',
                };
                onSelectLocation(targetLoc);
                onClose();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800' : 'bg-[#2a2a2a] hover:bg-[#333] border-white/10 text-white'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>Set as Active Location</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              Close
            </button>

            {onAskAi && (
              <button
                onClick={() => {
                  const targetLoc: GlobalLocation = data.locationObject || {
                    name: data.locationName || `Coordinate (${data.lat.toFixed(2)}°, ${data.lon.toFixed(2)}°)`,
                    country: 'Radar Point',
                    lat: data.lat,
                    lon: data.lon,
                    flag: '🎯',
                  };
                  const placeLabel = data.locationName || `coordinate (${data.lat.toFixed(2)}°, ${data.lon.toFixed(2)}°)`;
                  onAskAi(
                    `Provide a detailed meteorological breakdown and Doppler radar analysis for ${placeLabel} (coordinates: ${data.lat.toFixed(3)}°N, ${data.lon.toFixed(3)}°E): current temperature ${data.temp !== undefined ? formatTemp(data.temp, unit) : '22°C'}, humidity ${data.humidity ?? 65}%, surface pressure ${data.pressure ? Math.round(data.pressure) : 1013} hPa, wind ${data.windSpeed !== undefined ? formatWind(data.windSpeed, unit) : '12 km/h'}, precipitation ${data.precipitation ?? 0} mm/h. Analyze radar reflectivity, convective storm risks, and 24-hour weather forecast.`,
                    targetLoc,
                    data.liveData
                  );
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-lg flex items-center gap-1.5 transition-all active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI About this Point</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
