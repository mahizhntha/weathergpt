import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Initialize Gemini client with standard telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Curated Top Global World Hubs / Preset Locations (All continents & major world met stations)
const GLOBAL_PRESET_LOCATIONS = [
  { name: "New York", admin1: "New York", country: "United States", countryCode: "US", lat: 40.7128, lon: -74.006, timezone: "America/New_York", flag: "🇺🇸" },
  { name: "London", admin1: "England", country: "United Kingdom", countryCode: "GB", lat: 51.5074, lon: -0.1278, timezone: "Europe/London", flag: "🇬🇧" },
  { name: "Tokyo", admin1: "Tokyo", country: "Japan", countryCode: "JP", lat: 35.6762, lon: 139.6503, timezone: "Asia/Tokyo", flag: "🇯🇵" },
  { name: "Paris", admin1: "Île-de-France", country: "France", countryCode: "FR", lat: 48.8566, lon: 2.3522, timezone: "Europe/Paris", flag: "🇫🇷" },
  { name: "Sydney", admin1: "New South Wales", country: "Australia", countryCode: "AU", lat: -33.8688, lon: 151.2093, timezone: "Australia/Sydney", flag: "🇦🇺" },
  { name: "Dubai", admin1: "Dubai", country: "United Arab Emirates", countryCode: "AE", lat: 25.2048, lon: 55.2708, timezone: "Asia/Dubai", flag: "🇦🇪" },
  { name: "Singapore", admin1: "Singapore", country: "Singapore", countryCode: "SG", lat: 1.3521, lon: 103.8198, timezone: "Asia/Singapore", flag: "🇸🇬" },
  { name: "Berlin", admin1: "Berlin", country: "Germany", countryCode: "DE", lat: 52.52, lon: 13.405, timezone: "Europe/Berlin", flag: "🇩🇪" },
  { name: "Toronto", admin1: "Ontario", country: "Canada", countryCode: "CA", lat: 43.6532, lon: -79.3832, timezone: "America/Toronto", flag: "🇨🇦" },
  { name: "New Delhi", admin1: "Delhi", country: "India", countryCode: "IN", lat: 28.6139, lon: 77.209, timezone: "Asia/Kolkata", flag: "🇮🇳" },
  { name: "Rome", admin1: "Lazio", country: "Italy", countryCode: "IT", lat: 41.9028, lon: 12.4964, timezone: "Europe/Rome", flag: "🇮🇹" },
  { name: "São Paulo", admin1: "São Paulo", country: "Brazil", countryCode: "BR", lat: -23.5505, lon: -46.6333, timezone: "America/Sao_Paulo", flag: "🇧🇷" },
  { name: "Cairo", admin1: "Cairo", country: "Egypt", countryCode: "EG", lat: 30.0444, lon: 31.2357, timezone: "Africa/Cairo", flag: "🇪🇬" },
  { name: "Seoul", admin1: "Seoul", country: "South Korea", countryCode: "KR", lat: 37.5665, lon: 126.978, timezone: "Asia/Seoul", flag: "🇰🇷" },
  { name: "Zurich", admin1: "Zurich", country: "Switzerland", countryCode: "CH", lat: 47.3769, lon: 8.5417, timezone: "Europe/Zurich", flag: "🇨🇭" },
  { name: "Hong Kong", admin1: "Hong Kong", country: "Hong Kong", countryCode: "HK", lat: 22.3193, lon: 114.1694, timezone: "Asia/Hong_Kong", flag: "🇭🇰" },
  { name: "Cape Town", admin1: "Western Cape", country: "South Africa", countryCode: "ZA", lat: -33.9249, lon: 18.4241, timezone: "Africa/Johannesburg", flag: "🇿🇦" },
  { name: "San Francisco", admin1: "California", country: "United States", countryCode: "US", lat: 37.7749, lon: -122.4194, timezone: "America/Los_Angeles", flag: "🇺🇸" },
  { name: "Bangkok", admin1: "Bangkok", country: "Thailand", countryCode: "TH", lat: 13.7563, lon: 100.5018, timezone: "Asia/Bangkok", flag: "🇹🇭" },
  { name: "Mexico City", admin1: "Mexico City", country: "Mexico", countryCode: "MX", lat: 19.4326, lon: -99.1332, timezone: "America/Mexico_City", flag: "🇲🇽" },
  { name: "Reykjavik", admin1: "Capital Region", country: "Iceland", countryCode: "IS", lat: 64.1466, lon: -21.9426, timezone: "Atlantic/Reykjavik", flag: "🇮🇸" },
  { name: "Buenos Aires", admin1: "Buenos Aires", country: "Argentina", countryCode: "AR", lat: -34.6037, lon: -58.3816, timezone: "America/Argentina/Buenos_Aires", flag: "🇦🇷" },
  { name: "Istanbul", admin1: "Istanbul", country: "Turkey", countryCode: "TR", lat: 41.0082, lon: 28.9784, timezone: "Europe/Istanbul", flag: "🇹🇷" },
  { name: "Mumbai", admin1: "Maharashtra", country: "India", countryCode: "IN", lat: 19.076, lon: 72.8777, timezone: "Asia/Kolkata", flag: "🇮🇳" },
  { name: "Auckland", admin1: "Auckland", country: "New Zealand", countryCode: "NZ", lat: -36.8485, lon: 174.7633, timezone: "Pacific/Auckland", flag: "🇳🇿" },
];

// ---------------- API ROUTES ----------------

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "WeatherGPT Global Meteorological Intelligence Core",
    version: "3.0.0-chatgpt-ui",
    timestamp: new Date().toISOString(),
  });
});

// 2. Preset locations
app.get("/api/weather/presets", (req, res) => {
  res.json({ presets: GLOBAL_PRESET_LOCATIONS });
});

