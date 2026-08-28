import React from 'react';
import { WeatherBackground, WeatherBackgroundProps } from './WeatherBackground';

export interface WeatherAtmosphericBackgroundProps extends Partial<WeatherBackgroundProps> {
  weatherCode?: number;
  isDay?: boolean;
  theme: any;
  windSpeed?: number;
  precipitation?: number;
}

export const WeatherAtmosphericBackground: React.FC<WeatherAtmosphericBackgroundProps> = (props) => {
  return <WeatherBackground {...props} />;
};

export default WeatherAtmosphericBackground;
