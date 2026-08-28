export interface GlobalLocation {
  name: string;
  admin1?: string; // state or province
  country: string;
  countryCode?: string;
  lat: number;
  lon: number;
  timezone?: string;
  elevation?: number;
  flag?: string;
}

export type WeatherUnit = 'celsius' | 'fahrenheit';
export type ThemeMode = 'dark' | 'light';
export type LanguageCode =
  | 'en'
  | 'hi'
  | 'bn'
  | 'te'
  | 'mr'
  | 'ta'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'or'
  | 'ur'
  | 'as'
  | 'es'
  | 'fr'
  | 'de'
  | 'it'
  | 'pt'
  | 'ru'
  | 'ja'
  | 'zh'
  | 'zh-TW'
  | 'ko'
  | 'ar'
  | 'tr'
  | 'vi'
  | 'id'
  | 'ms'
  | 'th'
  | 'nl'
  | 'pl'
  | 'sv'
  | 'da'
  | 'no'
  | 'fi'
  | 'el'
  | 'uk'
  | 'cs'
  | 'ro'
  | 'hu'
  | 'he'
  | 'fa'
  | 'sw'
  | 'tl';

export type WeatherAdvisoryMode =
  | 'general'
  | 'agriculture'
  | 'disaster'
  | 'marine'
  | 'aviation'
  | 'climate';

export type MeteorologicalRiskLevel = 'normal' | 'moderate' | 'risk' | 'very_risk';

export interface ThreatMetric {
  level: 'normal' | 'moderate' | 'risk' | 'very_risk';
  label: string;
  desc: string;
}

export interface RiskAssessmentDetails {
  level: MeteorologicalRiskLevel;
  label: string;
  badgeText: string;
  colorName: string;
  bgLight: string;
  bgDark: string;
  borderLight: string;
  borderDark: string;
  textLight: string;
  textDark: string;
  description: string;
  safetyScore: number; // 0 - 100
  threats: {
    thermal: ThreatMetric;
    precipitation: ThreatMetric;
    wind: ThreatMetric;
    visibilityUv: ThreatMetric;
  };
}

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
  speechCode: string;
  region?: string;
  dir?: 'ltr' | 'rtl';
}

export interface WeatherAlert {
  level: 'INFO' | 'WATCH' | 'WARNING' | 'EMERGENCY';
  headline: string;
  severity: string;
  event: string;
  description?: string;
  instruction?: string;
}

export interface CurrentWeather {
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  rain: number;
  weather_code: number;
  cloud_cover: number;
  pressure_msl: number;
  surface_pressure: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  wind_gusts_10m: number;
  uv_index?: number;
  air_quality_index?: number;
}

export interface HourlyWeather {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  apparent_temperature: number[];
  precipitation_probability: number[];
  precipitation: number[];
  weather_code: number[];
  wind_speed_10m: number[];
  wind_direction_10m: number[];
  uv_index?: number[];
}

export interface DailyWeather {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_max: number[];
  apparent_temperature_min: number[];
  sunrise: string[];
  sunset: string[];
  uv_index_max: number[];
  precipitation_sum: number[];
  precipitation_probability_max: number[];
  wind_speed_10m_max: number[];
  wind_gusts_10m_max: number[];
}

export interface LiveWeatherData {
  location: {
    name: string;
    admin1?: string;
    country: string;
    latitude: number;
    longitude: number;
    timezone: string;
    elevation: number;
  };
  current: CurrentWeather;
  hourly: HourlyWeather;
  daily: DailyWeather;
  alerts?: WeatherAlert[];
}

export type AiModelType = 'gpt-4o' | 'o1-met';
export type ReasoningEffort = 'low' | 'medium' | 'high';
export type EnsembleWeighting = 'blend' | 'ecmwf' | 'gfs' | 'icon';

export interface PinnedHub {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  lat: number;
  lon: number;
  flag?: string;
  isCustom?: boolean;
  notes?: string;
  addedAt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'assistant';
  content: string;
  timestamp: string;
  modelUsed?: AiModelType;
  reasoningTimeSec?: number;
  thoughtChain?: string[];
  locationSnapshot?: {
    name: string;
    temp: number;
    condition: string;
    weatherCode: number;
  };
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string | number;
  messages: ChatMessage[];
  location: GlobalLocation;
  advisoryMode?: WeatherAdvisoryMode;
}

export interface StorageStats {
  totalSessions: number;
  totalMessages: number;
  approxBytes?: number;
  estimatedBytes?: number;
  storageEngine: string;
  persistenceType?: string;
  lastSyncTime?: string;
  lastSynced?: string;
}

export interface ActiveStormSystem {
  id: string;
  name: string;
  type: 'Tropical Cyclone' | 'Hurricane' | 'Typhoon' | 'Severe Supercell' | 'Atmospheric River' | 'Winter Storm';
  category: 'Cat 5' | 'Cat 4' | 'Cat 3' | 'Cat 2' | 'Cat 1' | 'Tropical Storm' | 'Severe';
  basin: string;
  lat: number;
  lon: number;
  maxWindKmh: number;
  gustsKmh: number;
  pressureHpa: number;
  movementSpeedKmh: number;
  movementDir: string;
  status: 'Rapidly Intensifying' | 'Peak Intensity' | 'Weakening' | 'Landfall Imminent' | 'Post-Tropical';
  dangerLevel: 'CRITICAL' | 'HIGH' | 'MODERATE';
  summary: string;
  projectedTrack: Array<{
    lat: number;
    lon: number;
    time: string;
    stage: string;
    windKmh: number;
  }>;
}