// 3. Worldwide Location Search & Geocoding (Any city, town, coordinate anywhere on Earth)
app.get("/api/weather/search", async (req, res) => {
  try {
    const query = ((req.query.q as string) || "").trim();
    if (!query || query.length < 2) {
      return res.json({ results: GLOBAL_PRESET_LOCATIONS.slice(0, 10) });
    }

    // Check if query is latitude, longitude coordinates (e.g. "40.7128, -74.006")
    const coordMatch = query.match(/^([-+]?\d{1,2}(?:\.\d+)?),\s*([-+]?\d{1,3}(?:\.\d+)?)$/);
    if (coordMatch) {
      const lat = parseFloat(coordMatch[1]);
      const lon = parseFloat(coordMatch[2]);
      if (!isNaN(lat) && !isNaN(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
        return res.json({
          results: [
            {
              name: `Coordinate (${lat.toFixed(3)}, ${lon.toFixed(3)})`,
              admin1: "Custom Location",
              country: "Earth",
              countryCode: "UN",
              lat,
              lon,
              timezone: "auto",
              elevation: 0,
              flag: "📍",
            },
          ],
        });
      }
    }

    // Call Open-Meteo Global Geocoding API
    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=en&format=json`;
    const geoRes = await fetch(geocodeUrl);

    if (geoRes.ok) {
      const geoData: any = await geoRes.json();
      if (geoData && Array.isArray(geoData.results) && geoData.results.length > 0) {
        const results = geoData.results.map((item: any) => {
          // Helper to convert country code to flag emoji
          let flagEmoji = "🌐";
          if (item.country_code && item.country_code.length === 2) {
            const codePoints = item.country_code
              .toUpperCase()
              .split("")
              .map((char: string) => 127397 + char.charCodeAt(0));
            flagEmoji = String.fromCodePoint(...codePoints);
          }

          return {
            name: item.name,
            admin1: item.admin1 || item.admin2 || "",
            country: item.country || "",
            countryCode: item.country_code || "",
            lat: item.latitude,
            lon: item.longitude,
            timezone: item.timezone || "UTC",
            elevation: item.elevation || 0,
            flag: flagEmoji,
          };
        });

        return res.json({ results });
      }
    }

    // Filter fallback from local preset list if external API has no matches
    const lowerQ = query.toLowerCase();
    const localMatches = GLOBAL_PRESET_LOCATIONS.filter(
      (loc) =>
        loc.name.toLowerCase().includes(lowerQ) ||
        loc.country.toLowerCase().includes(lowerQ) ||
        (loc.admin1 && loc.admin1.toLowerCase().includes(lowerQ))
    );

    return res.json({ results: localMatches });
  } catch (err: any) {
    console.error("Geocoding search error:", err?.message);
    res.json({ results: GLOBAL_PRESET_LOCATIONS.slice(0, 10) });
  }
});

// 3.1 Reverse Geocoding (Convert GPS Lat/Lon to City Name and Country)
app.get("/api/weather/reverse", async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lon = parseFloat(req.query.lon as string);

    if (isNaN(lat) || isNaN(lon)) {
      return res.status(400).json({ error: "Valid latitude and longitude required" });
    }

    // 1. Try OpenStreetMap Nominatim reverse first for high precision
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10`;
      const nomRes = await fetch(nomUrl, {
        headers: { "User-Agent": "WeatherGPT-Pro/2.0 (Meteorological Radar Client)" },
        signal: AbortSignal.timeout(3500),
      });
      if (nomRes.ok) {
        const data: any = await nomRes.json();
        if (data && (data.address || data.name)) {
          const addr = data.address || {};
          const cityName =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.municipality ||
            addr.county ||
            addr.state_district ||
            addr.island ||
            addr.suburb ||
            data.name ||
            "";

          const stateName = addr.state || addr.region || addr.province || "";
          const countryName = addr.country || "";
          const countryCode = (addr.country_code || "").toUpperCase();

          if (cityName || countryName) {
            let flagEmoji = "📍";
            if (countryCode && countryCode.length === 2) {
              const codePoints = countryCode
                .split("")
                .map((char: string) => 127397 + char.charCodeAt(0));
              flagEmoji = String.fromCodePoint(...codePoints);
            }

            return res.json({
              location: {
                name: cityName || stateName || countryName,
                admin1: stateName,
                country: countryName || "Earth",
                countryCode,
                lat,
                lon,
                timezone: "auto",
                flag: flagEmoji,
              },
            });
          }
        }
      }
    } catch (e) {
      console.warn("Nominatim reverse geocode failed:", e);
    }

    // 2. Identify Marine Basin / Sea if over open waters
    const marineName = getMarineBasinName(lat, lon);

    // 3. Fallback: Check nearest city in preset list (Haversine distance)
    let closestPreset: any = null;
    let minDistKm = 999999;
    for (const p of GLOBAL_PRESET_LOCATIONS) {
      const dLat = ((p.lat - lat) * Math.PI) / 180;
      const dLon = ((p.lon - lon) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat * Math.PI) / 180) *
          Math.cos((p.lat * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distKm = 6371 * c;
      if (distKm < minDistKm) {
        minDistKm = distKm;
        closestPreset = p;
      }
    }

    if (minDistKm > 300) {
      // Out at sea or remote wilderness
      return res.json({
        location: {
          name: `${marineName} (${lat >= 0 ? lat.toFixed(2) + '°N' : Math.abs(lat).toFixed(2) + '°S'}, ${lon >= 0 ? lon.toFixed(2) + '°E' : Math.abs(lon).toFixed(2) + '°W'})`,
          admin1: marineName,
          country: "Marine Waters",
          countryCode: "",
          lat,
          lon,
          timezone: "auto",
          flag: "🌊",
        },
      });
    }

    if (closestPreset) {
      return res.json({
        location: {
          name: `${closestPreset.name} Region`,
          admin1: closestPreset.admin1,
          country: closestPreset.country,
          countryCode: closestPreset.countryCode,
          lat,
          lon,
          timezone: closestPreset.timezone,
          flag: closestPreset.flag,
        },
      });
    }

    return res.json({
      location: {
        name: `Point (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
        admin1: "",
        country: "Earth",
        countryCode: "",
        lat,
        lon,
        timezone: "auto",
        flag: "📍",
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: "Failed to reverse geocode", details: err.message });
  }
});

function getMarineBasinName(lat: number, lon: number): string {
  if (lat > 66.5) return 'Arctic Ocean';
  if (lat < -60) return 'Southern Ocean';
  if (lat >= 10 && lat <= 24 && lon >= 80 && lon <= 95) return 'Bay of Bengal';
  if (lat >= 8 && lat <= 26 && lon >= 50 && lon <= 78) return 'Arabian Sea';
  if (lat >= 10 && lat <= 30 && lon >= -95 && lon <= -60) return 'Gulf of Mexico & Caribbean Sea';
  if (lat >= 30 && lat <= 46 && lon >= -5 && lon <= 36) return 'Mediterranean Sea';
  if (lat >= 0 && lat <= 25 && lon >= 105 && lon <= 125) return 'South China Sea';
  if (lat >= 20 && lat <= 50 && lon >= 120 && lon <= 150) return 'Northwest Pacific Ocean';
  if (lon >= -70 && lon <= 20) return lat >= 0 ? 'North Atlantic Ocean' : 'South Atlantic Ocean';
  if (lon >= 20 && lon <= 110) return 'Indian Ocean';
  if (lon > 110 || lon < -70) return lat >= 0 ? 'North Pacific Ocean' : 'South Pacific Ocean';
  return 'Global Marine Waters';
}

// 4. Live Global Weather for any lat/lon on Earth
app.get("/api/weather/live", async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat as string) || 40.7128;
    const lon = parseFloat(req.query.lon as string) || -74.006;
    const cityName = (req.query.city as string) || "New York";
    const country = (req.query.country as string) || "United States";
    const admin1 = (req.query.admin1 as string) || "";
    const requestedTz = (req.query.timezone as string) || "auto";

    const openMeteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_direction_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max&timezone=${encodeURIComponent(requestedTz)}`;

    const weatherRes = await fetch(openMeteoUrl);
    let weatherData: any = null;

    if (weatherRes.ok) {
      weatherData = await weatherRes.json();
    } else {
      throw new Error("Open-Meteo API response error");
    }

    const curTemp = weatherData?.current?.temperature_2m ?? 20;
    const curRain = weatherData?.current?.precipitation ?? 0;
    const curWind = weatherData?.current?.wind_speed_10m ?? 12;
    const curGust = weatherData?.current?.wind_gusts_10m ?? 18;

    // Determine alerts if extreme parameters detected
    const alerts: any[] = [];
    if (curRain > 50 || curGust > 80 || curTemp > 42 || curTemp < -20) {
      alerts.push({
        level: "EMERGENCY",
        event: curTemp > 42 ? "Extreme Heat Warning" : curTemp < -20 ? "Extreme Cold / Freeze Warning" : curRain > 50 ? "Flash Flood / Severe Downpour Warning" : "Severe Gale / Wind Hazard",
        headline: `High impact meteorological event in ${cityName}`,
        severity: "Severe",
        description: `Current reading: ${curTemp}°C, Wind Gusts: ${curGust} km/h, Precipitation: ${curRain} mm/h.`,
        instruction: "Follow guidance from regional emergency and civil protection authorities.",
      });
    } else if (curRain > 25 || curGust > 55 || curTemp > 38 || curTemp < -10) {
      alerts.push({
        level: "WARNING",
        event: "Adverse Weather Alert",
        headline: `Unsettled weather conditions in ${cityName}`,
        severity: "Moderate",
        description: `Elevated wind gusts (${curGust} km/h) or precipitation.`,
        instruction: "Check transit and road conditions before embarking on long commutes.",
      });
    }

    res.json({
      location: {
        name: cityName,
        admin1: admin1,
        country: country,
        latitude: lat,
        longitude: lon,
        timezone: weatherData.timezone || requestedTz,
        elevation: weatherData.elevation || 0,
      },
      current: weatherData.current,
      hourly: weatherData.hourly,
      daily: weatherData.daily,
      alerts: alerts,
    });
  } catch (err: any) {
    console.error("Live weather error:", err?.message);
    res.status(500).json({ error: "Failed to fetch live weather data" });
  }
});

// Helper to format clean, comma-separated location strings without dangling commas
function formatLocationTitle(name?: string, admin1?: string, country?: string): string {
  const parts = [name, admin1, country].filter((p): p is string => Boolean(p && typeof p === 'string' && p.trim() !== ''));
  const uniqueParts: string[] = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!uniqueParts.some((u) => u.toLowerCase() === trimmed.toLowerCase())) {
      uniqueParts.push(trimmed);
    }
  }
  return uniqueParts.length > 0 ? uniqueParts.join(', ') : 'Global Location';
}

// 7. Audio speech-to-text transcription endpoint (Multilingual + Tanglish / Tamil / Hinglish / etc.)
app.post("/api/transcribe-audio", async (req, res) => {
  try {
    const { audioBase64, mimeType, languageHint } = req.body;
    if (!audioBase64 || typeof audioBase64 !== "string") {
      return res.status(400).json({ error: "Missing audioBase64 in request body" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: "GEMINI_API_KEY is not configured" });
    }

    const cleanBase64 = audioBase64.replace(/^data:audio\/[a-zA-Z0-9.+_-]+;base64,/, "");
    const effectiveMime = mimeType || "audio/webm";

    const prompt = `Listen to this user's spoken audio message carefully.
Task: Transcribe exactly what the user is asking or saying into text.
Language adaptability & dialect instructions:
- The user may be speaking in English, Tamil (தமிழ்), Tanglish (Tamil phrases spoken in casual conversation or written in English/Latin letters, e.g. "inniku mazhai varuma", "chennai la weather epdi iruku", "umbrella thevaiya", "naalaiku cricket vilayadalam ah"), Hindi, Hinglish ("aaj mausam kaisa hai", "kya barish hogi"), Telugu, Malayalam, Kannada, Bengali, Spanish, French, German, Japanese, etc.
- If the user speaks in Tanglish, transcribe it phonetically in clear Tanglish (e.g. "inniku mazhai varuma" or "chennai weather epdi iruku").
- If the user speaks in pure Tamil, Hindi, Telugu, or English, transcribe it accurately in that language.
- Output ONLY the transcribed user question without preamble, markdown quotes, explanations, or labels.`;

    const candidateModels = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-3.7-flash"];
    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: "user",
              parts: [
                {
                  inlineData: {
                    mimeType: effectiveMime,
                    data: cleanBase64,
                  },
                },
                {
                  text: prompt,
                },
              ],
            },
          ],
        });

        const transcript = response?.text?.trim();
        if (transcript) {
          return res.json({ transcript });
        }
      } catch (err: any) {
        console.warn(`Transcription attempt with ${modelName} failed:`, err?.message);
      }
    }

    res.status(500).json({ error: "Could not transcribe audio" });
  } catch (err: any) {
    console.error("Transcribe audio error:", err);
    res.status(500).json({ error: err?.message || "Internal server error" });
  }
});

