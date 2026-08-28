import React, { useMemo } from 'react';
import { LiveWeatherData, ThemeMode } from '../types/weather';

export interface WeatherBackgroundProps {
  weatherData?: LiveWeatherData | null;
  theme?: ThemeMode;
  weatherCode?: number;
  isDay?: boolean;
  windSpeed?: number;
  precipitation?: number;
  overrideType?: DynamicWeatherType | 'auto';
  overrideDaytime?: boolean | null;
  className?: string;
}

export type DynamicWeatherType =
  | 'thunderstorm'
  | 'rain'
  | 'snow'
  | 'fog'
  | 'cloudy'
  | 'windy'
  | 'clear';

export const WeatherBackground: React.FC<WeatherBackgroundProps> = ({
  weatherData,
  theme = 'dark',
  weatherCode: propWeatherCode,
  isDay: propIsDay,
  windSpeed: propWindSpeed,
  precipitation: propPrecipitation,
  overrideType = 'auto',
  overrideDaytime = null,
  className = '',
}) => {
  const isLight = theme === 'light';

  // Extract condition parameters from weatherData or props
  const code = propWeatherCode ?? weatherData?.current?.weather_code ?? 0;
  const isDaytime =
    overrideDaytime !== null
      ? overrideDaytime
      : propIsDay ?? (weatherData?.current?.is_day === 1 || weatherData?.current?.is_day === undefined);
  const wind = propWindSpeed ?? weatherData?.current?.wind_speed_10m ?? 10;
  const precip = propPrecipitation ?? weatherData?.current?.precipitation ?? 0;

  // Determine dynamic weather category
  const weatherType = useMemo<DynamicWeatherType>(() => {
    if (overrideType && overrideType !== 'auto') {
      return overrideType;
    }
    // 1. Thunderstorm (WMO 95, 96, 99)
    if ([95, 96, 99].includes(code)) return 'thunderstorm';
    // 2. Snow / Sleet (WMO 71, 73, 75, 77, 85, 86)
    if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
    // 3. Rain / Drizzle / Showers (WMO 51-67, 80-82) or measurable precipitation (> 0.1 mm)
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code) || precip > 0.1) return 'rain';
    // 4. Fog / Mist (WMO 45, 48)
    if ([45, 48].includes(code)) return 'fog';
    // 5. Overcast / Cloudy (WMO 1, 2, 3)
    if ([1, 2, 3].includes(code)) return 'cloudy';
    // 6. High Wind Squalls (> 32 km/h)
    if (wind > 32) return 'windy';
    // 7. Clear / Sunny
    return 'clear';
  }, [overrideType, code, precip, wind]);

  // Rain Drops Generator (54 multi-angle randomized high-visibility droplets)
  const raindrops = useMemo(() => {
    return Array.from({ length: 54 }).map((_, i) => ({
      id: i,
      left: `${(i * 1.85 + (i % 7) * 0.3).toFixed(1)}%`,
      delay: `${((i * 0.05) % 1.5).toFixed(2)}s`,
      duration: `${(0.45 + ((i % 5) * 0.07)).toFixed(2)}s`,
      opacity: (0.65 + ((i % 4) * 0.1)).toFixed(2),
      length: `${24 + (i % 6) * 6}px`,
      width: i % 6 === 0 ? '2.5px' : '2px',
    }));
  }, []);

  // Ground Rain Splashes Generator
  const rainSplashes = useMemo(() => {
    return Array.from({ length: 16 }).map((_, i) => ({
      id: i,
      left: `${(i * 6.25 + 2).toFixed(1)}%`,
      delay: `${(i * 0.12).toFixed(2)}s`,
      duration: `${(0.75 + (i % 3) * 0.2).toFixed(2)}s`,
      size: `${16 + (i % 4) * 8}px`,
    }));
  }, []);

  // Snowflakes Generator (44 multi-depth high-contrast snowflakes)
  const snowflakes = useMemo(() => {
    return Array.from({ length: 44 }).map((_, i) => ({
      id: i,
      left: `${(i * 2.27 + (i % 5) * 0.4).toFixed(1)}%`,
      delay: `${((i * 0.18) % 4.2).toFixed(2)}s`,
      duration: `${(3.0 + ((i % 6) * 0.5)).toFixed(2)}s`,
      size: `${4.5 + (i % 5) * 2.2}px`,
      opacity: (0.75 + (i % 4) * 0.08).toFixed(2),
      blur: i % 4 === 0 ? 'blur(0.5px)' : 'none',
      drift: `${-15 + (i % 5) * 8}px`,
    }));
  }, []);

  // Stars / Sunbeam Celestial Particles (32 high-contrast particles)
  const celestialParticles = useMemo(() => {
    return Array.from({ length: 32 }).map((_, i) => ({
      id: i,
      top: `${(3 + (i * 3.1) % 90).toFixed(1)}%`,
      left: `${(2 + (i * 3.7) % 96).toFixed(1)}%`,
      size: `${5 + (i % 4) * 3.5}px`,
      delay: `${((i * 0.2) % 3.8).toFixed(2)}s`,
      duration: `${(2.8 + (i % 3) * 1.2).toFixed(2)}s`,
      opacity: (0.6 + (i % 4) * 0.12).toFixed(2),
    }));
  }, []);

  // Wind streaks generator
  const windStreaks = useMemo(() => {
    return Array.from({ length: 14 }).map((_, i) => ({
      id: i,
      top: `${(8 + i * 6.8).toFixed(1)}%`,
      delay: `${(i * 0.45).toFixed(2)}s`,
      duration: `${(2.6 + (i % 3) * 0.6).toFixed(2)}s`,
      length: `${140 + (i % 4) * 70}px`,
      thickness: `${1.5 + (i % 2) * 1}px`,
    }));
  }, []);

  return (
    <div
      aria-hidden="true"
      data-weather-type={weatherType}
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden select-none transition-all duration-1000 ${className}`}
    >
      {/* 1. Dynamic Background Atmospheric Color Gradients */}
      <div
        className={`absolute inset-0 transition-colors duration-1000 ${
          weatherType === 'thunderstorm'
            ? isLight
              ? 'bg-gradient-to-b from-indigo-200/70 via-slate-200/60 to-purple-100/50'
              : 'bg-gradient-to-b from-purple-950/60 via-slate-900/70 to-indigo-950/50'
            : weatherType === 'rain'
            ? isLight
              ? 'bg-gradient-to-b from-sky-200/70 via-blue-100/60 to-slate-100/50'
              : 'bg-gradient-to-b from-cyan-950/50 via-blue-950/50 to-slate-950/60'
            : weatherType === 'snow'
            ? isLight
              ? 'bg-gradient-to-b from-blue-200/60 via-cyan-100/50 to-slate-100/60'
              : 'bg-gradient-to-b from-slate-900/60 via-cyan-950/40 to-slate-950/70'
            : weatherType === 'fog'
            ? isLight
              ? 'bg-gradient-to-b from-slate-200/80 via-sky-100/60 to-slate-100/70'
              : 'bg-slate-900/70'
            : weatherType === 'cloudy'
            ? isLight
              ? 'bg-gradient-to-b from-sky-200/75 via-slate-200/60 to-slate-100/50'
              : 'bg-gradient-to-b from-slate-900/60 via-slate-950/70 to-slate-900/50'
            : isDaytime
            ? isLight
              ? 'bg-gradient-to-tr from-sky-300/40 via-blue-100/35 to-amber-100/45'
              : 'bg-gradient-to-tr from-amber-950/30 via-cyan-950/30 to-slate-950/50'
            : isLight
            ? 'bg-gradient-to-tr from-indigo-200/60 via-sky-100/40 to-slate-100/50'
            : 'bg-gradient-to-tr from-indigo-950/50 via-slate-950/60 to-blue-950/40'
        }`}
      />

      {/* 2. RAIN & DRIZZLE ANIMATION OVERLAY (High-Contrast & Beautiful in Day & Night) */}
      {(weatherType === 'rain' || weatherType === 'thunderstorm') && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Rain Streaks */}
          {raindrops.map((drop) => (
            <div
              key={`rain-${drop.id}`}
              className={`absolute top-[-50px] rounded-full animate-rainfall ${
                isLight
                  ? 'bg-gradient-to-b from-blue-500/50 via-cyan-600/85 to-blue-700 shadow-2xs shadow-blue-400/40'
                  : 'bg-gradient-to-b from-cyan-300/40 via-cyan-400/90 to-blue-300 shadow-2xs shadow-cyan-300/60'
              }`}
              style={{
                left: drop.left,
                width: drop.width,
                height: drop.length,
                opacity: Number(drop.opacity),
                animationDelay: drop.delay,
                animationDuration: drop.duration,
              }}
            />
          ))}

          {/* Bottom Rain Splashes & Ripples */}
          <div className="absolute bottom-0 inset-x-0 h-20 overflow-hidden pointer-events-none">
            {rainSplashes.map((splash) => (
              <div
                key={`splash-${splash.id}`}
                className={`absolute bottom-2 rounded-full animate-ping ${
                  isLight
                    ? 'border-2 border-cyan-600/60 bg-cyan-400/20'
                    : 'border-2 border-cyan-300/70 bg-cyan-400/30'
                }`}
                style={{
                  left: splash.left,
                  width: splash.size,
                  height: `calc(${splash.size} / 2.5)`,
                  animationDelay: splash.delay,
                  animationDuration: splash.duration,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* 3. THUNDERSTORM LIGHTNING OVERLAY */}
      {weatherType === 'thunderstorm' && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Strobe Lightning Flash (Vivid in both day and night) */}
          <div
            className={`absolute inset-0 animate-lightning-flash mix-blend-screen pointer-events-none ${
              isLight ? 'bg-indigo-300/60' : 'bg-cyan-100/50'
            }`}
          />
          {/* Thunder Cloud Glow Vortex */}
          <div
            className="absolute top-0 right-1/4 w-[650px] h-[380px] rounded-full blur-[90px] animate-lightning-flash"
            style={{
              background: isLight
                ? 'radial-gradient(circle, rgba(147, 51, 234, 0.45) 0%, rgba(59, 130, 246, 0.25) 60%, transparent 100%)'
                : 'radial-gradient(circle, rgba(168, 85, 247, 0.55) 0%, rgba(6, 182, 212, 0.3) 60%, transparent 100%)',
              animationDelay: '0.8s',
            }}
          />
        </div>
      )}

      {/* 4. SNOW & SLEET ANIMATION OVERLAY (Crystalline contrast visible in light & dark) */}
      {weatherType === 'snow' && (
        <div className="absolute inset-0 pointer-events-none">
          {snowflakes.map((flake) => (
            <div
              key={`snow-${flake.id}`}
              className={`absolute top-[-30px] rounded-full animate-snowfall ${
                isLight
                  ? 'bg-white border border-sky-400/60 shadow-sm shadow-blue-500/30'
                  : 'bg-white border border-cyan-300/40 shadow-sm shadow-cyan-300/60'
              }`}
              style={{
                left: flake.left,
                width: flake.size,
                height: flake.size,
                opacity: Number(flake.opacity),
                filter: flake.blur,
                animationDelay: flake.delay,
                animationDuration: flake.duration,
              }}
            />
          ))}
          {/* Frost Mist Vignette at bottom */}
          <div
            className={`absolute bottom-0 inset-x-0 h-36 pointer-events-none ${
              isLight
                ? 'bg-gradient-to-t from-blue-200/50 via-cyan-100/30 to-transparent'
                : 'bg-gradient-to-t from-cyan-950/40 via-slate-900/20 to-transparent'
            }`}
          />
        </div>
      )}

      {/* 5. VOLUMETRIC CLOUDS & FOG OVERLAY */}
      {(weatherType === 'cloudy' || weatherType === 'fog' || weatherType === 'rain' || weatherType === 'thunderstorm') && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Cloud Layer 1: Left-to-Right Slow Drift */}
          <div
            className={`absolute -top-10 -left-20 w-[140%] h-[400px] rounded-full blur-[70px] animate-drift-cloud transition-colors ${
              isLight ? 'bg-sky-300/45 opacity-65' : 'bg-slate-700/40 opacity-55'
            }`}
            style={{ animationDuration: '40s' }}
          />

          {/* Cloud Layer 2: Right-to-Left Slow Drift */}
          <div
            className={`absolute top-16 -right-20 w-[130%] h-[340px] rounded-full blur-[65px] animate-drift-cloud-reverse transition-colors ${
              isLight ? 'bg-cyan-200/55 opacity-60' : 'bg-cyan-900/30 opacity-50'
            }`}
            style={{ animationDuration: '50s' }}
          />

          {/* Cloud Layer 3: Mid Altitude Wisps */}
          <div
            className={`absolute top-48 left-10 w-[110%] h-[260px] rounded-full blur-[80px] animate-drift-cloud transition-colors ${
              isLight ? 'bg-indigo-100/60 opacity-50' : 'bg-slate-800/30 opacity-45'
            }`}
            style={{ animationDuration: '65s' }}
          />

          {/* Heavy Fog Ground Blanket for Fog / Mist */}
          {weatherType === 'fog' && (
            <div
              className={`absolute inset-x-0 bottom-0 h-80 blur-xl transition-opacity duration-1000 ${
                isLight ? 'bg-gradient-to-t from-slate-300/80 via-sky-200/60 to-transparent' : 'bg-gradient-to-t from-slate-700/60 via-slate-800/40 to-transparent'
              }`}
            />
          )}
        </div>
      )}

      {/* 6. CLEAR / SUNNY (DAY) CELESTIAL SOLAR OVERLAY (Bright, radiant & clearly visible) */}
      {weatherType === 'clear' && isDaytime && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Top-Right Solar Corona & Sun Flare Rays */}
          <div
            className="absolute -top-20 -right-20 w-[520px] h-[520px] rounded-full blur-[85px] animate-float-sunbeam pointer-events-none"
            style={{
              background: isLight
                ? 'radial-gradient(circle, rgba(251, 191, 36, 0.45) 0%, rgba(245, 158, 11, 0.28) 45%, rgba(14, 165, 233, 0.15) 70%, transparent 90%)'
                : 'radial-gradient(circle, rgba(251, 191, 36, 0.35) 0%, rgba(245, 158, 11, 0.18) 50%, transparent 80%)',
              animationDuration: '9s',
            }}
          />

          {/* Secondary Golden Warmth Flare */}
          <div
            className="absolute -top-10 right-10 w-[300px] h-[300px] rounded-full blur-[60px] animate-pulse pointer-events-none"
            style={{
              background: isLight
                ? 'radial-gradient(circle, rgba(254, 240, 138, 0.6) 0%, rgba(251, 191, 36, 0.25) 55%, transparent 80%)'
                : 'radial-gradient(circle, rgba(254, 240, 138, 0.4) 0%, rgba(251, 191, 36, 0.15) 55%, transparent 80%)',
            }}
          />

          {/* Floating High-Visibility Golden Solar Motes & Bokeh Particles */}
          {celestialParticles.map((particle) => (
            <div
              key={`sun-particle-${particle.id}`}
              className={`absolute rounded-full animate-twinkle pointer-events-none ${
                isLight
                  ? 'bg-amber-400 border border-amber-300 shadow-sm shadow-amber-500/50'
                  : 'bg-amber-300 border border-amber-200 shadow-sm shadow-amber-400/60'
              }`}
              style={{
                top: particle.top,
                left: particle.left,
                width: particle.size,
                height: particle.size,
                opacity: Number(particle.opacity),
                animationDelay: particle.delay,
                animationDuration: particle.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* 7. CLEAR NIGHT CELESTIAL STARRY SKY OVERLAY */}
      {weatherType === 'clear' && !isDaytime && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Top-Right Lunar Indigo Aura */}
          <div
            className="absolute -top-20 -right-20 w-[460px] h-[460px] rounded-full blur-[80px] animate-float-sunbeam pointer-events-none"
            style={{
              background: isLight
                ? 'radial-gradient(circle, rgba(99, 102, 241, 0.35) 0%, rgba(6, 182, 212, 0.2) 60%, transparent 85%)'
                : 'radial-gradient(circle, rgba(99, 102, 241, 0.45) 0%, rgba(6, 182, 212, 0.25) 60%, transparent 85%)',
              animationDuration: '11s',
            }}
          />

          {/* Twinkling Diamond Star Particles */}
          {celestialParticles.map((star) => (
            <div
              key={`star-${star.id}`}
              className={`absolute rounded-full animate-twinkle pointer-events-none ${
                star.id % 3 === 0
                  ? isLight
                    ? 'bg-indigo-600 shadow-xs shadow-indigo-500/60'
                    : 'bg-cyan-200 shadow-xs shadow-cyan-300'
                  : isLight
                  ? 'bg-cyan-600 shadow-xs shadow-cyan-500/60'
                  : 'bg-white shadow-xs shadow-white'
              }`}
              style={{
                top: star.top,
                left: star.left,
                width: star.id % 4 === 0 ? '4px' : '2.5px',
                height: star.id % 4 === 0 ? '4px' : '2.5px',
                opacity: Number(star.opacity),
                animationDelay: star.delay,
                animationDuration: star.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* 8. HIGH WIND / SQUALL STREAKS OVERLAY */}
      {(weatherType === 'windy' || wind > 32) && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {windStreaks.map((streak) => (
            <div
              key={`wind-${streak.id}`}
              className={`absolute rounded-full animate-wind-gust ${
                isLight
                  ? 'bg-gradient-to-r from-transparent via-cyan-600/50 to-transparent shadow-xs shadow-cyan-500/30'
                  : 'bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent shadow-xs shadow-cyan-400/40'
              }`}
              style={{
                top: streak.top,
                width: streak.length,
                height: streak.thickness,
                animationDelay: streak.delay,
                animationDuration: streak.duration,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
