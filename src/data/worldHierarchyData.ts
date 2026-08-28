import { GlobalLocation } from '../types/weather';

export interface CountryHierarchy {
  country: string;
  countryCode: string;
  flag: string;
  region: 'India' | 'Asia' | 'Europe' | 'Americas' | 'Middle East & Africa' | 'Oceania';
  states: {
    stateName: string;
    cities: GlobalLocation[];
  }[];
}

export const WORLD_HIERARCHY: CountryHierarchy[] = [
  {
    country: 'India',
    countryCode: 'IN',
    flag: '🇮🇳',
    region: 'India',
    states: [
      {
        stateName: 'Delhi NCR',
        cities: [
          { name: 'New Delhi', admin1: 'Delhi', country: 'India', countryCode: 'IN', lat: 28.6139, lon: 77.209, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Noida', admin1: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 28.5355, lon: 77.391, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Gurugram', admin1: 'Haryana', country: 'India', countryCode: 'IN', lat: 28.4595, lon: 77.0266, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
      {
        stateName: 'Maharashtra',
        cities: [
          { name: 'Mumbai', admin1: 'Maharashtra', country: 'India', countryCode: 'IN', lat: 19.076, lon: 72.8777, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Pune', admin1: 'Maharashtra', country: 'India', countryCode: 'IN', lat: 18.5204, lon: 73.8567, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Nagpur', admin1: 'Maharashtra', country: 'India', countryCode: 'IN', lat: 21.1458, lon: 79.0882, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Nashik', admin1: 'Maharashtra', country: 'India', countryCode: 'IN', lat: 19.9975, lon: 73.7898, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Chhatrapati Sambhajinagar', admin1: 'Maharashtra', country: 'India', countryCode: 'IN', lat: 19.8762, lon: 75.3433, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
      {
        stateName: 'Karnataka',
        cities: [
          { name: 'Bengaluru', admin1: 'Karnataka', country: 'India', countryCode: 'IN', lat: 12.9716, lon: 77.5946, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Mysuru', admin1: 'Karnataka', country: 'India', countryCode: 'IN', lat: 12.2958, lon: 76.6394, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Hubballi-Dharwad', admin1: 'Karnataka', country: 'India', countryCode: 'IN', lat: 15.3647, lon: 75.124, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Mangaluru', admin1: 'Karnataka', country: 'India', countryCode: 'IN', lat: 12.9141, lon: 74.856, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
      {
        stateName: 'Tamil Nadu',
        cities: [
          { name: 'Chennai', admin1: 'Tamil Nadu', country: 'India', countryCode: 'IN', lat: 13.0827, lon: 80.2707, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Coimbatore', admin1: 'Tamil Nadu', country: 'India', countryCode: 'IN', lat: 11.0168, lon: 76.9558, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Madurai', admin1: 'Tamil Nadu', country: 'India', countryCode: 'IN', lat: 9.9252, lon: 78.1198, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Tiruchirappalli', admin1: 'Tamil Nadu', country: 'India', countryCode: 'IN', lat: 10.7905, lon: 78.7047, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
      {
        stateName: 'Telangana & Andhra Pradesh',
        cities: [
          { name: 'Hyderabad', admin1: 'Telangana', country: 'India', countryCode: 'IN', lat: 17.385, lon: 78.4867, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Warangal', admin1: 'Telangana', country: 'India', countryCode: 'IN', lat: 17.9689, lon: 79.5941, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Visakhapatnam', admin1: 'Andhra Pradesh', country: 'India', countryCode: 'IN', lat: 17.6868, lon: 83.2185, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Vijayawada', admin1: 'Andhra Pradesh', country: 'India', countryCode: 'IN', lat: 16.5062, lon: 80.648, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
      {
        stateName: 'West Bengal',
        cities: [
          { name: 'Kolkata', admin1: 'West Bengal', country: 'India', countryCode: 'IN', lat: 22.5726, lon: 88.3639, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Siliguri', admin1: 'West Bengal', country: 'India', countryCode: 'IN', lat: 26.7271, lon: 88.3953, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Asansol', admin1: 'West Bengal', country: 'India', countryCode: 'IN', lat: 23.6739, lon: 86.9524, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Darjeeling', admin1: 'West Bengal', country: 'India', countryCode: 'IN', lat: 27.041, lon: 88.2663, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
      {
        stateName: 'Gujarat',
        cities: [
          { name: 'Ahmedabad', admin1: 'Gujarat', country: 'India', countryCode: 'IN', lat: 23.0225, lon: 72.5714, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Surat', admin1: 'Gujarat', country: 'India', countryCode: 'IN', lat: 21.1702, lon: 72.8311, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Vadodara', admin1: 'Gujarat', country: 'India', countryCode: 'IN', lat: 22.3072, lon: 73.1812, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Rajkot', admin1: 'Gujarat', country: 'India', countryCode: 'IN', lat: 22.3039, lon: 70.8022, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
      {
        stateName: 'Punjab & Haryana',
        cities: [
          { name: 'Chandigarh', admin1: 'Chandigarh', country: 'India', countryCode: 'IN', lat: 30.7333, lon: 76.7794, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Ludhiana', admin1: 'Punjab', country: 'India', countryCode: 'IN', lat: 30.901, lon: 75.8573, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Amritsar', admin1: 'Punjab', country: 'India', countryCode: 'IN', lat: 31.634, lon: 74.8723, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Jalandhar', admin1: 'Punjab', country: 'India', countryCode: 'IN', lat: 31.326, lon: 75.5762, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
      {
        stateName: 'Uttar Pradesh & Bihar',
        cities: [
          { name: 'Lucknow', admin1: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 26.8467, lon: 80.9462, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Varanasi', admin1: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 25.3176, lon: 82.9739, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Kanpur', admin1: 'Uttar Pradesh', country: 'India', countryCode: 'IN', lat: 26.4499, lon: 80.3319, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Patna', admin1: 'Bihar', country: 'India', countryCode: 'IN', lat: 25.5941, lon: 85.1376, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Gaya', admin1: 'Bihar', country: 'India', countryCode: 'IN', lat: 24.7914, lon: 85.0002, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
      {
        stateName: 'Rajasthan',
        cities: [
          { name: 'Jaipur', admin1: 'Rajasthan', country: 'India', countryCode: 'IN', lat: 26.9124, lon: 75.7873, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Jodhpur', admin1: 'Rajasthan', country: 'India', countryCode: 'IN', lat: 26.2389, lon: 73.0243, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Udaipur', admin1: 'Rajasthan', country: 'India', countryCode: 'IN', lat: 24.5854, lon: 73.7125, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
      {
        stateName: 'Kerala',
        cities: [
          { name: 'Kochi', admin1: 'Kerala', country: 'India', countryCode: 'IN', lat: 9.9312, lon: 76.2673, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Thiruvananthapuram', admin1: 'Kerala', country: 'India', countryCode: 'IN', lat: 8.5241, lon: 76.9366, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Kozhikode', admin1: 'Kerala', country: 'India', countryCode: 'IN', lat: 11.2588, lon: 75.7804, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
      {
        stateName: 'Odisha & Assam',
        cities: [
          { name: 'Bhubaneswar', admin1: 'Odisha', country: 'India', countryCode: 'IN', lat: 20.2961, lon: 85.8245, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Cuttack', admin1: 'Odisha', country: 'India', countryCode: 'IN', lat: 20.4625, lon: 85.8828, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Guwahati', admin1: 'Assam', country: 'India', countryCode: 'IN', lat: 26.1445, lon: 91.7362, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
          { name: 'Dibrugarh', admin1: 'Assam', country: 'India', countryCode: 'IN', lat: 27.4728, lon: 94.912, timezone: 'Asia/Kolkata', flag: '🇮🇳' },
        ],
      },
    ],
  },
  {
    country: 'United States',
    countryCode: 'US',
    flag: '🇺🇸',
    region: 'Americas',
    states: [
      {
        stateName: 'New York & East Coast',
        cities: [
          { name: 'New York', admin1: 'New York', country: 'United States', countryCode: 'US', lat: 40.7128, lon: -74.006, timezone: 'America/New_York', flag: '🇺🇸' },
          { name: 'Boston', admin1: 'Massachusetts', country: 'United States', countryCode: 'US', lat: 42.3601, lon: -71.0589, timezone: 'America/New_York', flag: '🇺🇸' },
          { name: 'Washington, D.C.', admin1: 'District of Columbia', country: 'United States', countryCode: 'US', lat: 38.9072, lon: -77.0369, timezone: 'America/New_York', flag: '🇺🇸' },
          { name: 'Miami', admin1: 'Florida', country: 'United States', countryCode: 'US', lat: 25.7617, lon: -80.1918, timezone: 'America/New_York', flag: '🇺🇸' },
        ],
      },
      {
        stateName: 'California & West Coast',
        cities: [
          { name: 'Los Angeles', admin1: 'California', country: 'United States', countryCode: 'US', lat: 34.0522, lon: -118.2437, timezone: 'America/Los_Angeles', flag: '🇺🇸' },
          { name: 'San Francisco', admin1: 'California', country: 'United States', countryCode: 'US', lat: 37.7749, lon: -122.4194, timezone: 'America/Los_Angeles', flag: '🇺🇸' },
          { name: 'Seattle', admin1: 'Washington', country: 'United States', countryCode: 'US', lat: 47.6062, lon: -122.3321, timezone: 'America/Los_Angeles', flag: '🇺🇸' },
        ],
      },
      {
        stateName: 'Texas & Central',
        cities: [
          { name: 'Houston', admin1: 'Texas', country: 'United States', countryCode: 'US', lat: 29.7604, lon: -95.3698, timezone: 'America/Chicago', flag: '🇺🇸' },
          { name: 'Austin', admin1: 'Texas', country: 'United States', countryCode: 'US', lat: 30.2672, lon: -97.7431, timezone: 'America/Chicago', flag: '🇺🇸' },
          { name: 'Chicago', admin1: 'Illinois', country: 'United States', countryCode: 'US', lat: 41.8781, lon: -87.6298, timezone: 'America/Chicago', flag: '🇺🇸' },
        ],
      },
    ],
  },
  {
    country: 'United Kingdom & Europe',
    countryCode: 'GB',
    flag: '🇬🇧',
    region: 'Europe',
    states: [
      {
        stateName: 'United Kingdom',
        cities: [
          { name: 'London', admin1: 'England', country: 'United Kingdom', countryCode: 'GB', lat: 51.5074, lon: -0.1278, timezone: 'Europe/London', flag: '🇬🇧' },
          { name: 'Manchester', admin1: 'England', country: 'United Kingdom', countryCode: 'GB', lat: 53.4808, lon: -2.2426, timezone: 'Europe/London', flag: '🇬🇧' },
          { name: 'Edinburgh', admin1: 'Scotland', country: 'United Kingdom', countryCode: 'GB', lat: 55.9533, lon: -3.1883, timezone: 'Europe/London', flag: '🇬🇧' },
        ],
      },
      {
        stateName: 'France & Germany',
        cities: [
          { name: 'Paris', admin1: 'Île-de-France', country: 'France', countryCode: 'FR', lat: 48.8566, lon: 2.3522, timezone: 'Europe/Paris', flag: '🇫🇷' },
          { name: 'Berlin', admin1: 'Berlin', country: 'Germany', countryCode: 'DE', lat: 52.52, lon: 13.405, timezone: 'Europe/Berlin', flag: '🇩🇪' },
          { name: 'Munich', admin1: 'Bavaria', country: 'Germany', countryCode: 'DE', lat: 48.1351, lon: 11.582, timezone: 'Europe/Berlin', flag: '🇩🇪' },
        ],
      },
      {
        stateName: 'Southern & Central Europe',
        cities: [
          { name: 'Rome', admin1: 'Lazio', country: 'Italy', countryCode: 'IT', lat: 41.9028, lon: 12.4964, timezone: 'Europe/Rome', flag: '🇮🇹' },
          { name: 'Madrid', admin1: 'Community of Madrid', country: 'Spain', countryCode: 'ES', lat: 40.4168, lon: -3.7038, timezone: 'Europe/Madrid', flag: '🇪🇸' },
          { name: 'Zurich', admin1: 'Zurich', country: 'Switzerland', countryCode: 'CH', lat: 47.3769, lon: 8.5417, timezone: 'Europe/Zurich', flag: '🇨🇭' },
          { name: 'Amsterdam', admin1: 'North Holland', country: 'Netherlands', countryCode: 'NL', lat: 52.3676, lon: 4.9041, timezone: 'Europe/Amsterdam', flag: '🇳🇱' },
        ],
      },
    ],
  },
  {
    country: 'East & Southeast Asia',
    countryCode: 'JP',
    flag: '🇯🇵',
    region: 'Asia',
    states: [
      {
        stateName: 'Japan & Korea',
        cities: [
          { name: 'Tokyo', admin1: 'Tokyo', country: 'Japan', countryCode: 'JP', lat: 35.6762, lon: 139.6503, timezone: 'Asia/Tokyo', flag: '🇯🇵' },
          { name: 'Osaka', admin1: 'Osaka', country: 'Japan', countryCode: 'JP', lat: 34.6937, lon: 135.5023, timezone: 'Asia/Tokyo', flag: '🇯🇵' },
          { name: 'Seoul', admin1: 'Seoul', country: 'South Korea', countryCode: 'KR', lat: 37.5665, lon: 126.978, timezone: 'Asia/Seoul', flag: '🇰🇷' },
        ],
      },
      {
        stateName: 'Greater China',
        cities: [
          { name: 'Beijing', admin1: 'Beijing', country: 'China', countryCode: 'CN', lat: 39.9042, lon: 116.4074, timezone: 'Asia/Shanghai', flag: '🇨🇳' },
          { name: 'Shanghai', admin1: 'Shanghai', country: 'China', countryCode: 'CN', lat: 31.2304, lon: 121.4737, timezone: 'Asia/Shanghai', flag: '🇨🇳' },
          { name: 'Hong Kong', admin1: 'Hong Kong', country: 'Hong Kong', countryCode: 'HK', lat: 22.3193, lon: 114.1694, timezone: 'Asia/Hong_Kong', flag: '🇭🇰' },
          { name: 'Taipei', admin1: 'Taipei', country: 'Taiwan', countryCode: 'TW', lat: 25.033, lon: 121.5654, timezone: 'Asia/Taipei', flag: '🇹🇼' },
        ],
      },
      {
        stateName: 'ASEAN Met Hubs',
        cities: [
          { name: 'Singapore', admin1: 'Singapore', country: 'Singapore', countryCode: 'SG', lat: 1.3521, lon: 103.8198, timezone: 'Asia/Singapore', flag: '🇸🇬' },
          { name: 'Bangkok', admin1: 'Bangkok', country: 'Thailand', countryCode: 'TH', lat: 13.7563, lon: 100.5018, timezone: 'Asia/Bangkok', flag: '🇹🇭' },
          { name: 'Jakarta', admin1: 'Jakarta', country: 'Indonesia', countryCode: 'ID', lat: -6.2088, lon: 106.8456, timezone: 'Asia/Jakarta', flag: '🇮🇩' },
          { name: 'Kuala Lumpur', admin1: 'Federal Territory', country: 'Malaysia', countryCode: 'MY', lat: 3.139, lon: 101.6869, timezone: 'Asia/Kuala_Lumpur', flag: '🇲🇾' },
          { name: 'Manila', admin1: 'Metro Manila', country: 'Philippines', countryCode: 'PH', lat: 14.5995, lon: 120.9842, timezone: 'Asia/Manila', flag: '🇵🇭' },
        ],
      },
    ],
  },
  {
    country: 'Middle East & Africa',
    countryCode: 'AE',
    flag: '🇦🇪',
    region: 'Middle East & Africa',
    states: [
      {
        stateName: 'Arabian Gulf',
        cities: [
          { name: 'Dubai', admin1: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', lat: 25.2048, lon: 55.2708, timezone: 'Asia/Dubai', flag: '🇦🇪' },
          { name: 'Abu Dhabi', admin1: 'Abu Dhabi', country: 'United Arab Emirates', countryCode: 'AE', lat: 24.4539, lon: 54.3773, timezone: 'Asia/Dubai', flag: '🇦🇪' },
          { name: 'Riyadh', admin1: 'Riyadh', country: 'Saudi Arabia', countryCode: 'SA', lat: 24.7136, lon: 46.6753, timezone: 'Asia/Riyadh', flag: '🇸🇦' },
          { name: 'Doha', admin1: 'Doha', country: 'Qatar', countryCode: 'QA', lat: 25.2854, lon: 51.531, timezone: 'Asia/Qatar', flag: '🇶🇦' },
        ],
      },
      {
        stateName: 'Africa Met Stations',
        cities: [
          { name: 'Cairo', admin1: 'Cairo', country: 'Egypt', countryCode: 'EG', lat: 30.0444, lon: 31.2357, timezone: 'Africa/Cairo', flag: '🇪🇬' },
          { name: 'Cape Town', admin1: 'Western Cape', country: 'South Africa', countryCode: 'ZA', lat: -33.9249, lon: 18.4241, timezone: 'Africa/Johannesburg', flag: '🇿🇦' },
          { name: 'Nairobi', admin1: 'Nairobi', country: 'Kenya', countryCode: 'KE', lat: -1.2921, lon: 36.8219, timezone: 'Africa/Nairobi', flag: '🇰🇪' },
          { name: 'Lagos', admin1: 'Lagos', country: 'Nigeria', countryCode: 'NG', lat: 6.5244, lon: 3.3792, timezone: 'Africa/Lagos', flag: '🇳🇬' },
        ],
      },
    ],
  },
  {
    country: 'Oceania & Americas',
    countryCode: 'AU',
    flag: '🇦🇺',
    region: 'Oceania',
    states: [
      {
        stateName: 'Australia & New Zealand',
        cities: [
          { name: 'Sydney', admin1: 'New South Wales', country: 'Australia', countryCode: 'AU', lat: -33.8688, lon: 151.2093, timezone: 'Australia/Sydney', flag: '🇦🇺' },
          { name: 'Melbourne', admin1: 'Victoria', country: 'Australia', countryCode: 'AU', lat: -37.8136, lon: 144.9631, timezone: 'Australia/Melbourne', flag: '🇦🇺' },
          { name: 'Auckland', admin1: 'Auckland', country: 'New Zealand', countryCode: 'NZ', lat: -36.8485, lon: 174.7633, timezone: 'Pacific/Auckland', flag: '🇳🇿' },
        ],
      },
      {
        stateName: 'Latin America & Canada',
        cities: [
          { name: 'São Paulo', admin1: 'São Paulo', country: 'Brazil', countryCode: 'BR', lat: -23.5505, lon: -46.6333, timezone: 'America/Sao_Paulo', flag: '🇧🇷' },
          { name: 'Buenos Aires', admin1: 'Buenos Aires', country: 'Argentina', countryCode: 'AR', lat: -34.6037, lon: -58.3816, timezone: 'America/Argentina/Buenos_Aires', flag: '🇦🇷' },
          { name: 'Mexico City', admin1: 'Mexico City', country: 'Mexico', countryCode: 'MX', lat: 19.4326, lon: -99.1332, timezone: 'America/Mexico_City', flag: '🇲🇽' },
          { name: 'Toronto', admin1: 'Ontario', country: 'Canada', countryCode: 'CA', lat: 43.6532, lon: -79.3832, timezone: 'America/Toronto', flag: '🇨🇦' },
        ],
      },
    ],
  },
];