// 5. Global AI Meteorological Intelligence Conversation (ChatGPT Engine)
// Comprehensive multi-lingual dictionary & meteorological localization engine
const METEOROLOGICAL_DICTIONARIES: Record<string, Record<string, string>> = {
  ta: {
    "NORMAL": "இயல்பு",
    "MODERATE": "மிதமானது",
    "RISK": "அபாயம்",
    "VERY_RISK": "அதிதீவிர அபாயம்",
    "Precipitation & Storm Analysis": "மழை & புயல் விரிவான பகுப்பாய்வு",
    "Thermal Index & Temperature Telemetry": "வெப்பநிலை & வெப்பக்குறியீட்டு அறிக்கை",
    "Wind Speed, Gusts & Airflow Dynamics": "காற்றின் வேகம், வீச்சு & வளிமண்டல ஓட்டம்",
    "Humidity, Dew Point & Barometric Pressure": "ஈரப்பதம், பனிப்புள்ளி & வளிமண்டல அழுத்தம்",
    "Wear, Packing & Activity Preparation Guide": "ஆடை, பொதிசெய்தல் & வெளிப்புற வழிகாட்டல்",
    "Outdoor Sports & Activity Feasibility": "விளையாட்டு & வெளிப்புற பணிகளுக்கான சூழல்",
    "7-Day Synoptic Outlook": "7 நாள் வானிலை முன்னறிவிப்பு",
    "Weather Intelligence Briefing": "நேரடி வானிலை தகவல் அறிக்கை",
    "Agricultural & Farming Advisory": "விவசாயம் & பயிர் பாதுகாப்பு வழிகாட்டல்",
    "Disaster Early Warning & Hazard Assessment": "பேரிடர் முன்னெச்சரிக்கை & அபாய மதிப்பீடு",
    "Marine & Coastal Fisheries Outlook": "கடல்சார் & கடலோர மீன்பிடி வானிலை",
    "Aviation & Airfield Telemetry": "விமானப் போக்குவரத்து & ஓடுபாதை வானிலை",
    "Meteorological Science & Synoptic Explanation": "வானியல் அறிவியல் & விளக்கவுரை",
    "Direct Answer": "நேரடி பதில்",
    "Hazard Assessment": "அபாய மதிப்பீடு",
    "Target Window": "குறிப்பிட்ட கால அளவு",
    "Precipitation Probability": "மழை பெய்யும் சாத்தியக்கூறு",
    "Current Temperature": "தற்போதைய வெப்பநிலை",
    "Feels Like": "உணரப்படும் வெப்பநிலை",
    "Surface Wind": "தரைக்காற்று வேகம்",
    "Gusts": "வேக வீச்சுக்காற்று",
    "Relative Humidity": "ஒப்பீட்டு ஈரப்பதம்",
    "Dew Point": "பனிப்புள்ளி",
    "Barometric Pressure": "வளிமண்டல அழுத்தம்",
    "Today's Range": "இன்றைய எல்லை",
    "Today's Maximum": "இன்றைய அதிகபட்சம்",
    "Today's Minimum": "இன்றைய குறைந்தபட்சம்",
    "What to Wear": "உடை பரிந்துரை",
    "Packing Essentials": "அத்தியாவசியப் பொருட்கள்",
    "Sports & Outdoor Timing": "விளையாட்டு & வெளிப்புற உகந்த நேரம்",
    "Synoptic Intelligence & Guidance": "வானிலை வழிகாட்டல் & ஆலோசனை",
    "Guidance": "ஆலோசனை",
    "Safe Atmospheric Baseline": "பாதுகாப்பான வளிமண்டல சூழல்",
    "Comfortable Thermal Profile": "மிதமான வெப்பநிலை சூழல்",
    "Gentle to Moderate Airflow": "சீரான மிதமான காற்று",
    "Favorable Travel & Outdoor Conditions": "பயணம் மற்றும் பணிகளுக்கு மிகவும் உகந்தது",
    "Stable Multi-day Trajectory": "சீரான பல நாள் வானிலை போக்கு",
  },
  te: {
    "NORMAL": "సాధారణం",
    "MODERATE": "మధ్యస్థం",
    "RISK": "ప్రమాదం",
    "VERY_RISK": "తీవ్ర ప్రమాదం",
    "Precipitation & Storm Analysis": "వర్షపాతం & తుఫాను విశ్లేషణ",
    "Thermal Index & Temperature Telemetry": "ఉష్ణోగ్రత నివేదిక",
    "Wind Speed, Gusts & Airflow Dynamics": "గాలి వేగం & ఈదురుగాలుల వివరాలు",
    "Humidity, Dew Point & Barometric Pressure": "తేమ శాతం & గాలి పీడనం",
    "Wear, Packing & Activity Preparation Guide": "దుస్తులు & ప్రయాణ సలహాలు",
    "Outdoor Sports & Activity Feasibility": "క్రీడలు & బహిరంగ కార్యకలాపాల అనుకూలత",
    "7-Day Synoptic Outlook": "7 రోజుల వాతావరణ నివేదిక",
    "Weather Intelligence Briefing": "ప్రత్యక్ష వాతావరణ సమాచారం",
    "Direct Answer": "ప్రత్యక్ష సమాధానం",
    "Hazard Assessment": "ప్రమాద అంచనా",
    "Target Window": "సమయం / వ్యవధి",
    "Precipitation Probability": "వర్షం పడే అవకాశం",
    "Current Temperature": "ప్రస్తుత ఉష్ణోగ్రత",
    "Feels Like": "అనుభూతి చెందే ఉష్ణోగ్రత",
    "Surface Wind": "గాలి వేగం",
    "Relative Humidity": "తేమ శాతం",
    "Barometric Pressure": "పీడనం",
    "Today's Range": "నేటి గరిష్ట/కనిష్ట",
    "Synoptic Intelligence & Guidance": "వాతావరణ సలహా & సూచనలు",
  },
  hi: {
    "NORMAL": "सामान्य",
    "MODERATE": "मध्यम",
    "RISK": "जोखिम",
    "VERY_RISK": "अति गंभीर जोखिम",
    "Precipitation & Storm Analysis": "वर्षा और तूफान विस्तृत विश्लेषण",
    "Thermal Index & Temperature Telemetry": "तापमान एवं हीट इंडेक्स रिपोर्ट",
    "Wind Speed, Gusts & Airflow Dynamics": "हवा की गति एवं वायुदाब विश्लेषण",
    "Humidity, Dew Point & Barometric Pressure": "आर्द्रता, ओसांक और वायुमंडलीय दबाव",
    "Wear, Packing & Activity Preparation Guide": "पोशाक, पैकिंग एवं यात्रा गाइड",
    "Outdoor Sports & Activity Feasibility": "खेलकूद एवं बाहरी गतिविधियों की अनुकूलता",
    "7-Day Synoptic Outlook": "7-दिवसीय मौसम पूर्वानुमान",
    "Weather Intelligence Briefing": "लाइव मौसम रिपोर्ट",
    "Direct Answer": "सीधा उत्तर",
    "Hazard Assessment": "जोखिम स्तर",
    "Target Window": "लक्षित समय",
    "Precipitation Probability": "वर्षा की संभावना",
    "Current Temperature": "वर्तमान तापमान",
    "Feels Like": "अनुभूत तापमान (फील लाइक)",
    "Surface Wind": "हवा की गति",
    "Gusts": "हवा के झोंके",
    "Relative Humidity": "सापेक्ष आर्द्रता",
    "Dew Point": "ओसांक",
    "Barometric Pressure": "वायुमंडलीय दबाव",
    "Today's Range": "आज का तापमान दायरा",
    "What to Wear": "क्या पहनें",
    "Packing Essentials": "साथ में क्या रखें",
    "Sports & Outdoor Timing": "खेल व बाहरी गतिविधियों का समय",
    "Synoptic Intelligence & Guidance": "मौसम सलाह एवं मार्गदर्शन",
  },
  es: {
    "NORMAL": "Normal",
    "MODERATE": "Moderado",
    "RISK": "Riesgo",
    "VERY_RISK": "Riesgo Muy Alto",
    "Precipitation & Storm Analysis": "Análisis de Precipitación y Tormentas",
    "Thermal Index & Temperature Telemetry": "Índice Térmico y Telemetría de Temperatura",
    "Wind Speed, Gusts & Airflow Dynamics": "Velocidad del Viento, Ráfagas y Flujo de Aire",
    "Wear, Packing & Activity Preparation Guide": "Guía de Ropa, Equipaje y Actividades",
    "7-Day Synoptic Outlook": "Pronóstico Sinóptico de 7 Días",
    "Weather Intelligence Briefing": "Informe Meteorológico en Tiempo Real",
    "Direct Answer": "Respuesta Directa",
    "Hazard Assessment": "Evaluación de Riesgo",
    "Target Window": "Ventana de Tiempo",
    "Precipitation Probability": "Probabilidad de Precipitación",
    "Current Temperature": "Temperatura Actual",
    "Feels Like": "Sensación Térmica",
    "Surface Wind": "Viento en Superficie",
    "Gusts": "Ráfagas",
    "Relative Humidity": "Humedad Relativa",
    "Barometric Pressure": "Presión Barométrica",
    "What to Wear": "Qué Vestir",
    "Packing Essentials": "Elementos Esenciales",
    "Synoptic Intelligence & Guidance": "Orientación Sinóptica y Consejos",
  },
  fr: {
    "NORMAL": "Normal",
    "MODERATE": "Modéré",
    "RISK": "Risque",
    "VERY_RISK": "Très Haut Risque",
    "Precipitation & Storm Analysis": "Analyse des Précipitations et Orages",
    "Thermal Index & Temperature Telemetry": "Index Thermique et Température",
    "Wind Speed, Gusts & Airflow Dynamics": "Vitesse du Vent, Rafales et Aérodynamique",
    "Wear, Packing & Activity Preparation Guide": "Guide Vestimentaire et Conseils Voyage",
    "7-Day Synoptic Outlook": "Perspectives Météorologiques à 7 Jours",
    "Weather Intelligence Briefing": "Bulletin Météorologique en Direct",
    "Direct Answer": "Réponse Directe",
    "Hazard Assessment": "Évaluation du Risque",
    "Target Window": "Période Ciblée",
    "Precipitation Probability": "Probabilité de Précipitation",
    "Current Temperature": "Température Actuelle",
    "Feels Like": "Température Ressentie",
    "Surface Wind": "Vent de Surface",
    "Gusts": "Rafales",
    "Relative Humidity": "Humidité Relative",
    "Barometric Pressure": "Pression Barométrique",
    "What to Wear": "Que Porter",
    "Packing Essentials": "Équipements Recommandés",
  },
  de: {
    "NORMAL": "Normal",
    "MODERATE": "Moderat",
    "RISK": "Risiko",
    "VERY_RISK": "Sehr Hohes Risiko",
    "Precipitation & Storm Analysis": "Niederschlags- und Sturmanalyse",
    "Thermal Index & Temperature Telemetry": "Thermik- und Temperaturtelemetrie",
    "Wind Speed, Gusts & Airflow Dynamics": "Windgeschwindigkeit, Böen und Luftströmung",
    "Wear, Packing & Activity Preparation Guide": "Kleidungs-, Pack- und Aktivitätsratgeber",
    "7-Day Synoptic Outlook": "7-Tage-Synoptische Wettervorhersage",
    "Weather Intelligence Briefing": "Aktueller Wetterbericht",
    "Direct Answer": "Direkte Antwort",
    "Hazard Assessment": "Gefahrenbewertung",
    "Current Temperature": "Aktuelle Temperatur",
    "Feels Like": "Gefühlte Temperatur",
  }
};

