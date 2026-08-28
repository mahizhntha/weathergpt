import {
  MeteorologicalRiskLevel,
  RiskAssessmentDetails,
  LiveWeatherData,
  GlobalLocation,
} from '../types/weather';

/**
 * Evaluates the meteorological risk level ('normal' | 'moderate' | 'risk' | 'very_risk')
 * based on AI message content, explicit tags, and real-time weather telemetry.
 */
export function evaluateRiskLevel(
  content: string,
  liveWeather?: LiveWeatherData | null,
  _location?: GlobalLocation | null
): RiskAssessmentDetails {
  const lower = content.toLowerCase();

  // 1. Explicit risk tag priority matching
  let level: MeteorologicalRiskLevel | null = null;

  if (
    lower.includes('[risk: very_risk]') ||
    lower.includes('[risk: very risk]') ||
    lower.includes('[risk_level: very_risk]') ||
    lower.includes('🔴 very risk') ||
    lower.includes('🔴 extreme') ||
    lower.includes('🔴 severe') ||
    lower.includes('flash flood warning') ||
    lower.includes('tornado warning') ||
    lower.includes('cyclone landfall') ||
    lower.includes('emergency warning active') ||
    lower.includes('red alert active')
  ) {
    level = 'very_risk';
  } else if (
    lower.includes('[risk: risk]') ||
    lower.includes('[risk: high]') ||
    lower.includes('[risk_level: risk]') ||
    lower.includes('🟠 high risk') ||
    lower.includes('🟠 risk') ||
    lower.includes('orange alert active') ||
    lower.includes('heavy rainfall warning') ||
    lower.includes('gale force warning')
  ) {
    level = 'risk';
  } else if (
    lower.includes('[risk: moderate]') ||
    lower.includes('[risk_level: moderate]') ||
    lower.includes('🟡 moderate') ||
    lower.includes('yellow alert active') ||
    lower.includes('moderate risk active') ||
    lower.includes('🟡 மிதமான') ||
    lower.includes('🟡 మధ్యస్థ') ||
    lower.includes('🟡 मध्यम')
  ) {
    level = 'moderate';
  } else if (
    lower.includes('[risk: normal]') ||
    lower.includes('[risk_level: normal]') ||
    lower.includes('🟢 normal') ||
    lower.includes('🟢 safe') ||
    lower.includes('🟢 இயல்பு') ||
    lower.includes('🟢 సాధారణం') ||
    lower.includes('🟢 सामान्य')
  ) {
    level = 'normal';
  }

  // 2. Telemetry-Grounded Multi-Factor Meteorological Evaluation
  if (liveWeather?.current) {
    const cur = liveWeather.current;
    const precip = cur.precipitation ?? 0;
    const wind = cur.wind_speed_10m ?? 0;
    const gust = cur.wind_gusts_10m ?? 0;
    const temp = cur.temperature_2m ?? 24;
    const apparentTemp = cur.apparent_temperature ?? temp;
    const humidity = cur.relative_humidity_2m ?? 50;
    const code = cur.weather_code ?? 0;

    // Severe thunderstorm, violent rain, hurricane/typhoon/tornado (Red Alert)
    if (
      code >= 95 || // Severe thunderstorm (95, 96, 99)
      precip >= 15 || // Cloudburst / Torrential (>15mm/h)
      wind >= 65 || // Gale-storm winds (>65 km/h)
      gust >= 80 ||
      temp >= 45 || // Extreme lethal heat
      temp <= -20 // Extreme freeze
    ) {
      // If telemetry is critical, escalate to very_risk unless user explicitly constrained
      level = 'very_risk';
    } else if (
      code === 82 || // Violent rain shower
      code === 86 || // Heavy snow shower
      code === 65 || // Heavy continuous rain
      code === 75 || // Heavy snowfall
      precip >= 6.0 || // Heavy rainfall (>6mm/h)
      wind >= 45 || // High gale-force winds (>45 km/h)
      gust >= 60 ||
      temp >= 40 || // Heatwave warning (>40°C)
      apparentTemp >= 43 || // Dangerous heat index
      temp <= -5 // Severe freeze
    ) {
      if (level !== 'very_risk') {
        level = 'risk';
      }
    } else if (
      code === 61 || // Rain showers
      code === 63 || // Moderate rain
      code === 71 || // Light snow
      code === 73 || // Moderate snow
      code === 80 || // Rain showers
      code === 81 || // Moderate rain showers
      code === 45 || // Fog
      code === 48 || // Depositing rime fog
      precip >= 0.8 || // Active measurable precipitation
      wind >= 28 || // Brisk winds (>28 km/h)
      gust >= 40 ||
      temp >= 33 || // Hot thermal condition (>33°C)
      apparentTemp >= 36 || // High heat index / mugginess (apparent temp > 36°C)
      (temp >= 30 && humidity >= 80) || // Muggy tropical heat
      temp <= 4 // Near freezing threshold
    ) {
      if (level !== 'very_risk' && level !== 'risk') {
        level = 'moderate';
      }
    } else if (!level) {
      // Normal safe synoptic pattern (18°C–29°C, calm breezes, clear/partly cloudy, dry)
      level = 'normal';
    }
  }

  // Fallback default if not resolved
  if (!level) {
    level = 'normal';
  }

  // Generate detailed threat metrics
  return buildRiskAssessmentDetails(level, liveWeather);
}

