import React from 'react';
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  CloudSnow,
  Zap,
  ZapOff,
} from 'lucide-react';

interface WeatherIconProps {
  code: number;
  isDay?: number; // 1 = Day, 0 = Night
  className?: string;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  code,
  isDay = 1,
  className = 'w-5 h-5',
}) => {
  const isNight = isDay === 0;

  // Clear Sky
  if (code === 0) {
    if (isNight) {
      return <Moon className={`${className} text-indigo-400`} />;
    }
    return <Sun className={`${className} text-amber-400`} />;
  }

  // Mainly Clear
  if (code === 1) {
    if (isNight) {
      return <Moon className={`${className} text-indigo-300`} />;
    }
    return <Sun className={`${className} text-amber-400`} />;
  }

  // Partly Cloudy
  if (code === 2) {
    if (isNight) {
      return <CloudMoon className={`${className} text-indigo-300`} />;
    }
    return <CloudSun className={`${className} text-amber-300`} />;
  }

  // Overcast
  if (code === 3) {
    return <Cloud className={`${className} text-slate-400`} />;
  }

  // Fog / Mist
  if (code === 45 || code === 48) {
    return <CloudFog className={`${className} text-teal-400`} />;
  }

  // Drizzle
  if (code >= 51 && code <= 55) {
    return <CloudDrizzle className={`${className} text-cyan-400`} />;
  }

  // Rain
  if (code >= 61 && code <= 65) {
    return <CloudRain className={`${className} text-blue-400`} />;
  }

  // Snow
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return <CloudSnow className={`${className} text-sky-200`} />;
  }

  // Rain Showers
  if (code >= 80 && code <= 82) {
    return <CloudRain className={`${className} text-blue-400`} />;
  }

  // Thunderstorm
  if (code === 95) {
    return <Zap className={`${className} text-amber-400`} />;
  }

  // Severe Thunderstorm with Hail
  if (code === 96 || code === 99) {
    return <CloudLightning className={`${className} text-purple-400`} />;
  }

  return <Sun className={`${className} text-amber-400`} />;
};