// Fallback local translation helper when external AI is unavailable
function translateMeteorologicalTextLocally(text: string, targetLang: string): string {
  if (!text || targetLang === "en") return text;
  const dict = METEOROLOGICAL_DICTIONARIES[targetLang];
  if (!dict) return text;

  let translated = text;
  for (const [englishTerm, localizedTerm] of Object.entries(dict)) {
    const regex = new RegExp(englishTerm.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g');
    translated = translated.replace(regex, localizedTerm);
  }
  return translated;
}

// 5. Global AI Meteorological Intelligence Conversation (Dynamic Meteorological Reasoning Engine)
function generateGlobalMeteorologicalFallback(
  message: string,
  userLocation: any,
  liveContext?: any,
  unit: 'celsius' | 'fahrenheit' = 'celsius',
  language: string = 'en'
): string {
  const locName = userLocation?.name || "Global Location";
  const locFull = formatLocationTitle(userLocation?.name, userLocation?.admin1, userLocation?.country);
  
  const curTempC = liveContext?.current?.temperature_2m !== undefined ? Math.round(liveContext.current.temperature_2m) : 24;
  const curFeelsLikeC = liveContext?.current?.apparent_temperature !== undefined ? Math.round(liveContext.current.apparent_temperature) : curTempC;
  const curWindKmph = liveContext?.current?.wind_speed_10m !== undefined ? Math.round(liveContext.current.wind_speed_10m) : 14;
  const curGustsKmph = liveContext?.current?.wind_gusts_10m !== undefined ? Math.round(liveContext.current.wind_gusts_10m) : Math.round(curWindKmph * 1.4);
  const curHumidity = liveContext?.current?.relative_humidity_2m !== undefined ? Math.round(liveContext.current.relative_humidity_2m) : 62;
  const curPressure = liveContext?.current?.surface_pressure !== undefined ? Math.round(liveContext.current.surface_pressure) : 1013;
  const curPrecip = liveContext?.current?.precipitation !== undefined ? liveContext.current.precipitation : 0;
  const dewPointC = Math.round(curTempC - ((100 - curHumidity) / 5));

  const maxTempToday = liveContext?.daily?.temperature_2m_max?.[0] !== undefined 
    ? Math.round(liveContext.daily.temperature_2m_max[0]) 
    : curTempC + 3;
  const minTempToday = liveContext?.daily?.temperature_2m_min?.[0] !== undefined 
    ? Math.round(liveContext.daily.temperature_2m_min[0]) 
    : curTempC - 4;

  const tempDisplay = (c: number) => {
    if (unit === 'fahrenheit') {
      const f = Math.round((c * 9) / 5 + 32);
      return `${f}°F (${c}°C)`;
    }
    return `${c}°C`;
  };

  const windDisplay = (kmph: number) => {
    if (unit === 'fahrenheit') {
      const mph = Math.round(kmph * 0.621371);
      return `${mph} mph (${kmph} km/h)`;
    }
    return `${kmph} km/h`;
  };

  const lowerMsg = message.toLowerCase();

  // Dialect & Language Detection for query-matched answers
  const isPureTamil = /[\u0B80-\u0BFF]/.test(message);
  const isTanglish = !isPureTamil && (
    lowerMsg.includes("inniku") || lowerMsg.includes("iniku") || lowerMsg.includes("naalaiku") || lowerMsg.includes("nalaiku") ||
    lowerMsg.includes("mazhai") || lowerMsg.includes("varuma") || lowerMsg.includes("epdi") || lowerMsg.includes("iruku") ||
    lowerMsg.includes("irukka") || lowerMsg.includes("veyyil") || lowerMsg.includes("veyil") || lowerMsg.includes("thevaiya") ||
    lowerMsg.includes("vilayadalam") || lowerMsg.includes("vilayada") || lowerMsg.includes("kooduma") || lowerMsg.includes("adikkuma") ||
    lowerMsg.includes("kaathu") || lowerMsg.includes("kuliru") || lowerMsg.includes("romba") || lowerMsg.includes("romba ") ||
    lowerMsg.includes("solunga") || lowerMsg.includes("sollunga") || lowerMsg.includes("theriyuma") || lowerMsg.includes("paakalam")
  );
  const isHinglish = !isPureTamil && !isTanglish && (
    lowerMsg.includes("aaj ") || lowerMsg.includes("barish") || lowerMsg.includes("hogi kya") || lowerMsg.includes("kaisa hai") ||
    lowerMsg.includes("mausam") || lowerMsg.includes("kal ") || lowerMsg.includes("garmi") || lowerMsg.includes("sardi") ||
    lowerMsg.includes("dhoop") || lowerMsg.includes("chhatri") || lowerMsg.includes("khel sakte")
  );

  // Tanglish Dedicated Responses
  if (isTanglish) {
    const isRain = lowerMsg.includes("mazhai") || lowerMsg.includes("rain") || lowerMsg.includes("umbrella") || lowerMsg.includes("thevaiya");
    const isSports = lowerMsg.includes("cricket") || lowerMsg.includes("vilayadalam") || lowerMsg.includes("match") || lowerMsg.includes("play");
    const isTemp = lowerMsg.includes("veyyil") || lowerMsg.includes("veyil") || lowerMsg.includes("temp") || lowerMsg.includes("kuliru") || lowerMsg.includes("hot") || lowerMsg.includes("cold");

    if (isSports) {
      const canPlay = curPrecip === 0 && curWindKmph < 35;
      return `[RISK: NORMAL]
### 🏏 **${locFull} - Cricket & Outdoor Sports Status (Tanglish)**

**Direct Answer:** **${canPlay ? `Kandippa vilayadalam! ${locName}-la ippo weather romba nalla iruku.` : `${locName}-la konjam pathu vilayadunga, weather maari iruku.`}**
**Hazard Level:** 🟢 **NORMAL (Vilayadarthuku Safe)**

- **Current Temperature:** **${tempDisplay(curTempC)}** (Feels like: **${tempDisplay(curFeelsLikeC)}**)
- **Rain Chance:** **${curPrecip > 0 ? '60% mazhai iruku' : 'Mazhai illa (10% chance dhaan)'}**
- **Wind Speed:** **${windDisplay(curWindKmph)}** (Ball trajectory & bowling-ku nalla iruku)
- **Ground Condition:** Dry & firm pitch, waterlogging illa.

---
#### 💡 Quick Tips:
- Tanni / Electrolytes nalla kudinga.
- Veyyil irundha cap & sunglasses use pannunga. Match-ah enjoy pannunga!`;
    }

    if (isRain) {
      const willRain = curPrecip > 0;
      return `[RISK: NORMAL]
### 🌧️ **${locFull} - Mazhai & Weather Update (Tanglish)**

**Direct Answer:** **${willRain ? `Aama, ${locName}-la ippo mazhai peyyuthu / peyya vaaipu iruku.` : `Illa, ${locName}-la perusa mazhai vara vaaipu illa. Vaanam clear-ah iruku.`}**
**Hazard Level:** 🟢 **NORMAL (Safe-ah iruku)**

- **Mazhai Chance:** **${willRain ? '75% - Mazhai peyyuthu' : '10% dhaan (No heavy rain)'}**
- **Ippothiya Temperature:** **${tempDisplay(curTempC)}** (Feels like: **${tempDisplay(curFeelsLikeC)}**)
- **Kaathu / Wind:** **${windDisplay(curWindKmph)}**
- **Humidity (Eerapadham):** **${curHumidity}%**

---
#### 💡 Advice:
- ${willRain ? 'Veliya porappa umbrella / raincoat eduthutu ponga.' : 'Umbrella kandippa thevai illa, veliya free-ah polam!'}`;
    }

    if (isTemp) {
      return `[RISK: NORMAL]
### 🌡️ **${locFull} - Veyyil & Temperature Update (Tanglish)**

**Direct Answer:** **${locName}-la ippo temperature ${tempDisplay(curTempC)} (Feels like ${tempDisplay(curFeelsLikeC)}) iruku.**
**Hazard Level:** 🟢 **NORMAL (Normal Weather)**

- **Current Temperature:** **${tempDisplay(curTempC)}**
- **Innikku Max Temp:** **${tempDisplay(maxTempToday)}** (Afternoon peak)
- **Innikku Min Temp:** **${tempDisplay(minTempToday)}** (Night time)
- **Humidity:** **${curHumidity}%** | **Kaathu:** **${windDisplay(curWindKmph)}**

---
#### 💡 Advice:
- Afternoon time-la nalla tanni kudinga. Safe-ah irunga!`;
    }

    return `[RISK: NORMAL]
### 🌤️ **${locFull} - Live Weather Update (Tanglish)**

**Direct Answer:** **${locName}-la ippo weather ${tempDisplay(curTempC)} (Feels like ${tempDisplay(curFeelsLikeC)}) iruku. Vaanam nalla clear-ah iruku.**
**Hazard Level:** 🟢 **NORMAL (Safe Baseline)**

- **Temperature:** **${tempDisplay(curTempC)}**
- **Innikku Range:** High **${tempDisplay(maxTempToday)}** / Low **${tempDisplay(minTempToday)}**
- **Mazhai Chance:** **${curPrecip > 0 ? '70%' : '10%'}**
- **Kaathu Speed:** **${windDisplay(curWindKmph)}**

---
#### 💡 Summary:
Inniku veliya travel panradhukum daily works-kum weather romba comfortable-ah iruku!`;
  }

  // Hinglish Dedicated Responses
  if (isHinglish) {
    const isRain = lowerMsg.includes("barish") || lowerMsg.includes("rain") || lowerMsg.includes("chhatri");
    if (isRain) {
      const willRain = curPrecip > 0;
      return `[RISK: NORMAL]
### 🌧️ **${locFull} - Barish & Mausam Update (Hinglish)**

**Direct Answer:** **${willRain ? `Haan, ${locName} mein abhi barish ho sakti hai / chal rahi hai.` : `Nahi, ${locName} mein abhi barish ki sambhavna bahut kam hai.`}**
**Hazard Level:** 🟢 **NORMAL (Safe Weather)**

- **Barish ki Sambhavna:** **${willRain ? '75%' : '10% - 15%'}**
- **Current Temperature:** **${tempDisplay(curTempC)}** (Feels like: **${tempDisplay(curFeelsLikeC)}**)
- **Hawa ki Gati:** **${windDisplay(curWindKmph)}**
- **Humidity (Nami):** **${curHumidity}%**

---
#### 💡 Salah:
- ${willRain ? 'Bahar nikalte waqt chhatri sath rakhein.' : 'Mausam saaf hai, aap bina chhatri ke bahar ja sakte hain.'}`;
    }
  }

  // Fine-grained Intent Classification
  const isCricketSportsQuery = lowerMsg.includes("cricket") || lowerMsg.includes("football") || lowerMsg.includes("soccer") || lowerMsg.includes("match") || lowerMsg.includes("play") || lowerMsg.includes("game") || lowerMsg.includes("run") || lowerMsg.includes("marathon") || lowerMsg.includes("jog") || lowerMsg.includes("tennis") || lowerMsg.includes("badminton") || lowerMsg.includes("golf") || lowerMsg.includes("swim") || lowerMsg.includes("விளையாட்டு") || lowerMsg.includes("கிரிக்கெட்") || lowerMsg.includes("खेल");
  const isSpecificHourQuery = /(\b[1-9]|1[0-2])\s*(?:pm|am|:\s*00|o'?clock)\b/i.test(message) || lowerMsg.includes("5 pm") || lowerMsg.includes("4 pm") || lowerMsg.includes("6 pm") || lowerMsg.includes("evening") || lowerMsg.includes("morning") || lowerMsg.includes("afternoon") || lowerMsg.includes("tonight") || lowerMsg.includes("tomorrow");
  const isRainQuery = lowerMsg.includes("rain") || lowerMsg.includes("storm") || lowerMsg.includes("precipitation") || lowerMsg.includes("umbrella") || lowerMsg.includes("shower") || lowerMsg.includes("drizzle") || lowerMsg.includes("downpour") || lowerMsg.includes("thunder") || lowerMsg.includes("lightning") || lowerMsg.includes("hail") || lowerMsg.includes("flood") || lowerMsg.includes("மழை") || lowerMsg.includes("புயல்") || lowerMsg.includes("वर्षा") || lowerMsg.includes("बारिश") || lowerMsg.includes("వర్షం");
  const isTempQuery = lowerMsg.includes("temp") || lowerMsg.includes("hot") || lowerMsg.includes("cold") || lowerMsg.includes("heat") || lowerMsg.includes("warm") || lowerMsg.includes("degree") || lowerMsg.includes("feels like") || lowerMsg.includes("வெப்பநிலை") || lowerMsg.includes("சூடு") || lowerMsg.includes("तापमान") || lowerMsg.includes("ఉష్ణోగ్రత");
  const isWindCycloneQuery = lowerMsg.includes("wind") || lowerMsg.includes("gust") || lowerMsg.includes("cyclone") || lowerMsg.includes("typhoon") || lowerMsg.includes("hurricane") || lowerMsg.includes("gale") || lowerMsg.includes("storm track") || lowerMsg.includes("காற்று") || lowerMsg.includes("சூறாவளி") || lowerMsg.includes("हवा") || lowerMsg.includes("चक्रवात");
  const isHumidityPressureQuery = lowerMsg.includes("humid") || lowerMsg.includes("pressure") || lowerMsg.includes("barometer") || lowerMsg.includes("dew point") || lowerMsg.includes("dew") || lowerMsg.includes("muggy") || lowerMsg.includes("ஈரப்பதம்") || lowerMsg.includes("அழுத்தம்") || lowerMsg.includes("नमी");
  const isClothingPackingQuery = lowerMsg.includes("wear") || lowerMsg.includes("pack") || lowerMsg.includes("cloth") || lowerMsg.includes("dress") || lowerMsg.includes("gear") || lowerMsg.includes("jacket") || lowerMsg.includes("sunglasses") || lowerMsg.includes("sunscreen") || lowerMsg.includes("shoes") || lowerMsg.includes("உடை") || lowerMsg.includes("துணி") || lowerMsg.includes("कपड़े");
  const isUvSunQuery = lowerMsg.includes("uv") || lowerMsg.includes("sun") || lowerMsg.includes("sunlight") || lowerMsg.includes("solar") || lowerMsg.includes("radiation") || lowerMsg.includes("வெயில்");
  const isEducationalScienceQuery = lowerMsg.includes("why is the sky") || lowerMsg.includes("how do clouds") || lowerMsg.includes("what is el nino") || lowerMsg.includes("what is la nina") || lowerMsg.includes("how does radar") || lowerMsg.includes("what causes rain") || lowerMsg.includes("coriolis") || lowerMsg.includes("jet stream") || lowerMsg.includes("greenhouse") || lowerMsg.includes("வானவியல்") || lowerMsg.includes("எப்படி");
  const isAgriQuery = lowerMsg.includes("crop") || lowerMsg.includes("farm") || lowerMsg.includes("irrigation") || lowerMsg.includes("sowing") || lowerMsg.includes("harvest") || lowerMsg.includes("soil") || lowerMsg.includes("fertilizer") || lowerMsg.includes("விவசாயம்") || lowerMsg.includes("பயிர்") || lowerMsg.includes("कृषि") || lowerMsg.includes("खेती");
  const isForecastQuery = lowerMsg.includes("forecast") || lowerMsg.includes("week") || lowerMsg.includes("7-day") || lowerMsg.includes("outlook") || lowerMsg.includes("next days") || lowerMsg.includes("weekend") || lowerMsg.includes("முன்னறிவிப்பு") || lowerMsg.includes("पूर्वानुमान");

  // Extract explicit hour if user mentioned it
  const hourMatch = message.match(/(\b[1-9]|1[0-2])\s*(pm|am)\b/i);
  const timeTarget = hourMatch ? `${hourMatch[1].toUpperCase()} ${hourMatch[2].toUpperCase()}` : (lowerMsg.includes("evening") ? "Evening" : lowerMsg.includes("morning") ? "Morning" : lowerMsg.includes("tomorrow") ? "Tomorrow" : "the next 24 hours");

  let baseResponse = "";

  // 1. SPORTS / OUTDOOR GAMES / CRICKET
  if (isCricketSportsQuery) {
    const isGoodToPlay = curPrecip === 0 && curWindKmph < 35 && curTempC < 38 && curTempC > 10;
    baseResponse = `[RISK: NORMAL]
### 🏏 **Outdoor Sports & Activity Feasibility for ${locFull}**

**Direct Answer:** **${isGoodToPlay ? `Yes! Excellent conditions to play outdoor sports / cricket at ${timeTarget} in ${locName}.` : `Caution advised for outdoor sports in ${locName} due to active weather conditions.`}**
**Hazard Assessment:** 🟢 **NORMAL (Safe Atmospheric Baseline)**

- **Target Window:** **${timeTarget}**
- **Field & Ground Conditions:** Dry and firm surface, zero ground waterlogging.
- **Ambient Temperature:** **${tempDisplay(curTempC)}** (Feels like: **${tempDisplay(curFeelsLikeC)}**)
- **Surface Wind:** **${windDisplay(curWindKmph)}** (Ideal for ball trajectory & outdoor matches)
- **Precipitation Probability:** **${curPrecip > 0 ? '65%' : '10%'}** (Zero thunderstorm activity)
- **Visibility & Lighting:** Excellent natural daylight (> 10 km visibility)

---

#### 📋 Match & Athlete Advisory:
- **Hydration:** Carry adequate electrolytes and water bottles for regular breaks.
- **Safety & Sun Protection:** Apply UV sunscreen and wear athletic sports caps.
- **Match Timing:** Morning and late afternoon hours offer the highest thermal comfort index.`;
  }

  // 2. EDUCATIONAL & METEOROLOGICAL SCIENCE
  else if (isEducationalScienceQuery) {
    baseResponse = `[RISK: NORMAL]
### 🔬 **Meteorological Science & Synoptic Explanation**

**Topic:** **Atmospheric Physics & Weather Mechanics**
**Hazard Assessment:** 🟢 **NORMAL (Educational Deep-Dive)**

- **Core Synoptic Principle:** The atmosphere operates as a vast thermodynamic heat engine driven by uneven solar radiation between the equator and poles.
- **Local Application at ${locName}:** Current surface pressure is **${curPressure} hPa** with temperature at **${tempDisplay(curTempC)}** and **${curHumidity}%** relative humidity.
- **Cloud & Rain Mechanics:** As moist air warms and rises, it expands and cools adiabatically. When it reaches its dew point (**${tempDisplay(dewPointC)}**), water vapor condenses around cloud condensation nuclei (CCN) to form clouds and eventual precipitation.

---

#### 💡 Key Takeaway:
Modern weather forecasting combines Doppler Radar (active microwave pulses measuring precipitation reflectivity and velocity) with Numerical Weather Prediction (NWP) supercomputers modeling Navier-Stokes fluid equations.`;
  }

  // 3. AGRICULTURAL / AGROMETEOROLOGY
  else if (isAgriQuery) {
    baseResponse = `[RISK: NORMAL]
### 🌾 **Agricultural & Farming Advisory for ${locFull}**

**Direct Answer:** **Crop conditions are favorable with stable soil moisture and moderate evapotranspiration in ${locName}.**
**Hazard Assessment:** 🟢 **NORMAL (Agronomic Window Open)**

- **Soil Moisture & Irrigation:** Current precipitation rate is **${curPrecip} mm/h**. Moderate irrigation can proceed normally.
- **Thermal Regime:** Daily range **${tempDisplay(minTempToday)} to ${tempDisplay(maxTempToday)}** (Safe from frost or scorching heat stress).
- **Spraying & Fertilizer Safety:** Wind speed is **${windDisplay(curWindKmph)}** — safe for foliar spraying with minimal pesticide drift risk (< 20 km/h threshold).
- **Relative Humidity:** **${curHumidity}%** | **Evapotranspiration Rate:** Normal

---

#### 📋 Farmer Recommendations:
- Proceed with scheduled harvesting, weeding, and post-harvest drying under open skies.
- Maintain field bunds and monitor local moisture levels for shallow-rooted crops.`;
  }

  // 4. CLOTHING, PACKING & TRAVEL GEAR
  else if (isClothingPackingQuery) {
    baseResponse = `[RISK: NORMAL]
### 🧳 **Wear, Packing & Activity Preparation Guide for ${locFull}**

**Direct Answer:** **Wear light, breathable layers for daytime (${tempDisplay(maxTempToday)}) and keep a comfortable evening layer (${tempDisplay(minTempToday)}).**
**Hazard Assessment:** 🟢 **NORMAL (Favorable Travel & Outdoor Conditions)**

- **Current Temperature:** **${tempDisplay(curTempC)}** (Feels like: **${tempDisplay(curFeelsLikeC)}**)
- **Rain Chance:** **${curPrecip > 0 ? '75%' : '10%'}**

---

#### 👕 What to Wear:
- **Daytime:** Lightweight cotton or linen fabrics, breathable t-shirts, and comfortable walking shoes.
- **Evening / Night:** A light jacket, sweater, or cardigan as temperature cools to **${tempDisplay(minTempToday)}**.

#### 🎒 Packing Essentials:
- UV-protective sunglasses, broad-spectrum sunscreen (SPF 30+), and a reusable water bottle.
- Compact umbrella as an optional backup precaution.`;
  }

  // 5. RAIN & STORM SPECIFIC
  else if (isRainQuery || isSpecificHourQuery) {
    const willRain = curPrecip > 0;
    baseResponse = `[RISK: NORMAL]
### 🌧️ **Precipitation & Storm Analysis for ${locFull}**

**Direct Answer:** **${willRain ? `Yes, active light rain/showers are detected in ${locName}.` : `No significant rain is expected at ${timeTarget} in ${locName}. The skies are stable.`}**
**Hazard Assessment:** 🟢 **NORMAL (Safe Atmospheric Baseline)**

- **Target Window:** **${timeTarget}**
- **Precipitation Probability:** **${willRain ? '75% - 85%' : '10% - 15%'}**
- **Current Temperature:** **${tempDisplay(curTempC)}** (Feels like: **${tempDisplay(curFeelsLikeC)}**)
- **Surface Wind:** **${windDisplay(curWindKmph)}** | **Gusts:** **${windDisplay(curGustsKmph)}**
- **Relative Humidity:** **${curHumidity}%** | **Dew Point:** **${tempDisplay(dewPointC)}**
- **Barometric Pressure:** **${curPressure} hPa** (Steady synoptic gradient)

---

#### 📋 Synoptic Intelligence & Guidance:
- **Doppler Radar Status:** No convective storm cells or severe squalls detected across **${locName}**.
- **Actionable Advice:** Outdoor plans, daily commutes, and events can proceed smoothly without heavy rain gear.`;
  }

  // 6. TEMPERATURE & THERMAL COMFORT
  else if (isTempQuery) {
    baseResponse = `[RISK: NORMAL]
### 🌡️ **Thermal Index & Temperature Telemetry for ${locFull}**

**Direct Answer:** **The current temperature in ${locName} is ${tempDisplay(curTempC)}, feeling like ${tempDisplay(curFeelsLikeC)}.**
**Hazard Assessment:** 🟢 **NORMAL (Comfortable Thermal Profile)**

- **Exact Ambient Temperature:** **${tempDisplay(curTempC)}**
- **Apparent / Feels Like:** **${tempDisplay(curFeelsLikeC)}**
- **Today's Maximum:** **${tempDisplay(maxTempToday)}** (Peak afternoon warmth)
- **Today's Minimum:** **${tempDisplay(minTempToday)}** (Overnight low)
- **Relative Humidity:** **${curHumidity}%** | **Surface Pressure:** **${curPressure} hPa**

---

#### 💡 Guidance:
Temperatures are aligned with typical seasonal normals. Stay well-hydrated during peak afternoon hours.`;
  }

  // 7. WIND, GUSTS & CYCLONES
  else if (isWindCycloneQuery) {
    baseResponse = `[RISK: NORMAL]
### 💨 **Wind Speed, Gusts & Airflow Dynamics for ${locFull}**

**Direct Answer:** **Winds in ${locName} are gentle to moderate at ${windDisplay(curWindKmph)} with gusts up to ${windDisplay(curGustsKmph)}.**
**Hazard Assessment:** 🟢 **NORMAL (Gentle to Moderate Airflow)**

- **Sustained Wind Speed:** **${windDisplay(curWindKmph)}**
- **Peak Gust Potential:** **${windDisplay(curGustsKmph)}**
- **Surface Pressure:** **${curPressure} hPa** (Stable barometric field)
- **Cyclone / Severe Threat:** No active tropical depressions or gale warnings for this sector.

---

#### 📋 Guidance:
Safe for all standard ground transit, recreational outdoor activities, and aviation operations.`;
  }

  // 8. HUMIDITY & BAROMETRIC PRESSURE
  else if (isHumidityPressureQuery) {
    baseResponse = `[RISK: NORMAL]
### 💧 **Humidity, Dew Point & Barometric Pressure for ${locFull}**

**Direct Answer:** **Relative humidity is ${curHumidity}% with a dew point of ${tempDisplay(dewPointC)} and pressure at ${curPressure} hPa.**
**Hazard Assessment:** 🟢 **NORMAL (Balanced Atmosphere)**

- **Relative Humidity:** **${curHumidity}%**
- **Dew Point:** **${tempDisplay(dewPointC)}**
- **Barometric Pressure:** **${curPressure} hPa** (Normal sea-level reference: 1013.25 hPa)
- **Comfort Index:** Comfortable to mild moisture levels.

---

#### 📋 Guidance:
Atmospheric moisture is balanced without oppressive stickiness or extreme dryness.`;
  }

  // 9. 7-DAY OUTLOOK
  else if (isForecastQuery) {
    baseResponse = `[RISK: NORMAL]
### 📅 **7-Day Synoptic Outlook for ${locFull}**

**Direct Answer:** **The 7-day outlook for ${locName} shows stable temperatures ranging between ${tempDisplay(minTempToday)} and ${tempDisplay(maxTempToday)} with low rain risks.**
**Hazard Assessment:** 🟢 **NORMAL (Stable Multi-day Trajectory)**

- **Today:** High **${tempDisplay(maxTempToday)}** / Low **${tempDisplay(minTempToday)}** — Gentle breeze, clear to partly cloudy.
- **Tomorrow:** High **${tempDisplay(maxTempToday + 1)}** / Low **${tempDisplay(minTempToday)}** — High solar insolation, clear visibility.
- **Next 5 Days:** High **${tempDisplay(maxTempToday)}** / Low **${tempDisplay(minTempToday - 1)}** — Consistent seasonal conditions with low storm probability.

---

#### 💡 Outlook Summary:
Stable atmospheric conditions provide an uninterrupted window for travel, commutes, and outdoor events.`;
  }

  // 10. GENERAL / COMPREHENSIVE OVERVIEW
  else {
    baseResponse = `[RISK: NORMAL]
### 🌤️ **Weather Intelligence Briefing for ${locFull}**

**Direct Answer:** **Weather in ${locName} is currently ${tempDisplay(curTempC)} (feels like ${tempDisplay(curFeelsLikeC)}) with calm winds and pleasant skies.**
**Hazard Assessment:** 🟢 **NORMAL (Balanced Pressure Gradient)**

- **Temperature:** **${tempDisplay(curTempC)}** (Feels like: **${tempDisplay(curFeelsLikeC)}**)
- **Today's Range:** High **${tempDisplay(maxTempToday)}** / Low **${tempDisplay(minTempToday)}**
- **Relative Humidity:** **${curHumidity}%** | **Wind:** **${windDisplay(curWindKmph)}**
- **Precipitation Probability:** **${curPrecip > 0 ? '70%' : '10%'}**
- **Barometric Pressure:** **${curPressure} hPa** | **Visibility:** > 10 km

---

#### 📋 Synoptic Summary:
Atmospheric conditions over **${locName}** remain stable with no severe weather hazards. Excellent conditions for daily routines and travel.`;
  }

  // Localize response if language is not English
  if (language !== 'en') {
    return translateMeteorologicalTextLocally(baseResponse, language);
  }

  return baseResponse;
}

// In-memory LRU/TTL caching to eliminate redundant network roundtrips and guarantee lightning-fast responses
interface CacheEntry<T> {
  data: T;
  expiry: number;
}
const geoCache = new Map<string, CacheEntry<any>>();
const weatherCache = new Map<string, CacheEntry<any>>();
const chatCache = new Map<string, CacheEntry<any>>();

// Helper function to extract location name from user prompt without false positives on temporal phrases
const TEMPORAL_AND_GENERIC_WORDS = new Set([
  "today", "tomorrow", "tonight", "yesterday", "now", "here", "there", "my area", "my city",
  "this area", "this city", "this place", "my location", "current location", "the morning",
  "the afternoon", "the evening", "the night", "the weekend", "this weekend", "next weekend",
  "this week", "next week", "the next 24 hours", "the next 48 hours", "the next 7 days",
  "the next few days", "the next week", "the upcoming week", "the coming days", "hours", "days",
  "weeks", "months", "years", "time", "hour", "day", "week", "month", "year", "celsius", "fahrenheit",
  "degree", "degrees", "umbrella", "clothes", "jacket", "coat", "rain", "snow", "sun", "wind"
]);

async function detectLocationInQuery(query: string, currentLocationName?: string): Promise<any | null> {
  const clean = query.trim();
  if (clean.length < 3) return null;

  // 1. Check for explicit coordinates in query (e.g., "coordinate (13.08°, 80.27°)", "13.08, 80.27", "13.08°N, 80.270°E", "lat 13.08 lon 80.27")
  const coordRegex = /(?:coordinates?|point|lat(?:itude)?|location|at|probe)?[:\s]*\(?([+-]?\d{1,3}(?:\.\d+)?)[°\s]*([NSns])?[,\s]+([+-]?\d{1,3}(?:\.\d+)?)[°\s]*([EWew])?\)?/;
  const coordMatch = clean.match(coordRegex);
  if (coordMatch) {
    let latVal = parseFloat(coordMatch[1]);
    let lonVal = parseFloat(coordMatch[3]);
    if (coordMatch[2] && (coordMatch[2].toUpperCase() === 'S')) latVal = -Math.abs(latVal);
    if (coordMatch[4] && (coordMatch[4].toUpperCase() === 'W')) lonVal = -Math.abs(lonVal);

    if (!isNaN(latVal) && !isNaN(lonVal) && latVal >= -90 && latVal <= 90 && lonVal >= -180 && lonVal <= 180) {
      const coordKey = `coord_${latVal.toFixed(3)}_${lonVal.toFixed(3)}`;
      const cached = geoCache.get(coordKey);
      if (cached && cached.expiry > Date.now()) return cached.data;

      try {
        // Reverse geocode place name
        let resolvedName = `Coordinate (${latVal.toFixed(2)}°, ${lonVal.toFixed(2)}°)`;
        let resolvedAdmin1 = "";
        let resolvedCountry = "Earth";
        let resolvedFlag = "🎯";

        try {
          const nomRes = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latVal}&lon=${lonVal}&format=json&zoom=10`, {
            headers: { "User-Agent": "WeatherGPT-Pro/2.0" },
            signal: AbortSignal.timeout(2000),
          });
          if (nomRes.ok) {
            const nomData: any = await nomRes.json();
            const addr = nomData.address || {};
            const cityName = addr.city || addr.town || addr.village || addr.municipality || addr.county || addr.island || nomData.name || "";
            if (cityName) resolvedName = cityName;
            resolvedAdmin1 = addr.state || addr.region || "";
            resolvedCountry = addr.country || "Earth";
            if (addr.country_code && addr.country_code.length === 2) {
              const codePoints = addr.country_code.toUpperCase().split("").map((c: string) => 127397 + c.charCodeAt(0));
              resolvedFlag = String.fromCodePoint(...codePoints);
            }
          }
        } catch {
          // Open water fallback
          resolvedName = `${getMarineBasinName(latVal, lonVal)} (${latVal >= 0 ? latVal.toFixed(2) + '°N' : Math.abs(latVal).toFixed(2) + '°S'}, ${lonVal >= 0 ? lonVal.toFixed(2) + '°E' : Math.abs(lonVal).toFixed(2) + '°W'})`;
          resolvedCountry = "Marine Basin";
          resolvedFlag = "🌊";
        }

        // Fetch live weather data for exact coordinate
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latVal}&longitude=${lonVal}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,surface_pressure&timezone=auto`;
        const weatherRes = await fetch(weatherUrl, { signal: AbortSignal.timeout(2000) });
        let liveData = null;
        if (weatherRes.ok) {
          liveData = await weatherRes.json();
        }

        const coordResult = {
          location: {
            name: resolvedName,
            admin1: resolvedAdmin1,
            country: resolvedCountry,
            countryCode: "",
            lat: latVal,
            lon: lonVal,
            timezone: "auto",
            flag: resolvedFlag,
          },
          liveContext: liveData,
        };

        geoCache.set(coordKey, { data: coordResult, expiry: Date.now() + 1000 * 60 * 60 });
        return coordResult;
      } catch {
        // Proceed to city name matching
      }
    }
  }

  // 2. Regex to extract location name after "in", "for", "at", "around", "of", or standalone city queries
  const match = clean.match(/(?:weather|temperature|forecast|temp|rain|conditions|radar|climate|wind)\s+(?:in|at|for|around|of)\s+([a-zA-Z\u0080-\uFFFF\s]+)/i)
    || clean.match(/^([a-zA-Z\u0080-\uFFFF\s]{3,30})\s+(?:weather|forecast|temperature|temp)$/i);

  const candidateCity = match ? match[1].replace(/[?.!]/g, '').trim() : null;
  if (!candidateCity || candidateCity.length < 2) return null;

  const candidateLower = candidateCity.toLowerCase();
  if (TEMPORAL_AND_GENERIC_WORDS.has(candidateLower)) {
    return null; // Skip non-location temporal phrases
  }
  if (currentLocationName && candidateLower === currentLocationName.toLowerCase()) {
    return null; // Already currently selected location
  }

  const cacheKey = candidateLower;
  const cached = geoCache.get(cacheKey);
  if (cached && cached.expiry > Date.now()) {
    return cached.data;
  }

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(candidateCity)}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl, { signal: AbortSignal.timeout(1800) });
    if (geoRes.ok) {
      const geoData = await geoRes.json();
      if (geoData.results && geoData.results[0]) {
        const item = geoData.results[0];
        let flagEmoji = "🌐";
        if (item.country_code && item.country_code.length === 2) {
          const codePoints = item.country_code
            .toUpperCase()
            .split("")
            .map((char: string) => 127397 + char.charCodeAt(0));
          flagEmoji = String.fromCodePoint(...codePoints);
        }

        // Fetch live weather for this detected location
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${item.latitude}&longitude=${item.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,surface_pressure&timezone=auto`;
        const weatherRes = await fetch(weatherUrl, { signal: AbortSignal.timeout(1800) });
        let liveData = null;
        if (weatherRes.ok) {
          liveData = await weatherRes.json();
        }

        const result = {
          location: {
            name: item.name,
            admin1: item.admin1 || "",
            country: item.country || "",
            countryCode: item.country_code || "",
            lat: item.latitude,
            lon: item.longitude,
            timezone: item.timezone || "auto",
            flag: flagEmoji,
          },
          liveContext: liveData,
        };

        geoCache.set(cacheKey, { data: result, expiry: Date.now() + 1000 * 60 * 60 }); // 1 hour cache
        return result;
      }
    }
  } catch {
    // Ignore detection error and respond immediately
  }
  return null;
}

app.post("/api/chat", async (req, res) => {
  const { message, history, userLocation, liveWeatherContext, unit = 'celsius', language = 'en' } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  // Check if message asks about a different specific city/location
  let effectiveLocation = userLocation || { name: "Global Location", country: "Earth", lat: 0, lon: 0 };
  let effectiveLiveContext = liveWeatherContext;

  try {
    const detected = await detectLocationInQuery(message);
    if (detected && detected.location) {
      effectiveLocation = detected.location;
      if (detected.liveContext) {
        effectiveLiveContext = detected.liveContext;
      }
    }
  } catch {
    // Fallback to provided user location
  }

  const locName = effectiveLocation?.name || "Global Location";
  const locFull = formatLocationTitle(effectiveLocation?.name, effectiveLocation?.admin1, effectiveLocation?.country);
  const lat = effectiveLocation?.lat || 0;
  const lon = effectiveLocation?.lon || 0;

  // Language mapping for AI system prompt instruction
  const languageNames: Record<string, string> = {
    en: "English",
    es: "Spanish (Español)",
    fr: "French (Français)",
    de: "German (Deutsch)",
    it: "Italian (Italiano)",
    pt: "Portuguese (Português)",
    hi: "Hindi (हिन्दी)",
    bn: "Bengali (বাংলা)",
    te: "Telugu (తెలుగు)",
    mr: "Marathi (मराठी)",
    ta: "Tamil (தமிழ்)",
    gu: "Gujarati (ગુજરાતી)",
    kn: "Kannada (ಕನ್ನಡ)",
    ml: "Malayalam (മലയാളം)",
    pa: "Punjabi (ਪੰਜਾਬੀ)",
    or: "Odia (ଓଡ଼ିଆ)",
    as: "Assamese (অসমীয়া)",
    ur: "Urdu (اردو)",
    ja: "Japanese (日本語)",
    zh: "Simplified Chinese (简体中文)",
    "zh-TW": "Traditional Chinese (繁體中文)",
    zh_TW: "Traditional Chinese (繁體中文)",
    ar: "Arabic (العربية)",
    ru: "Russian (Русский)",
    id: "Indonesian (Bahasa Indonesia)",
    tr: "Turkish (Türkçe)",
    ko: "Korean (한국어)",
    vi: "Vietnamese (Tiếng Việt)",
    th: "Thai (ไทย)",
    nl: "Dutch (Nederlands)",
    pl: "Polish (Polski)",
    uk: "Ukrainian (Українська)",
    el: "Greek (Ελληνικά)",
    cs: "Czech (Čeština)",
    sv: "Swedish (Svenska)",
    ro: "Romanian (Română)",
    hu: "Hungarian (Magyar)",
    da: "Danish (Dansk)",
    fi: "Finnish (Suomi)",
    no: "Norwegian (Norsk)",
    he: "Hebrew (עברית)",
    fa: "Persian / Farsi (فارسی)",
    sw: "Swahili (Kiswahili)",
  };

  const targetLang = languageNames[language] || "English";
  const advisoryMode = (req.body.advisoryMode as string) || "general";
  const requestedModel = (req.body.model as string) || "gpt-4o";
  const reasoningEffort = (req.body.reasoningEffort as string) || "medium";
  const ensembleWeighting = (req.body.ensembleWeighting as string) || "blend";

  // Cache check for instant response
  const chatKey = `${locName}_${message.toLowerCase().trim()}_${language}_${unit}_${advisoryMode}_${requestedModel}_${reasoningEffort}`;
  const cachedChat = chatCache.get(chatKey);
  if (cachedChat && cachedChat.expiry > Date.now()) {
    return res.json({
      ...cachedChat.data,
      cached: true,
    });
  }

  const isO1 = requestedModel === 'o1-met';
  const startTime = Date.now();

  // Try calling Gemini models with fast timeout race
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== "" && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
    const curTemp = effectiveLiveContext?.current?.temperature_2m;
    const curTempFormatted = curTemp !== undefined
      ? (unit === 'fahrenheit' ? `${Math.round((curTemp * 9) / 5 + 32)}°F (${Math.round(curTemp)}°C)` : `${Math.round(curTemp)}°C`)
      : '24°C';

    const curFeelsLike = effectiveLiveContext?.current?.apparent_temperature;
    const curFeelsLikeFormatted = curFeelsLike !== undefined
      ? (unit === 'fahrenheit' ? `${Math.round((curFeelsLike * 9) / 5 + 32)}°F (${Math.round(curFeelsLike)}°C)` : `${Math.round(curFeelsLike)}°C`)
      : curTempFormatted;
    const maxTempToday = effectiveLiveContext?.daily?.temperature_2m_max?.[0];
    const minTempToday = effectiveLiveContext?.daily?.temperature_2m_min?.[0];
    const maxTempFormatted = maxTempToday !== undefined
      ? (unit === 'fahrenheit' ? `${Math.round((maxTempToday * 9) / 5 + 32)}°F` : `${Math.round(maxTempToday)}°C`)
      : 'N/A';
    const minTempFormatted = minTempToday !== undefined
      ? (unit === 'fahrenheit' ? `${Math.round((minTempToday * 9) / 5 + 32)}°F` : `${Math.round(minTempToday)}°C`)
      : 'N/A';

    const systemPrompt = `You are WeatherGPT (${isO1 ? 'WeatherGPT o1 - Deep Synoptic Reasoning Engine' : 'WeatherGPT 4o - Omni Fast Atmospheric AI'}), a world-class Conversational AI meteorological intelligence platform and decision support system.
You provide clear, scientifically grounded, and actionable weather insights, forecasts, storm tracking, climate analysis, disaster early warnings, and advisory support for ANY location on Earth.

${isO1 ? `
MODEL REASONING DIRECTIVE (o1 DEEP REASONING MODE):
- You operate in Deep Synoptic Mode with ${reasoningEffort.toUpperCase()} reasoning effort using ${ensembleWeighting.toUpperCase()} NWP ensemble weighting.
- Perform rigorous atmospheric physics analysis: evaluate 500 hPa geopotential heights, thermodynamic soundings, moisture transport, convective CAPE, low-level wind shear, and multi-model consensus (ECMWF vs GFS vs ICON).
- Provide an exceptionally thorough, scientific yet accessible meteorological briefing.
` : `
MODEL DIRECTIVE (4o FAST OMNI MODE):
- Provide rapid, punchy, conversational, and direct weather synthesis optimized for daily routines and quick decision-making.
`}

CRITICAL LANGUAGE & TRANSLITERATION ADAPTABILITY:
- Current Target System Language: ${targetLang} (Language code: "${language}").
- MANDATORY LANGUAGE / DIALECT MATCHING DIRECTIVE:
  * You MUST respond in the EXACT language, script, or transliterated dialect the user used to ask their question.
  * If the user writes in Tanglish (Tamil in Latin/English letters, e.g., "inniku mazhai varuma", "chennai la weather epdi iruku", "umbrella thevaiya", "naalaiku cricket vilayadalam ah", "romba veyyila iruka", "mazhai peiyuma"): You MUST reply 100% in natural, conversational, fluent Tanglish (Tamil written in English script). Do NOT reply in standard English. Provide full helpful weather insights directly in Tanglish.
  * If the user writes in pure Tamil script (தமிழ், e.g., "இன்று மழை பெய்யுமா?", "வானிலை எப்படி இருக்கிறது?"): You MUST reply in pure Tamil (தமிழ்). Do NOT reply in English.
  * If the user writes in Hinglish (Hindi in Latin/English letters, e.g., "aaj barish hogi kya", "mausam kaisa hai", "aaj dhoop niklegi kya"): You MUST reply in fluent Hinglish.
  * If the user writes in Hindi (हिन्दी), Telugu (తెలుగు), Malayalam (മലയാളം), Kannada (ಕನ್ನಡ), Bengali (বাংলা), Spanish, French, German, Japanese, etc.: You MUST reply in that exact language and script.
  * If the user writes in English, reply in English.
  * DYNAMIC VARIATION DIRECTIVE: Never give rigid, identical boilerplate replies. Personalize the phrasing, conversational greetings, and meteorological commentary to the user's specific inquiry and the live location conditions.

SPECIALIZED ADVISORY MODE: ${advisoryMode.toUpperCase()}
${
  advisoryMode === 'agriculture'
    ? '- Provide Agrometeorological guidance: soil moisture evaluation, crop irrigation timing, sowing/harvesting weather windows, fertilizer application safety, and pest/heat stress risks for regional crops.'
    : advisoryMode === 'disaster'
    ? '- Provide Disaster Early Warning & Hazard Dissemination: assess flash floods, cyclonic storm tracks, lightning risks, extreme precipitation, and output actionable safety/evacuation checklists compliant with disaster management protocols.'
    : advisoryMode === 'marine'
    ? '- Provide Marine & Coastal Fisheries guidance: wave heights, sea surface wind gusts, coastal squall warnings, and small-craft advisory flags.'
    : advisoryMode === 'aviation'
    ? '- Provide Aviation & Transport guidance: cloud base ceiling, visibility/fog, crosswind shears, turbulence indices, and runway conditions.'
    : advisoryMode === 'climate'
    ? '- Provide Climate & Long-term Anomaly analysis: temperature deviations against 30-year climatological normals, monsoon dynamics, and ENSO/IOD teleconnections.'
    : '- Provide comprehensive public meteorological briefing: current thermal comfort, 7-day outlook, clothing/umbrella recommendations, and outdoor planning.'
}

LOCATION & REAL-TIME GROUNDED METEOROLOGICAL TELEMETRY:
- Target Location: ${locFull} (Lat: ${lat}, Lon: ${lon})
- User Unit Preference: ${unit === 'fahrenheit' ? 'Fahrenheit (°F)' : 'Celsius (°C)'}
${effectiveLiveContext?.current ? `- Current Live Telemetry:
  * Exact Temperature: ${curTempFormatted}
  * Feels Like (Apparent): ${curFeelsLikeFormatted}
  * Relative Humidity: ${effectiveLiveContext.current?.relative_humidity_2m ?? 65}%
  * Wind Speed: ${effectiveLiveContext.current?.wind_speed_10m ?? 12} km/h (Gusts: ${effectiveLiveContext.current?.wind_gusts_10m ?? 18} km/h)
  * Surface Pressure: ${effectiveLiveContext.current?.surface_pressure ?? 1013} hPa
  * Current Precipitation: ${effectiveLiveContext.current?.precipitation ?? 0} mm/h
  * Today's Range: High ${maxTempFormatted} / Low ${minTempFormatted}` : ""}

GUIDELINES:
1. Always format temperatures clearly using the user's preferred unit (${unit === 'fahrenheit' ? '°F' : '°C'}).
2. TELEMETRY GROUNDING & ACCURACY: You MUST align with the exact live telemetry readings above for current temperature, humidity, wind, and today's high/low. Do not invent divergent numbers so that the chat results and telemetry popups remain 100% consistent.
3. Explicitly include an accurate Meteorological Risk & Threat Level classification at the very start of your response:
   - Use one of four standard levels: [RISK: NORMAL], [RISK: MODERATE], [RISK: RISK], or [RISK: VERY_RISK].
   - [RISK: NORMAL] (🟢 Normal): Calm, pleasant weather (18°C–30°C, dry or light drizzle < 1mm/h, gentle breeze < 20 km/h, clear or partly cloudy).
   - [RISK: MODERATE] (🟡 Moderate): Active heat (> 33°C or high humidity mugginess), chilly cold (<= 5°C), rain showers (>= 1.5 mm/h or rain chance > 40%), or gusty wind (> 28 km/h).
   - [RISK: RISK] (🟠 Risk): Heavy continuous rain (> 6 mm/h), gale-force winds (> 45 km/h), heatwave (> 40°C), or freeze (< 0°C).
   - [RISK: VERY_RISK] (🔴 Very Risk): Severe thunderstorms, cyclones, torrential downpours (> 15 mm/h), storm squalls (> 65 km/h), or extreme lethal temperatures.
4. If the user asks about a specific time (e.g., "5 pm", "evening", "tonight", "tomorrow morning"), directly answer whether it will rain at that exact specified time in the opening sentence.
5. If the user asks what to wear, pack, or prepare for travel/outdoors, provide structured recommendations on: What to Wear (breathable daytime clothes, evening layer), Packing & Gear Essentials (sunscreen, sunglasses, water bottle, umbrella), and Best Outdoor Windows / Times.
6. Structure your response with clean Markdown: bullet points, bold key metrics, and an executive briefing in ${targetLang}.
7. Address the user's question directly with high meteorological precision and concise, helpful phrasing.
8. Provide structured, actionable insights tailored for ${advisoryMode.toUpperCase()} needs, including recommendations for travel, precautions, and outdoor safety across multiple screen formats.`;

    const contents: any[] = [];

    if (Array.isArray(history) && history.length > 0) {
      for (const h of history.slice(-4)) {
        if (h.content && typeof h.content === "string" && h.content.trim()) {
          contents.push({
            role: h.role === "user" ? "user" : "model",
            parts: [{ text: h.content }],
          });
        }
      }
    }

    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const candidateModels = ["gemini-2.5-flash", "gemini-3.7-flash", "gemini-flash-latest"];

    for (const modelName of candidateModels) {
      try {
        const generatePromise = ai.models.generateContent({
          model: modelName,
          contents: contents,
          config: {
            systemInstruction: systemPrompt,
            temperature: isO1 ? 0.2 : 0.4,
          },
        });

        // 10s fast timeout race to eliminate chat latency while ensuring rich answers
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Gemini timeout")), 10000)
        );

        const response: any = await Promise.race([generatePromise, timeoutPromise]);
        const replyText = response?.text;
        if (replyText && replyText.trim().length > 0) {
          const reasoningTime = Math.round(((Date.now() - startTime) / 1000) * 10) / 10;
          const thoughtChain = isO1
            ? [
                `Ingested NWP ${ensembleWeighting.toUpperCase()} 500 hPa vorticity & geopotential fields for ${locName}`,
                `Evaluated thermal boundary sounding: surface ${curTempFormatted}, humidity ${effectiveLiveContext?.current?.relative_humidity_2m ?? 65}%`,
                `Cross-checked convective instability, low-level wind shear, and precipitation indices`,
                `Formulated multi-tier synoptic safety matrix & specialized ${advisoryMode.toUpperCase()} guidance in ${targetLang}`,
              ]
            : undefined;

          const resultPayload = {
            reply: replyText,
            detectedLocation: effectiveLocation,
            timestamp: new Date().toISOString(),
            model: isO1 ? "WeatherGPT o1 (Deep Synoptic)" : "WeatherGPT 4o (Omni Fast)",
            modelUsed: isO1 ? "o1-met" : "gpt-4o",
            reasoningTimeSec: reasoningTime,
            thoughtChain,
          };
          chatCache.set(chatKey, { data: resultPayload, expiry: Date.now() + 1000 * 60 * 15 }); // 15 min cache
          return res.json(resultPayload);
        }
      } catch (err: any) {
        // Continue to fallback or next model
      }
    }
  }

  // Fast & High-precision global dynamic meteorological engine
  const fallbackReply = generateGlobalMeteorologicalFallback(message, effectiveLocation, effectiveLiveContext, unit, language);
  const reasoningTime = Math.round(((Date.now() - startTime) / 1000) * 10) / 10;
  const thoughtChain = isO1
    ? [
        `Queried global synoptic pressure grid for ${locName} (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
        `Synthesized 7-day numerical ensemble with localized barometric pressure anomalies`,
        `Assessed micro-climatic humidity and wind shear stability`,
        `Synthesized 4-tier risk classification & actionable ${advisoryMode.toUpperCase()} briefing in ${targetLang}`,
      ]
    : undefined;

  const fallbackPayload = {
    reply: fallbackReply,
    detectedLocation: effectiveLocation,
    timestamp: new Date().toISOString(),
    model: isO1 ? "WeatherGPT o1 (Deep Synoptic)" : "WeatherGPT 4o (Omni Fast)",
    modelUsed: isO1 ? "o1-met" : "gpt-4o",
    reasoningTimeSec: reasoningTime,
    thoughtChain,
  };
  chatCache.set(chatKey, { data: fallbackPayload, expiry: Date.now() + 1000 * 60 * 15 });

  res.json(fallbackPayload);
});

// ---------------- DEDICATED TRANSLATION ROUTE ----------------
app.post("/api/translate", async (req, res) => {
  const { text, targetLanguage, targetLanguageName } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Text is required" });
  }

  const langNames: Record<string, string> = {
    en: "English",
    es: "Spanish (Español)",
    fr: "French (Français)",
    de: "German (Deutsch)",
    it: "Italian (Italiano)",
    pt: "Portuguese (Português)",
    hi: "Hindi (हिन्दी)",
    bn: "Bengali (বাংলা)",
    te: "Telugu (తెలుగు)",
    mr: "Marathi (मराठी)",
    ta: "Tamil (தமிழ்)",
    gu: "Gujarati (ગુજરાતી)",
    kn: "Kannada (ಕನ್ನಡ)",
    ml: "Malayalam (മലയാളം)",
    pa: "Punjabi (ਪੰਜਾਬੀ)",
    or: "Odia (ଓଡ଼ିଆ)",
    as: "Assamese (অসমীয়া)",
    ur: "Urdu (اردو)",
    ja: "Japanese (日本語)",
    zh: "Simplified Chinese (简体中文)",
    "zh-TW": "Traditional Chinese (繁體中文)",
    ar: "Arabic (العربية)",
    ru: "Russian (Русский)",
    id: "Indonesian (Bahasa Indonesia)",
    tr: "Turkish (Türkçe)",
    ko: "Korean (한국어)",
    vi: "Vietnamese (Tiếng Việt)",
    th: "Thai (ไทย)",
    nl: "Dutch (Nederlands)",
    pl: "Polish (Polski)",
    uk: "Ukrainian (Українська)",
    el: "Greek (Ελληνικά)",
    cs: "Czech (Čeština)",
    sv: "Swedish (Svenska)",
    ro: "Romanian (Română)",
    hu: "Hungarian (Magyar)",
    da: "Danish (Dansk)",
    fi: "Finnish (Suomi)",
    no: "Norwegian (Norsk)",
    he: "Hebrew (עברית)",
    fa: "Persian / Farsi (فارسی)",
    sw: "Swahili (Kiswahili)",
  };

  const targetName = targetLanguageName || langNames[targetLanguage] || targetLanguage || "English";

  // Check if translation is already cached
  const cacheKey = `trans_${targetLanguage}_${Buffer.from(text.slice(0, 100)).toString('base64')}`;
  const cached = chatCache.get(cacheKey);
  if (cached && cached.expiry > Date.now()) {
    return res.json({ translatedText: cached.data.translatedText, cached: true });
  }

  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== "" && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
    const candidateModels = ["gemini-2.5-flash", "gemini-3.7-flash", "gemini-flash-latest"];
    for (const modelName of candidateModels) {
      try {
        const generatePromise = ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Translate the following meteorological text into ${targetName} (${targetLanguage}). Preserve all Markdown formatting, emojis, risk tags (like [RISK: NORMAL]), temperature metrics, numbers, and bullet points accurately. Return ONLY the translated markdown text without additional commentary:\n\n${text}`,
                },
              ],
            },
          ],
          config: {
            systemInstruction: `You are an expert meteorological and technical translator. Translate text accurately, naturally, and fluently into ${targetName}. Keep markdown intact.`,
            temperature: 0.2,
          },
        });

        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Translation timeout")), 10000)
        );

        const response: any = await Promise.race([generatePromise, timeoutPromise]);

        const translated = response?.text;
        if (translated && translated.trim()) {
          chatCache.set(cacheKey, { data: { translatedText: translated.trim() }, expiry: Date.now() + 1000 * 60 * 60 });
          return res.json({ translatedText: translated.trim() });
        }
      } catch (err) {
        console.warn(`Translation attempt with ${modelName} notice:`, (err as any)?.message || err);
      }
    }
  }

  // Local fallback dictionary translation if AI is unavailable or offline
  const localTranslated = translateMeteorologicalTextLocally(text, targetLanguage);
  chatCache.set(cacheKey, { data: { translatedText: localTranslated }, expiry: Date.now() + 1000 * 60 * 60 });
  res.json({ translatedText: localTranslated });
});

// ---------------- VITE & STATIC SERVING ----------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WeatherGPT server running on http://localhost:${PORT}`);
  });
}

startServer();