function buildRiskAssessmentDetails(
  level: MeteorologicalRiskLevel,
  liveWeather?: LiveWeatherData | null
): RiskAssessmentDetails {
  const cur = liveWeather?.current;
  const temp = cur?.temperature_2m;
  const apparentTemp = cur?.apparent_temperature;
  const precip = cur?.precipitation ?? 0;
  const wind = cur?.wind_speed_10m ?? 12;

  switch (level) {
    case 'very_risk':
      return {
        level: 'very_risk',
        label: 'Very Risk',
        badgeText: '🔴 Very Risk (Severe Hazard)',
        colorName: 'rose',
        bgLight: 'bg-rose-50',
        bgDark: 'bg-rose-950/40',
        borderLight: 'border-rose-300',
        borderDark: 'border-rose-500/40',
        textLight: 'text-rose-900',
        textDark: 'text-rose-200',
        description:
          'Critical atmospheric threat detected. Severe storm systems, hazardous precipitation, or extreme thermal thresholds active. Exercise utmost caution.',
        safetyScore: 18,
        threats: {
          thermal: {
            level: 'very_risk',
            label: 'Thermal Hazard',
            desc: temp !== undefined ? `Extreme Temperature (${Math.round(temp)}°C)` : 'Severe thermal stress',
          },
          precipitation: {
            level: 'very_risk',
            label: 'Severe Precip / Flood',
            desc: precip > 0 ? `Heavy downpour (${precip} mm/h)` : 'Severe flood & storm potential',
          },
          wind: {
            level: 'very_risk',
            label: 'Gale / Cyclone Winds',
            desc: `High velocity gusts (${Math.round(wind)} km/h)`,
          },
          visibilityUv: {
            level: 'risk',
            label: 'Hazardous Visibility',
            desc: 'Severely impaired sightlines & convective cloud deck',
          },
        },
      };

    case 'risk':
      return {
        level: 'risk',
        label: 'Risk (High)',
        badgeText: '🟠 Risk (Severe Weather Caution)',
        colorName: 'orange',
        bgLight: 'bg-amber-50',
        bgDark: 'bg-amber-950/30',
        borderLight: 'border-orange-300',
        borderDark: 'border-orange-500/40',
        textLight: 'text-orange-950',
        textDark: 'text-orange-200',
        description:
          'Elevated meteorological hazard active. Substantial rain or wind shear present. Non-essential outdoor travel and marine activities should be postponed.',
        safetyScore: 48,
        threats: {
          thermal: {
            level: 'risk',
            label: 'Thermal Caution',
            desc: temp !== undefined ? `Significant Deviation (${Math.round(temp)}°C)` : 'Elevated heat/cold index',
          },
          precipitation: {
            level: 'risk',
            label: 'High Precipitation',
            desc: precip > 0 ? `Active showers (${precip} mm/h)` : 'Elevated precipitation probability',
          },
          wind: {
            level: 'risk',
            label: 'Strong Wind Squalls',
            desc: `Sustained winds around ${Math.round(wind)} km/h`,
          },
          visibilityUv: {
            level: 'moderate',
            label: 'Atmospheric Visibility',
            desc: 'Moderate visibility reduction due to precipitation',
          },
        },
      };

    case 'moderate':
      return {
        level: 'moderate',
        label: 'Moderate',
        badgeText: '🟡 Moderate (Advisory Active)',
        colorName: 'amber',
        bgLight: 'bg-yellow-50',
        bgDark: 'bg-yellow-950/20',
        borderLight: 'border-yellow-300',
        borderDark: 'border-yellow-500/30',
        textLight: 'text-yellow-950',
        textDark: 'text-yellow-200',
        description:
          'Moderate atmospheric variability. Warm thermal index, scattered rain showers, gusty breezes, or elevated UV levels active. Suitable for routines with mild precautions.',
        safetyScore: 72,
        threats: {
          thermal: {
            level: 'moderate',
            label: 'Thermal Index',
            desc:
              apparentTemp !== undefined && Math.abs(apparentTemp - (temp ?? 20)) > 2
                ? `Feels like ${Math.round(apparentTemp)}°C (Actual ${Math.round(temp ?? 20)}°C)`
                : temp !== undefined
                ? `Temperature ${Math.round(temp)}°C`
                : 'Moderate thermal range',
          },
          precipitation: {
            level: precip > 0 ? 'moderate' : 'normal',
            label: 'Precipitation Window',
            desc: precip > 0 ? `Active precipitation (${precip} mm/h)` : 'Isolated drizzle or scattered showers possible',
          },
          wind: {
            level: wind >= 28 ? 'moderate' : 'normal',
            label: 'Breeze & Gusts',
            desc: `Airflow around ${Math.round(wind)} km/h`,
          },
          visibilityUv: {
            level: 'moderate',
            label: 'UV / Solar Radiation',
            desc: 'Moderate solar index; eye & skin protection recommended',
          },
        },
      };

    case 'normal':
    default:
      return {
        level: 'normal',
        label: 'Normal',
        badgeText: '🟢 Normal (Safe Conditions)',
        colorName: 'emerald',
        bgLight: 'bg-emerald-50',
        bgDark: 'bg-emerald-950/20',
        borderLight: 'border-emerald-200',
        borderDark: 'border-emerald-500/30',
        textLight: 'text-emerald-950',
        textDark: 'text-emerald-200',
        description:
          'Stable synoptic weather patterns. Optimal air quality, calm surface winds, and pleasant thermal comfort. Ideal for travel and outdoor operations.',
        safetyScore: 96,
        threats: {
          thermal: {
            level: 'normal',
            label: 'Comfort Index',
            desc: temp !== undefined ? `Pleasant (${Math.round(temp)}°C)` : 'Equilibrium comfort zone',
          },
          precipitation: {
            level: 'normal',
            label: 'Precipitation Risk',
            desc: 'Nominal (~0% to 15%) shower risk',
          },
          wind: {
            level: 'normal',
            label: 'Surface Winds',
            desc: `Gentle breeze (${Math.round(wind)} km/h)`,
          },
          visibilityUv: {
            level: 'normal',
            label: 'Visibility & Clarity',
            desc: 'Optimal (>10 km) runway clarity',
          },
        },
      };
  }
}

/**
 * Strips raw internal metadata tags like [RISK: NORMAL] from message text
 * so user reads clean natural markdown text.
 */
export function cleanMessageContent(content: string): string {
  return content
    .replace(/\[RISK(?:_LEVEL)?:\s*(?:NORMAL|MODERATE|RISK|VERY_RISK|HIGH|VERY RISK)\]/gi, '')
    .trim();
}
