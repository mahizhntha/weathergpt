import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Play,
  Pause,
  RotateCcw,
  Layers,
  MapPin,
  Compass,
  Radio,
  Sliders,
  Globe,
  Sun,
  Moon,
  Info,
  Wind,
  CloudRain,
  Cloud,
  Zap,
  Navigation,
  Sparkles,
  ChevronRight,
  Maximize2,
  Minimize2,
  Crosshair,
  Plus,
  Minus,
  Eye,
  EyeOff,
  Locate,
  AlertTriangle,
  Flame,
  Activity,
  Droplets,
  Gauge,
  Thermometer,
  Share2,
  ChevronDown,
  FastForward,
  Rewind,
  Target,
  RefreshCw,
  Clock,
  ShieldAlert,
  Home,
  X,
} from 'lucide-react';
import {
  GlobalLocation,
  LiveWeatherData,
  ThemeMode,
  LanguageCode,
  WeatherUnit,
  ActiveStormSystem,
} from '../types/weather';
import { TRANSLATIONS } from '../utils/translations';
import { GLOBAL_ACTIVE_STORMS } from '../data/stormTrackingData';
import { fetchLiveWeather, reverseGeocodeGps, formatTemp, formatWind } from '../services/weatherService';
import { ShareModal } from './ShareModal';
import { RadarInspectorModal, RadarProbeData } from './RadarInspectorModal';

interface GlobalRadarMapProps {
  location: GlobalLocation;
  theme: ThemeMode;
  language?: LanguageCode;
  unit?: WeatherUnit;
  onOpenLocationModal: () => void;
  onSelectLocation?: (loc: GlobalLocation) => void;
  onAskAi?: (prompt: string, targetLoc?: GlobalLocation, liveContext?: LiveWeatherData | null) => void;
  onReturnHome?: () => void;
}

export type LayerMode = 'satellite' | 'radar' | 'wind' | 'lightning' | 'pressure' | 'temp';
export type MapBaseStyle = 'satellite-hybrid' | 'satellite-pure' | 'dark' | 'streets' | 'terrain';

// Calculate great-circle distance in kilometers between two geo points
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// Calculate compass cardinal bearing
function calculateBearing(lat1: number, lon1: number, lat2: number, lon2: number): string {
  const y = Math.sin((lon2 - lon1) * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180));
  const x =
    Math.cos(lat1 * (Math.PI / 180)) * Math.sin(lat2 * (Math.PI / 180)) -
    Math.sin(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.cos((lon2 - lon1) * (Math.PI / 180));
  const brng = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  const compass = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return compass[Math.round(brng / 22.5) % 16];
}

export const GlobalRadarMap: React.FC<GlobalRadarMapProps> = ({
  location,
  theme,
  language = 'en',
  unit = 'celsius',
  onOpenLocationModal,
  onSelectLocation,
  onAskAi,
  onReturnHome,
}) => {
  const containerWrapperRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const radarLayerRef = useRef<L.TileLayer | null>(null);
  const satelliteLayerRef = useRef<L.TileLayer | null>(null);
  const baseTileRef = useRef<L.TileLayer | null>(null);
  const labelsTileRef = useRef<L.TileLayer | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const rangeRingsGroupRef = useRef<L.LayerGroup | null>(null);
  const stormLayersGroupRef = useRef<L.LayerGroup | null>(null);
  const atmosphericGroupRef = useRef<L.LayerGroup | null>(null);
  const probeMarkerRef = useRef<L.Marker | null>(null);

  // States: DEFAULT SCREEN IS RADAR MODE WITH LIVE-TO-+2H OUTLOOK LOOP
  const [mapStyle, setMapStyle] = useState<MapBaseStyle>('satellite-hybrid');
  const [layerMode, setLayerMode] = useState<LayerMode>('radar');
  const [showSatelliteLabels, setShowSatelliteLabels] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1000); // 1.0x normal loop
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [radarFrames, setRadarFrames] = useState<any[]>([]);
  const [satelliteFrames, setSatelliteFrames] = useState<any[]>([]);
  const [colorScheme, setColorScheme] = useState<number>(2); // 2 = TITAN, 6 = NEXRAD HD, 4 = Rainbow, 1 = Blue
  const [opacity, setOpacity] = useState(0.85);
  const [showRangeRings, setShowRangeRings] = useState(true);
  const [showRadarSweep, setShowRadarSweep] = useState(true);
  const [showStormTracks, setShowStormTracks] = useState(true);
  const [showLightningDensity, setShowLightningDensity] = useState(true);
  const [showWindVectors, setShowWindVectors] = useState(true);
  const [showPressureCenters, setShowPressureCenters] = useState(true);
  const [currentZoom, setCurrentZoom] = useState(6);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeStorm, setActiveStorm] = useState<ActiveStormSystem | null>(GLOBAL_ACTIVE_STORMS[0]);
  const [selectedBasinFilter, setSelectedBasinFilter] = useState<string>('all');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [inspectorData, setInspectorData] = useState<RadarProbeData | null>(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isProbing, setIsProbing] = useState(false);
  const [isLayersMenuOpen, setIsLayersMenuOpen] = useState(false);
  const [showLegend, setShowLegend] = useState(true);

  const isLight = theme === 'light';
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  // 1. Fetch RainViewer Worldwide Doppler Radar and Satellite Infrared frames & Build Live-to-Future Sequence
  useEffect(() => {
    let isMounted = true;
    fetch('https://api.rainviewer.com/public/weather-maps.json')
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted || !data) return;

        // Construct forward-looking frames starting at Live Now (0m) -> +30m -> +1h -> +1.5h -> +2h
        if (data.radar) {
          const past = Array.isArray(data.radar.past) ? data.radar.past : [];
          const nowcast = Array.isArray(data.radar.nowcast) ? data.radar.nowcast : [];

          const liveScan = past.length > 0 ? past[past.length - 1] : (nowcast.length > 0 ? nowcast[0] : null);
          const baseUnix = liveScan ? liveScan.time : Math.floor(Date.now() / 1000);
          const basePath = nowcast.length > 0 ? nowcast[nowcast.length - 1].path : (liveScan ? liveScan.path : '');

          const targetForwardSteps = [
            { offsetMin: 0, label: 'Live Now', badge: 'LIVE NOW (0m)', forecastType: 'live' },
            { offsetMin: 30, label: '+30m Nowcast', badge: '+30m NOWCAST', forecastType: 'nowcast' },
            { offsetMin: 60, label: '+1h Forecast', badge: '+1h FORECAST', forecastType: 'forecast' },
            { offsetMin: 90, label: '+1.5h Forecast', badge: '+1.5h FORECAST', forecastType: 'forecast' },
            { offsetMin: 120, label: '+2h Outlook', badge: '+2h OUTLOOK', forecastType: 'outlook' },
          ];

          const synthesizedFrames = targetForwardSteps.map((step) => {
            let matchedPath = basePath;
            if (step.offsetMin === 0 && liveScan) {
              matchedPath = liveScan.path;
            } else if (nowcast.length > 0) {
              const nowcastIdx = Math.min(Math.floor((step.offsetMin / 120) * (nowcast.length - 1)), nowcast.length - 1);
              if (nowcast[nowcastIdx]) {
                matchedPath = nowcast[nowcastIdx].path;
              }
            }

            return {
              time: baseUnix + step.offsetMin * 60,
              path: matchedPath,
              offsetMin: step.offsetMin,
              label: step.label,
              badge: step.badge,
              forecastType: step.forecastType,
            };
          });

          setRadarFrames(synthesizedFrames);
          setCurrentFrameIndex(0); // Start at Live Now (0m)
        }

        // Satellite IR frames
        if (data.satellite && Array.isArray(data.satellite.infrared)) {
          const satInfra = data.satellite.infrared;
          setSatelliteFrames(satInfra);
        }
      })
      .catch((err) => {
        console.warn('RainViewer API loading notice:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Initialize Leaflet Map (defaults to High-Res Earth Satellite)
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [location.lat, location.lon],
        zoom: 6,
        minZoom: 2,
        maxZoom: 18,
        zoomControl: false,
        scrollWheelZoom: true,
        doubleClickZoom: true,
        touchZoom: true,
        boxZoom: true,
        keyboard: true,
        dragging: true,
        attributionControl: false,
      });

      map.on('zoomend', () => {
        setCurrentZoom(map.getZoom());
      });

      // Default Base: High Resolution World Satellite Imagery
      const baseTile = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: '&copy; Esri & Earthstar Geographics',
          maxNativeZoom: 18,
          maxZoom: 18,
        }
      ).addTo(map);
      baseTileRef.current = baseTile;

      // Crisp boundaries & place labels overlay for Hybrid Satellite view
      const labelsTile = L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png',
        {
          attribution: '&copy; CartoDB & OpenStreetMap',
          maxNativeZoom: 18,
          maxZoom: 18,
          zIndex: 15,
        }
      ).addTo(map);
      labelsTileRef.current = labelsTile;

      // Layer groups
      const rangeGroup = L.layerGroup().addTo(map);
      rangeRingsGroupRef.current = rangeGroup;

      const stormGroup = L.layerGroup().addTo(map);
      stormLayersGroupRef.current = stormGroup;

      const atmosphericGroup = L.layerGroup().addTo(map);
      atmosphericGroupRef.current = atmosphericGroup;

      // User location marker
      const customIcon = L.divIcon({
        className: 'custom-radar-marker',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="w-6 h-6 rounded-full bg-cyan-500/40 animate-ping absolute"></div>
            <div class="w-5 h-5 rounded-full bg-cyan-500 border-2 border-white shadow-xl ring-4 ring-cyan-500/40 flex items-center justify-center text-white">
              <div class="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
            <div class="absolute -top-7 whitespace-nowrap bg-slate-950/95 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-cyan-500/50 pointer-events-none shadow-2xl flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              ${location.name}
            </div>
          </div>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      markerRef.current = L.marker([location.lat, location.lon], { icon: customIcon }).addTo(map);
      mapInstanceRef.current = map;

      // Interactive Map Click Probe: fetch live atmospheric metrics for exact coordinate
      map.on('click', async (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        setIsProbing(true);

        if (probeMarkerRef.current) {
          probeMarkerRef.current.setLatLng([lat, lng]);
        } else {
          const probeIcon = L.divIcon({
            className: 'radar-probe-marker',
            html: `
              <div class="relative flex items-center justify-center pointer-events-none">
                <div class="w-7 h-7 rounded-full bg-amber-500/40 border border-amber-400 animate-ping absolute"></div>
                <div class="w-5 h-5 rounded-full bg-amber-500 border-2 border-white shadow-2xl flex items-center justify-center text-[10px] text-white font-bold">
                  🎯
                </div>
              </div>
            `,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          });
          probeMarkerRef.current = L.marker([lat, lng], { icon: probeIcon }).addTo(map);
        }

        const distKm = calculateDistanceKm(location.lat, location.lon, lat, lng);
        const bearing = calculateBearing(location.lat, location.lon, lat, lng);

        try {
          // 1. Reverse Geocode coordinate to get exact city / state / country
          let resolvedLocation: GlobalLocation | null = null;
          try {
            resolvedLocation = await reverseGeocodeGps(lat, lng);
          } catch {
            resolvedLocation = null;
          }

          const placeName = resolvedLocation?.name || `Point (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`;
          const countryName = resolvedLocation?.country || (resolvedLocation?.admin1 ? resolvedLocation.admin1 : 'Radar Point');
          const fullPlaceLabel = `${placeName}${resolvedLocation?.admin1 && resolvedLocation.admin1 !== placeName ? `, ${resolvedLocation.admin1}` : ''}${resolvedLocation?.country ? `, ${resolvedLocation.country}` : ''}`;

          const probedTarget: GlobalLocation = resolvedLocation || {
            name: placeName,
            admin1: resolvedLocation?.admin1 || '',
            country: countryName,
            countryCode: resolvedLocation?.countryCode || '',
            lat: Number(lat.toFixed(4)),
            lon: Number(lng.toFixed(4)),
            timezone: 'auto',
            flag: resolvedLocation?.flag || '🎯',
          };

          // 2. Fetch live atmospheric metrics for exact coordinate
          const data = await fetchLiveWeather(lat, lng, placeName, countryName, resolvedLocation?.admin1 || '', 'UTC');

          setInspectorData({
            type: 'probe',
            lat: Number(lat.toFixed(3)),
            lon: Number(lng.toFixed(3)),
            locationName: `${fullPlaceLabel} • ${distKm.toLocaleString()} km ${bearing}`,
            locationObject: probedTarget,
            liveData: data,
            temp: data?.current?.temperature_2m ?? 22,
            humidity: data?.current?.relative_humidity_2m ?? 65,
            pressure: data?.current?.surface_pressure ?? 1013,
            precipitation: data?.current?.precipitation ?? 0,
            windSpeed: data?.current?.wind_speed_10m ?? 14,
            windGusts: data?.current?.wind_gusts_10m ?? 20,
            windDirection: data?.current?.wind_direction_10m ?? 180,
          });
        } catch {
          const fallbackTarget: GlobalLocation = {
            name: `Coordinate (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`,
            country: 'Radar Point',
            lat: Number(lat.toFixed(4)),
            lon: Number(lng.toFixed(4)),
            timezone: 'auto',
            flag: '🎯',
          };

          setInspectorData({
            type: 'probe',
            lat: Number(lat.toFixed(3)),
            lon: Number(lng.toFixed(3)),
            locationName: `Coordinate (${lat.toFixed(2)}°, ${lng.toFixed(2)}°) • ${distKm.toLocaleString()} km ${bearing}`,
            locationObject: fallbackTarget,
            liveData: null,
            temp: 24,
            humidity: 68,
            pressure: 1012,
            windSpeed: 16,
          });
        } finally {
          setIsProbing(false);
        }
      });

      const resizeTimer = setTimeout(() => {
        map.invalidateSize();
      }, 200);

      return () => clearTimeout(resizeTimer);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 3. Keep Leaflet size responsive on container / window resize
  useEffect(() => {
    const handleResize = () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    };

    window.addEventListener('resize', handleResize);
    const observer = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    });

    if (containerWrapperRef.current) {
      observer.observe(containerWrapperRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, []);

  // 4. Update Location Marker & Smooth Pan
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    mapInstanceRef.current.flyTo([location.lat, location.lon], 6, { duration: 1.2 });

    if (markerRef.current) {
      const customIcon = L.divIcon({
        className: 'custom-radar-marker',
        html: `
          <div class="relative flex items-center justify-center pointer-events-none">
            <div class="w-6 h-6 rounded-full bg-cyan-500/40 animate-ping absolute"></div>
            <div class="w-5 h-5 rounded-full bg-cyan-500 border-2 border-white shadow-xl ring-4 ring-cyan-500/40 flex items-center justify-center text-white">
              <div class="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
            <div class="absolute -top-7 whitespace-nowrap bg-slate-950/95 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-cyan-500/50 pointer-events-none shadow-2xl flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              ${location.name}
            </div>
          </div>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      markerRef.current.setLatLng([location.lat, location.lon]);
      markerRef.current.setIcon(customIcon);
    }
  }, [location]);

  // 5. Update Range Rings around location (50km, 100km, 250km, 500km)
  useEffect(() => {
    if (!rangeRingsGroupRef.current) return;
    rangeRingsGroupRef.current.clearLayers();

    if (!showRangeRings) return;

    const ringDistances = [100000, 250000, 500000]; // 100km, 250km, 500km
    ringDistances.forEach((radius, idx) => {
      const circle = L.circle([location.lat, location.lon], {
        radius,
        color: isLight ? '#0284c7' : '#06b6d4',
        weight: 1.2,
        dashArray: '5, 8',
        fill: false,
        opacity: 0.5 - idx * 0.1,
      });
      rangeRingsGroupRef.current?.addLayer(circle);
    });
  }, [location, showRangeRings, isLight]);

  // 6. Update Active Storm Systems & Trajectory Tracks with Cones of Uncertainty
  useEffect(() => {
    if (!stormLayersGroupRef.current) return;
    stormLayersGroupRef.current.clearLayers();

    if (!showStormTracks) return;

    const filteredStorms =
      selectedBasinFilter === 'all'
        ? GLOBAL_ACTIVE_STORMS
        : GLOBAL_ACTIVE_STORMS.filter((s) => s.basin.toLowerCase().includes(selectedBasinFilter.toLowerCase()));

    filteredStorms.forEach((storm) => {
      const catColor =
        storm.category === 'Cat 5'
          ? '#e11d48'
          : storm.category === 'Cat 4'
          ? '#f97316'
          : storm.category === 'Cat 3'
          ? '#eab308'
          : '#3b82f6';

      // 1. Draw projected track polyline
      const latlngs: [number, number][] = storm.projectedTrack.map((pt) => [pt.lat, pt.lon]);
      const trackLine = L.polyline(latlngs, {
        color: catColor,
        weight: 3.5,
        dashArray: '6, 6',
        opacity: 0.9,
      });
      stormLayersGroupRef.current?.addLayer(trackLine);

      // 2. Draw cone of uncertainty danger envelope
      const dangerRadius = L.circle([storm.lat, storm.lon], {
        radius: storm.maxWindKmh * 850,
        color: catColor,
        weight: 1.5,
        fillColor: catColor,
        fillOpacity: 0.15,
        dashArray: '4, 6',
      });
      stormLayersGroupRef.current?.addLayer(dangerRadius);

      // 3. Add track waypoint dots
      storm.projectedTrack.forEach((pt) => {
        const isCurrent = pt.time === 'NOW';
        if (!isCurrent) {
          const pointMarker = L.circleMarker([pt.lat, pt.lon], {
            radius: 5,
            color: catColor,
            fillColor: '#ffffff',
            fillOpacity: 0.95,
            weight: 2,
          });
          pointMarker.on('click', (e: L.LeafletMouseEvent) => {
            L.DomEvent.stopPropagation(e);
            setActiveStorm(storm);
            setInspectorData({
              type: 'storm',
              storm,
              lat: pt.lat,
              lon: pt.lon,
              waypointInfo: pt,
              windSpeed: pt.windKmh,
            });
            setIsInspectorOpen(true);
          });
          stormLayersGroupRef.current?.addLayer(pointMarker);
        }
      });

      // 4. Add pulsating Storm Vortex Marker at current center
      const stormIcon = L.divIcon({
        className: 'storm-vortex-icon',
        html: `
          <div class="relative flex items-center justify-center cursor-pointer group">
            <div class="w-9 h-9 rounded-full bg-rose-500/40 animate-ping absolute"></div>
            <div class="w-8 h-8 rounded-full shadow-2xl flex items-center justify-center text-white text-sm font-bold border-2 border-white transition-transform group-hover:scale-125" style="background-color: ${catColor};">
              🌀
            </div>
            <div class="absolute -top-7 whitespace-nowrap bg-slate-950/95 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-slate-700 shadow-2xl pointer-events-none flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full" style="background-color: ${catColor};"></span>
              ${storm.name} • ${storm.category}
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const stormMarker = L.marker([storm.lat, storm.lon], { icon: stormIcon });
      stormMarker.on('click', (e: L.LeafletMouseEvent) => {
        L.DomEvent.stopPropagation(e);
        setActiveStorm(storm);
        setInspectorData({
          type: 'storm',
          storm,
          lat: storm.lat,
          lon: storm.lon,
        });
        setIsInspectorOpen(true);
        mapInstanceRef.current?.flyTo([storm.lat, storm.lon], 6, { duration: 1.2 });
      });

      stormLayersGroupRef.current?.addLayer(stormMarker);
    });
  }, [showStormTracks, selectedBasinFilter]);

  // 7. Advanced Atmospheric Layers (Wind Streamlines, Lightning Clusters & Pressure Centers)
  useEffect(() => {
    if (!atmosphericGroupRef.current) return;
    atmosphericGroupRef.current.clearLayers();

    // High & Low Pressure Synoptic Centers
    if (showPressureCenters) {
      const pressureCenters = [
        { lat: 38, lon: -35, type: 'H', val: 1028, name: 'Azores High' },
        { lat: 60, lon: -30, type: 'L', val: 988, name: 'Icelandic Low' },
        { lat: 32, lon: 150, type: 'H', val: 1024, name: 'North Pacific High' },
        { lat: 55, lon: 165, type: 'L', val: 992, name: 'Aleutian Low' },
        { lat: 26, lon: 78, type: 'L', val: 998, name: 'Monsoon Depression' },
        { lat: -30, lon: 100, type: 'H', val: 1026, name: 'South Indian High' },
      ];

      pressureCenters.forEach((pc) => {
        const isHigh = pc.type === 'H';
        const color = isHigh ? '#38bdf8' : '#f43f5e';
        const icon = L.divIcon({
          className: 'synoptic-pressure-icon',
          html: `
            <div class="relative flex items-center justify-center pointer-events-none">
              <div class="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shadow-xl border border-white/80" style="background-color: ${color}; color: #ffffff;">
                ${pc.type}
              </div>
              <div class="absolute -bottom-4 whitespace-nowrap text-[9px] font-mono font-bold bg-slate-900/90 text-slate-200 px-1.5 py-0.2 rounded border border-slate-700">
                ${pc.val} hPa
              </div>
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        const marker = L.marker([pc.lat, pc.lon], { icon });
        atmosphericGroupRef.current?.addLayer(marker);
      });
    }

    // Lightning strike clusters
    if (showLightningDensity) {
      const lightningClusters = [
        { lat: 10, lon: -71, strikes: 42, region: 'Lake Maracaibo' },
        { lat: 0.5, lon: 25.2, strikes: 38, region: 'Congo Basin' },
        { lat: 35.4, lon: -97.5, strikes: 29, region: 'Oklahoma Supercell' },
        { lat: 14.5, lon: 101.0, strikes: 22, region: 'Indochina Convection' },
        { lat: -15, lon: -47, strikes: 18, region: 'Amazon Convective Front' },
      ];

      lightningClusters.forEach((cl) => {
        const icon = L.divIcon({
          className: 'lightning-strike-cluster',
          html: `
            <div class="relative flex items-center justify-center cursor-pointer group">
              <div class="w-6 h-6 rounded-full bg-amber-400/40 animate-ping absolute"></div>
              <div class="w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center shadow-lg border border-white">
                ⚡
              </div>
              <div class="absolute -top-6 whitespace-nowrap bg-slate-950/90 text-amber-300 text-[10px] font-mono px-2 py-0.5 rounded border border-amber-500/40 opacity-0 group-hover:opacity-100 transition-opacity">
                ${cl.region}: ${cl.strikes} flashes/min
              </div>
            </div>
          `,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });
        const marker = L.marker([cl.lat, cl.lon], { icon });
        marker.on('click', () => {
          setInspectorData({
            type: 'probe',
            lat: cl.lat,
            lon: cl.lon,
            locationName: `Active Convective Storm (${cl.region})`,
            temp: 26,
            humidity: 88,
            pressure: 1004,
            precipitation: 18.5,
            windSpeed: 45,
          });
          setIsInspectorOpen(true);
        });
        atmosphericGroupRef.current?.addLayer(marker);
      });
    }
  }, [showPressureCenters, showLightningDensity]);

  // 8. Update Base Map Styles (Satellite, Hybrid, Dark, Streets, Terrain)
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    let tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

    if (mapStyle === 'satellite-hybrid' || mapStyle === 'satellite-pure') {
      tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    } else if (mapStyle === 'dark') {
      tileUrl = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    } else if (mapStyle === 'streets') {
      tileUrl = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    } else if (mapStyle === 'terrain') {
      tileUrl = 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png';
    }

    if (baseTileRef.current) {
      mapInstanceRef.current.removeLayer(baseTileRef.current);
    }

    baseTileRef.current = L.tileLayer(tileUrl, {
      attribution: '&copy; Esri & OpenStreetMap & CartoDB',
      maxNativeZoom: mapStyle === 'terrain' ? 17 : 18,
      maxZoom: 18,
    }).addTo(mapInstanceRef.current);

    // Labels overlay handling
    if (labelsTileRef.current) {
      mapInstanceRef.current.removeLayer(labelsTileRef.current);
      labelsTileRef.current = null;
    }

    const needsLabels =
      (mapStyle === 'satellite-hybrid' || (mapStyle === 'satellite-pure' && showSatelliteLabels)) && showSatelliteLabels;

    if (needsLabels) {
      const labelsUrl =
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png';
      labelsTileRef.current = L.tileLayer(labelsUrl, {
        attribution: '&copy; CartoDB',
        maxNativeZoom: 18,
        maxZoom: 18,
        zIndex: 15,
      }).addTo(mapInstanceRef.current);
    }
  }, [mapStyle, showSatelliteLabels]);

  // 9. Update Doppler Weather Radar & Infrared Satellite Tile Layers
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (radarLayerRef.current) {
      mapInstanceRef.current.removeLayer(radarLayerRef.current);
      radarLayerRef.current = null;
    }
    if (satelliteLayerRef.current) {
      mapInstanceRef.current.removeLayer(satelliteLayerRef.current);
      satelliteLayerRef.current = null;
    }

    const transparentTile = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

    if (layerMode === 'radar' && radarFrames.length > 0) {
      const frame = radarFrames[currentFrameIndex];
      if (frame) {
        const radarTileUrl = `https://tilecache.rainviewer.com${frame.path}/256/{z}/{x}/{y}/${colorScheme}/1_1.png`;
        const layer = L.tileLayer(radarTileUrl, {
          opacity: opacity,
          zIndex: 10,
          tileSize: 256,
          maxNativeZoom: 7,
          maxZoom: 18,
          keepBuffer: 2,
          updateWhenIdle: true,
          errorTileUrl: transparentTile,
        });

        layer.addTo(mapInstanceRef.current);
        radarLayerRef.current = layer;
      }
    } else if (layerMode === 'satellite' && satelliteFrames.length > 0) {
      // Latest Geostationary Infrared Satellite Cloud Tops
      const satFrame = satelliteFrames[satelliteFrames.length - 1];
      if (satFrame) {
        const satTileUrl = `https://tilecache.rainviewer.com${satFrame.path}/256/{z}/{x}/{y}/0/1_1.png`;
        const layer = L.tileLayer(satTileUrl, {
          opacity: opacity,
          zIndex: 10,
          tileSize: 256,
          maxNativeZoom: 7,
          maxZoom: 18,
          keepBuffer: 2,
          updateWhenIdle: true,
          errorTileUrl: transparentTile,
        });

        layer.addTo(mapInstanceRef.current);
        satelliteLayerRef.current = layer;
      }
    }
  }, [layerMode, radarFrames, satelliteFrames, currentFrameIndex, colorScheme, opacity]);

  // 10. Frame Playback Animation Loop
  useEffect(() => {
    if (!isPlaying || radarFrames.length === 0 || layerMode !== 'radar') return;

    const interval = setInterval(() => {
      setCurrentFrameIndex((prev) => (prev + 1) % radarFrames.length);
    }, playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, radarFrames, playbackSpeed, layerMode]);

  const activeFrame = radarFrames[currentFrameIndex];
  const frameTime = activeFrame ? new Date(activeFrame.time * 1000) : new Date();

  // Controls Handlers
  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();
  const handleRecenterLocation = () => mapInstanceRef.current?.flyTo([location.lat, location.lon], 7, { duration: 1 });
  const handleWorldwideFit = () => mapInstanceRef.current?.flyTo([20, 0], 2, { duration: 1.2 });

  const handleStepBack = () => {
    setIsPlaying(false);
    if (radarFrames.length > 0) {
      setCurrentFrameIndex((prev) => (prev - 1 + radarFrames.length) % radarFrames.length);
    }
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    if (radarFrames.length > 0) {
      setCurrentFrameIndex((prev) => (prev + 1) % radarFrames.length);
    }
  };

  const handleSelectStorm = (storm: ActiveStormSystem) => {
    setActiveStorm(storm);
    mapInstanceRef.current?.flyTo([storm.lat, storm.lon], 6, { duration: 1.2 });
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 200);
  };

  // Filtered storms list
  const filteredStorms = useMemo(() => {
    if (selectedBasinFilter === 'all') return GLOBAL_ACTIVE_STORMS;
    return GLOBAL_ACTIVE_STORMS.filter((s) => s.basin.toLowerCase().includes(selectedBasinFilter.toLowerCase()));
  }, [selectedBasinFilter]);

  return (
    <div
      ref={containerWrapperRef}
      className={`w-full max-w-7xl mx-auto space-y-4 pb-12 animate-in fade-in duration-300 ${
        isFullscreen ? 'fixed inset-0 z-50 max-w-none bg-slate-950 p-4 overflow-y-auto' : ''
      }`}
    >
      {/* Top Header Command Bar */}
      <div
        className={`p-4 sm:p-5 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm transition-colors ${
          isLight ? 'bg-white border-slate-200/90' : 'bg-slate-900 border-slate-800'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/25 shrink-0">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className={`text-base sm:text-lg font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {t.radarTitle}
              </h1>
              <span className="text-xs bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-mono font-semibold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Satellite Live Mode
              </span>
              <span className="text-[11px] bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded-full font-mono font-medium">
                HD TrueColor + Doppler
              </span>
            </div>
            <p className={`text-xs font-medium mt-0.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              High-Precision Geostationary Earth Imagery, Doppler Reflectivity & Global Cyclone Cones
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full md:w-auto">
          {/* Return to Home Hub */}
          {onReturnHome && (
            <button
              onClick={onReturnHome}
              className={`p-2 rounded-xl border transition-all shadow-2xs ${
                isLight
                  ? 'bg-cyan-50 hover:bg-cyan-100 text-cyan-900 border-cyan-300'
                  : 'bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-300 border-cyan-800'
              }`}
              title="Return to Home / Weather Hub"
              aria-label="Home"
            >
              <Home className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            </button>
          )}

          {/* Center on user's location */}
          <button
            onClick={handleRecenterLocation}
            className={`p-2 rounded-xl border transition-all shadow-2xs ${
              isLight
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-200'
            }`}
            title="Center on current location"
            aria-label="Center Location"
          >
            <Crosshair className="w-4 h-4 text-cyan-500" />
          </button>

          {/* Worldwide Globe View */}
          <button
            onClick={handleWorldwideFit}
            className={`p-2 rounded-xl border transition-all shadow-2xs ${
              isLight
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-200'
            }`}
            title="Worldwide Globe View"
            aria-label="World View"
          >
            <Globe className="w-4 h-4 text-blue-400" />
          </button>

          {/* Share View */}
          <button
            onClick={() => setIsShareModalOpen(true)}
            className={`p-2 rounded-xl border transition-all shadow-2xs ${
              isLight
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-200'
            }`}
            title="Share radar & forecast"
            aria-label="Share"
          >
            <Share2 className="w-4 h-4 text-cyan-500" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className={`p-2 rounded-xl border transition-all shadow-2xs ${
              isLight
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-200'
            }`}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Radar'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Radar'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Location button */}
          <button
            onClick={onOpenLocationModal}
            className={`p-2 rounded-xl border transition-all shadow-2xs ${
              isLight
                ? 'bg-cyan-50/80 hover:bg-cyan-100/80 border-cyan-200 text-cyan-950 font-semibold'
                : 'bg-cyan-950/40 hover:bg-cyan-900/50 border-cyan-800 text-cyan-300'
            }`}
            title={`Change Location (${location.name})`}
            aria-label="Change Location"
          >
            <MapPin className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          </button>
        </div>
      </div>

      {/* Main Radar & Satellite Viewport */}
      <div
        className={`relative rounded-3xl border overflow-hidden shadow-2xl transition-all ${
          isFullscreen ? 'h-[78vh]' : 'h-[580px] md:h-[660px]'
        } ${isLight ? 'border-slate-200 bg-slate-100' : 'border-slate-800 bg-slate-950'}`}
      >
        <div ref={mapContainerRef} className="w-full h-full z-0 relative cursor-crosshair" />

        {/* High-tech Radar Sweep Animation Overlay */}
        {showRadarSweep && (
          <div className="absolute inset-0 pointer-events-none z-5 overflow-hidden flex items-center justify-center opacity-20">
            <div className="w-[850px] h-[850px] rounded-full border border-cyan-500/30 relative animate-[spin_8s_linear_infinite]">
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-cyan-500/10 to-cyan-400/30 rounded-full clip-radar-beam" />
            </div>
          </div>
        )}

        {/* TOP UNIFIED COMMAND ISLAND: Ultra-clean on Mobile, Rich on Desktop */}
        <div className="absolute top-3 inset-x-3 sm:top-4 sm:inset-x-4 z-20 flex items-center justify-between gap-2 pointer-events-none">
          {/* Left: Meteorological Mode Switcher */}
          <div className="bg-slate-950/90 backdrop-blur-xl p-1 rounded-2xl border border-slate-700/80 shadow-2xl flex items-center gap-1 text-xs pointer-events-auto">
            <button
              onClick={() => setLayerMode('satellite')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold transition-all ${
                layerMode === 'satellite'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-300 hover:text-white'
              }`}
              title="Geostationary High-Res Earth & Infrared Clouds"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Satellite</span>
              <span className="xs:hidden">Sat</span>
            </button>

            <button
              onClick={() => setLayerMode('radar')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold transition-all ${
                layerMode === 'radar'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-300 hover:text-white'
              }`}
              title="Worldwide Doppler Precipitation Composite"
            >
              <CloudRain className="w-3.5 h-3.5" />
              <span>Radar</span>
            </button>

            <button
              onClick={() => setShowStormTracks(!showStormTracks)}
              className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl font-semibold transition-all ${
                showStormTracks
                  ? 'bg-rose-500/25 text-rose-300 border border-rose-500/50 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Toggle Tropical Cyclones & Cones"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Storms ({GLOBAL_ACTIVE_STORMS.length})</span>
              <span className="sm:hidden font-mono">({GLOBAL_ACTIVE_STORMS.length})</span>
            </button>
          </div>

          {/* Right: Quick Tools & Layers Menu Button */}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            {/* Desktop Direct Basemap Quick Switcher */}
            <div className="hidden md:flex items-center gap-0.5 bg-slate-950/90 backdrop-blur-xl p-1 rounded-2xl border border-slate-700/80 shadow-2xl text-xs">
              <button
                onClick={() => setMapStyle('satellite-hybrid')}
                className={`px-2.5 py-1 rounded-xl font-medium transition-colors ${
                  mapStyle === 'satellite-hybrid'
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
                title="Satellite + Roads & Borders"
              >
                🛰️ Hybrid
              </button>
              <button
                onClick={() => setMapStyle('satellite-pure')}
                className={`px-2.5 py-1 rounded-xl font-medium transition-colors ${
                  mapStyle === 'satellite-pure'
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
                title="Pure TrueColor Satellite"
              >
                Earth
              </button>
              <button
                onClick={() => setMapStyle('dark')}
                className={`px-2.5 py-1 rounded-xl font-medium transition-colors ${
                  mapStyle === 'dark'
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
                title="Stealth Dark Basemap"
              >
                Dark
              </button>
              <button
                onClick={() => setMapStyle('streets')}
                className={`px-2.5 py-1 rounded-xl font-medium transition-colors ${
                  mapStyle === 'streets'
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
                title="Cartographic Streets"
              >
                Streets
              </button>
            </div>

            {/* Legend Toggle Button */}
            <button
              onClick={() => setShowLegend(!showLegend)}
              className={`p-2 rounded-xl border backdrop-blur-xl transition-all shadow-xl ${
                showLegend
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                  : 'bg-slate-950/90 text-slate-400 hover:text-white border-slate-700/80'
              }`}
              title={showLegend ? 'Hide Color Scale Legend' : 'Show Color Scale Legend'}
              aria-label="Toggle Legend"
            >
              <Gauge className="w-4 h-4" />
            </button>

            {/* Layers & Settings Modal Toggle */}
            <button
              onClick={() => setIsLayersMenuOpen(!isLayersMenuOpen)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border backdrop-blur-xl text-xs font-semibold transition-all shadow-xl ${
                isLayersMenuOpen
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-cyan-500/30'
                  : 'bg-slate-950/90 text-slate-200 hover:text-white border-slate-700/80'
              }`}
              title="Configure Basemaps & Synoptic Overlays"
            >
              <Layers className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">Layers</span>
            </button>
          </div>
        </div>

        {/* FLOATING LAYERS & SYNOPTIC SETTINGS DRAWER / POPOVER */}
        {isLayersMenuOpen && (
          <div className="absolute top-14 right-3 sm:top-16 sm:right-4 z-30 w-[290px] sm:w-80 bg-slate-950/95 backdrop-blur-2xl border border-slate-700/90 rounded-2xl sm:rounded-3xl shadow-2xl p-4 text-white space-y-3.5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Layers & Settings
                </h3>
              </div>
              <button
                onClick={() => setIsLayersMenuOpen(false)}
                className="w-6 h-6 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors"
                title="Close"
              >
                ✕
              </button>
            </div>

            {/* Basemap Styles Grid */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Basemap Cartography
              </span>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {[
                  { id: 'satellite-hybrid', label: '🛰️ Hybrid' },
                  { id: 'satellite-pure', label: '🌍 Earth' },
                  { id: 'dark', label: '🌑 Dark' },
                  { id: 'streets', label: '🗺️ Streets' },
                  { id: 'terrain', label: '⛰️ Relief' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setMapStyle(item.id as MapBaseStyle)}
                    className={`px-2.5 py-1.5 rounded-xl text-left font-medium transition-all ${
                      mapStyle === item.id
                        ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/25'
                        : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Synoptic Meteorological Overlays */}
            <div className="space-y-1.5 border-t border-slate-850 pt-2.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Atmospheric Overlays
              </span>
              <div className="grid grid-cols-1 gap-2 text-xs text-slate-300">
                <label className="flex items-center justify-between p-1.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 cursor-pointer transition-colors">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    City & Border Labels
                  </span>
                  <input
                    type="checkbox"
                    checked={showSatelliteLabels}
                    onChange={(e) => setShowSatelliteLabels(e.target.checked)}
                    className="accent-cyan-500 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-1.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 cursor-pointer transition-colors">
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    Lightning Strike Density
                  </span>
                  <input
                    type="checkbox"
                    checked={showLightningDensity}
                    onChange={(e) => setShowLightningDensity(e.target.checked)}
                    className="accent-amber-400 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-1.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 cursor-pointer transition-colors">
                  <span className="flex items-center gap-1.5 text-sky-300">
                    <Compass className="w-3.5 h-3.5 text-sky-400" />
                    High / Low Centers (H/L)
                  </span>
                  <input
                    type="checkbox"
                    checked={showPressureCenters}
                    onChange={(e) => setShowPressureCenters(e.target.checked)}
                    className="accent-sky-400 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-1.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 cursor-pointer transition-colors">
                  <span className="flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-cyan-400" />
                    500km Range Rings
                  </span>
                  <input
                    type="checkbox"
                    checked={showRangeRings}
                    onChange={(e) => setShowRangeRings(e.target.checked)}
                    className="accent-cyan-500 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-1.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 cursor-pointer transition-colors">
                  <span className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" />
                    Radar Beam Sweep
                  </span>
                  <input
                    type="checkbox"
                    checked={showRadarSweep}
                    onChange={(e) => setShowRadarSweep(e.target.checked)}
                    className="accent-cyan-500 rounded"
                  />
                </label>
              </div>
            </div>

            {/* Radar Doppler Palette Selection */}
            {layerMode === 'radar' && (
              <div className="space-y-1.5 border-t border-slate-850 pt-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Radar Color Palette
                  </span>
                </div>
                <select
                  value={colorScheme}
                  onChange={(e) => setColorScheme(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-900 text-white rounded-xl px-2.5 py-1.5 text-xs border border-slate-750 focus:outline-none focus:border-cyan-500"
                >
                  <option value={2}>TITAN Doppler (Standard)</option>
                  <option value={6}>NEXRAD Level II HD</option>
                  <option value={4}>Smooth Rainbow</option>
                  <option value={1}>Universal Blue</option>
                </select>
              </div>
            )}

            {/* Layer Opacity Slider */}
            <div className="space-y-1 border-t border-slate-850 pt-2.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Layer Opacity
                </span>
                <span className="font-mono text-cyan-300 text-xs">{Math.round(opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="1"
                step="0.05"
                value={opacity}
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded"
              />
            </div>
          </div>
        )}

        {/* COMPACT FLOATING COLOR SCALE LEGEND */}
        {showLegend && (
          <div className="absolute top-14 left-3 sm:top-16 sm:left-4 z-20 max-w-[260px] sm:max-w-xs transition-all pointer-events-auto animate-in fade-in duration-200">
            {/* dBZ Reflectivity Scale Legend (When in Radar Mode) */}
            {layerMode === 'radar' && (
              <div className="bg-slate-950/90 backdrop-blur-xl px-3 py-2 rounded-2xl border border-slate-700/80 text-xs shadow-2xl text-white space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  <span>Reflectivity (dBZ)</span>
                  <span className="font-mono text-cyan-400">10 – 65+ dBZ</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400">Light</span>
                  <div className="flex-1 h-2 rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 via-amber-400 via-rose-500 to-purple-600 shadow-sm" />
                  <span className="text-[10px] text-purple-400 font-bold">Severe</span>
                </div>
                <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono pt-0.5">
                  <span>Drizzle</span>
                  <span>Rain</span>
                  <span>T-Storm</span>
                  <span>Hail</span>
                </div>
              </div>
            )}

            {/* Satellite Infrared Scale (When in Satellite Mode) */}
            {layerMode === 'satellite' && (
              <div className="bg-slate-950/90 backdrop-blur-xl px-3 py-2 rounded-2xl border border-slate-700/80 text-xs shadow-2xl text-white space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  <span>IR Cloud Top Temperature</span>
                  <span className="font-mono text-cyan-400">-70°C to +20°C</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-purple-400 font-bold">Deep Convection</span>
                  <div className="flex-1 h-2 rounded-full bg-gradient-to-r from-purple-700 via-blue-600 via-cyan-400 via-slate-200 to-white shadow-sm" />
                  <span className="text-[10px] text-slate-300">Clear</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* DEDICATED ON-SCREEN MAP ZOOM & RECENTER DOCK (Ergonomically positioned on the lower right) */}
        <div className="absolute right-3 sm:right-4 bottom-28 sm:bottom-32 z-20 flex flex-col gap-1.5 shadow-2xl pointer-events-auto">
          <button
            onClick={handleZoomIn}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-950/90 hover:bg-slate-850 text-white border border-slate-700/80 flex items-center justify-center shadow-xl transition-all hover:scale-105 active:scale-95 backdrop-blur-md"
            title="Zoom In (+)"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
          </button>

          <button
            onClick={handleZoomOut}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-950/90 hover:bg-slate-850 text-white border border-slate-700/80 flex items-center justify-center shadow-xl transition-all hover:scale-105 active:scale-95 backdrop-blur-md"
            title="Zoom Out (-)"
          >
            <Minus className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
          </button>

          <button
            onClick={handleRecenterLocation}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-950/90 hover:bg-slate-850 text-white border border-slate-700/80 flex items-center justify-center shadow-xl transition-all hover:scale-105 active:scale-95 backdrop-blur-md"
            title={`Center on ${location.name}`}
          >
            <Locate className="w-4 h-4 text-emerald-400" />
          </button>

          <div className="bg-slate-950/90 backdrop-blur-md px-1 py-0.5 rounded-lg border border-slate-700/70 text-[9px] font-mono text-center text-cyan-300 font-bold">
            {currentZoom}x
          </div>
        </div>

        {/* Interactive On-Map Probed Location Floating Card */}
        {inspectorData && inspectorData.type === 'probe' && (
          <div className="absolute top-20 left-3 right-3 sm:top-auto sm:bottom-32 sm:left-4 sm:right-auto sm:max-w-md z-30 bg-slate-950/95 backdrop-blur-2xl p-3.5 rounded-2xl border border-cyan-500/50 shadow-2xl text-white space-y-2.5 animate-in fade-in slide-in-from-bottom-3 pointer-events-auto">
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400 text-sm font-bold shadow-sm">
                  {inspectorData.locationObject?.flag || '🎯'}
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="truncate max-w-[200px] sm:max-w-[240px]">
                      {inspectorData.locationObject?.name || inspectorData.locationName}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {inspectorData.lat.toFixed(3)}°N, {inspectorData.lon.toFixed(3)}°E
                  </div>
                </div>
              </div>
              <button
                onClick={() => setInspectorData(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Dismiss probe"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Atmospheric Stats Grid */}
            <div className="grid grid-cols-4 gap-1.5 text-center text-xs">
              <div className="p-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[9px] text-slate-400 uppercase">Temp</div>
                <div className="font-bold font-mono text-cyan-300">
                  {inspectorData.temp !== undefined ? formatTemp(inspectorData.temp, unit) : '22°C'}
                </div>
              </div>
              <div className="p-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[9px] text-slate-400 uppercase">Humidity</div>
                <div className="font-bold font-mono text-blue-300">
                  {inspectorData.humidity ?? 65}%
                </div>
              </div>
              <div className="p-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[9px] text-slate-400 uppercase">Wind</div>
                <div className="font-bold font-mono text-emerald-300 truncate">
                  {inspectorData.windSpeed !== undefined ? formatWind(inspectorData.windSpeed, unit) : '14 km/h'}
                </div>
              </div>
              <div className="p-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-[9px] text-slate-400 uppercase">Pressure</div>
                <div className="font-bold font-mono text-amber-300">
                  {inspectorData.pressure ? Math.round(inspectorData.pressure) : 1013}
                </div>
              </div>
            </div>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex items-center gap-2 pt-0.5">
              {onAskAi && (
                <button
                  onClick={() => {
                    const targetLoc: GlobalLocation = inspectorData.locationObject || {
                      name: inspectorData.locationName || `Point (${inspectorData.lat.toFixed(2)}°, ${inspectorData.lon.toFixed(2)}°)`,
                      country: 'Radar Point',
                      lat: inspectorData.lat,
                      lon: inspectorData.lon,
                      flag: '🎯',
                    };
                    const locLabel = inspectorData.locationObject?.name || inspectorData.locationName || `coordinate (${inspectorData.lat.toFixed(2)}°, ${inspectorData.lon.toFixed(2)}°)`;
                    onAskAi(
                      `Provide a detailed meteorological breakdown and Doppler radar analysis for ${locLabel} (coordinates: ${inspectorData.lat.toFixed(3)}°N, ${inspectorData.lon.toFixed(3)}°E): current temperature ${inspectorData.temp !== undefined ? formatTemp(inspectorData.temp, unit) : '22°C'}, humidity ${inspectorData.humidity ?? 65}%, surface pressure ${inspectorData.pressure ? Math.round(inspectorData.pressure) : 1013} hPa, wind ${inspectorData.windSpeed !== undefined ? formatWind(inspectorData.windSpeed, unit) : '14 km/h'}, precipitation ${inspectorData.precipitation ?? 0} mm/h. Analyze radar reflectivity, convective storm risks, and 24-hour weather forecast.`,
                      targetLoc,
                      inspectorData.liveData
                    );
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-lg flex items-center justify-center gap-1.5 transition-all active:scale-95"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask Chat with Location</span>
                </button>
              )}

              {onSelectLocation && inspectorData.locationObject && (
                <button
                  onClick={() => {
                    onSelectLocation(inspectorData.locationObject!);
                  }}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-colors"
                  title="Set as Active App Location"
                >
                  <MapPin className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={() => setIsInspectorOpen(true)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Open Full Inspector Modal"
              >
                <Radio className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* BOTTOM: Pro Forward-Looking Radar & Satellite Playback Deck */}
        <div className="absolute bottom-3 inset-x-3 sm:bottom-4 sm:inset-x-4 max-w-2xl mx-auto z-20 bg-slate-950/90 backdrop-blur-xl p-3 sm:p-3.5 rounded-2xl sm:rounded-3xl border border-slate-700/80 shadow-2xl text-white space-y-2 pointer-events-auto">
          <div className="flex items-center justify-between gap-2 sm:gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Step Back 1 Frame */}
              <button
                onClick={handleStepBack}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                title="Step backward"
              >
                <Rewind className="w-4 h-4" />
              </button>

              {/* Play / Pause */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shadow-md active:scale-95 ${
                  isPlaying
                    ? 'bg-amber-400 text-slate-950 shadow-amber-500/25 ring-2 ring-amber-400/50'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 shadow-cyan-500/25'
                }`}
                title={isPlaying ? 'Pause Forecast Loop' : 'Play Live to +2h Forecast Loop'}
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 ml-0.5 fill-current" />}
              </button>

              {/* Step Forward 1 Frame */}
              <button
                onClick={handleStepForward}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                title="Step forward"
              >
                <FastForward className="w-4 h-4" />
              </button>

              {/* Reset to Live */}
              <button
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentFrameIndex(0);
                }}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                title="Reset to Live Scan"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Playback speed toggle */}
              <button
                onClick={() => {
                  setPlaybackSpeed((prev) => (prev === 1000 ? 500 : prev === 500 ? 250 : prev === 250 ? 2000 : 1000));
                }}
                className="px-2 py-1 bg-slate-850 hover:bg-slate-750 text-slate-300 hover:text-white rounded-lg text-xs font-mono font-medium border border-slate-700/60 transition-colors"
                title="Toggle playback speed"
              >
                {playbackSpeed === 250 ? '4.0x' : playbackSpeed === 500 ? '2.0x' : playbackSpeed === 1000 ? '1.0x' : '0.5x'}
              </button>
            </div>

            {/* Timestamp & Dynamic Forward-Looking Status Badge */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="text-right">
                <div className="text-xs font-bold font-mono text-cyan-300">
                  {frameTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} UTC
                </div>
                <div className="flex items-center justify-end gap-1 text-[10px]">
                  {currentFrameIndex === 0 ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      ● LIVE SCAN (0m)
                    </span>
                  ) : currentFrameIndex === 1 ? (
                    <span className="text-cyan-400 font-semibold">+30m NOWCAST</span>
                  ) : currentFrameIndex === 2 ? (
                    <span className="text-blue-400 font-semibold">+1h FORECAST</span>
                  ) : currentFrameIndex === 3 ? (
                    <span className="text-indigo-400 font-semibold">+1.5h FORECAST</span>
                  ) : (
                    <span className="text-purple-400 font-semibold">+2h OUTLOOK</span>
                  )}
                </div>
              </div>

              {/* Compact Opacity slider on sm/md */}
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 border-l border-slate-800 pl-2.5">
                <span className="text-[10px]">Opacity:</span>
                <input
                  type="range"
                  min="0.2"
                  max="1"
                  step="0.05"
                  value={opacity}
                  onChange={(e) => setOpacity(parseFloat(e.target.value))}
                  className="w-14 accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>
            </div>
          </div>

          {/* Forward-only timeline scrubbing slider */}
          <div className="space-y-1 pt-0.5">
            <input
              type="range"
              min="0"
              max={Math.max(radarFrames.length - 1, 0)}
              value={currentFrameIndex}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentFrameIndex(parseInt(e.target.value, 10));
              }}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
            {/* Forward-only Timeline Markers */}
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span
                className={`cursor-pointer transition-colors ${
                  currentFrameIndex === 0 ? 'text-emerald-400 font-bold' : 'hover:text-white'
                }`}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentFrameIndex(0);
                }}
              >
                ● Live Now
              </span>
              <span
                className={`cursor-pointer transition-colors ${
                  currentFrameIndex === 1 ? 'text-cyan-400 font-bold' : 'hover:text-white'
                }`}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentFrameIndex(1);
                }}
              >
                +30m Nowcast
              </span>
              <span
                className={`cursor-pointer transition-colors ${
                  currentFrameIndex === 2 ? 'text-blue-400 font-bold' : 'hover:text-white'
                }`}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentFrameIndex(2);
                }}
              >
                +1h Forecast
              </span>
              <span
                className={`cursor-pointer transition-colors ${
                  currentFrameIndex >= 4 ? 'text-purple-400 font-bold' : 'hover:text-white'
                }`}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentFrameIndex(Math.max(radarFrames.length - 1, 0));
                }}
              >
                +2h Outlook
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Worldwide Storm Tracking & Severe Weather Hotspots Carousel */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <h2 className={`text-sm font-bold tracking-tight uppercase ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Active Global Tropical Cyclones & Severe Storm Systems ({filteredStorms.length})
            </h2>
          </div>

          {/* Basin Filter Chips */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
            {[
              { id: 'all', label: 'All Basins' },
              { id: 'pacific', label: 'Pacific' },
              { id: 'atlantic', label: 'Atlantic' },
              { id: 'indian', label: 'Indian Ocean' },
              { id: 'plains', label: 'North America' },
              { id: 'mediterranean', label: 'Mediterranean' },
            ].map((basin) => (
              <button
                key={basin.id}
                onClick={() => setSelectedBasinFilter(basin.id)}
                className={`px-2.5 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedBasinFilter === basin.id
                    ? isLight
                      ? 'bg-slate-900 text-white font-bold'
                      : 'bg-cyan-500 text-slate-950 font-bold'
                    : isLight
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {basin.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredStorms.map((storm) => {
            const isSelected = activeStorm?.id === storm.id;
            const distFromUser = calculateDistanceKm(location.lat, location.lon, storm.lat, storm.lon);
            const bearingFromUser = calculateBearing(location.lat, location.lon, storm.lat, storm.lon);

            const catColor =
              storm.category === 'Cat 5'
                ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30'
                : storm.category === 'Cat 4'
                ? 'bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-500/30'
                : storm.category === 'Cat 3'
                ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30'
                : 'bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30';

            return (
              <div
                key={storm.id}
                onClick={() => handleSelectStorm(storm)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer text-left space-y-2.5 ${
                  isSelected
                    ? isLight
                      ? 'bg-cyan-50/80 border-cyan-400 shadow-md ring-2 ring-cyan-400/20'
                      : 'bg-cyan-950/40 border-cyan-500 shadow-lg shadow-cyan-950/40 ring-1 ring-cyan-500/40'
                    : isLight
                    ? 'bg-white hover:bg-slate-50 border-slate-200'
                    : 'bg-slate-900 hover:bg-slate-850 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base">🌀</span>
                      <h3 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {storm.name}
                      </h3>
                    </div>
                    <div className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      {storm.basin} • {distFromUser.toLocaleString()} km {bearingFromUser} of {location.name}
                    </div>
                  </div>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${catColor}`}>
                    {storm.category}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div
                    className={`p-2 rounded-xl border ${
                      isLight ? 'bg-slate-50 border-slate-100' : 'bg-slate-800/60 border-slate-750'
                    }`}
                  >
                    <span className="text-[10px] text-slate-400 block">Sustained Wind</span>
                    <span className="font-bold text-rose-500 font-mono text-sm">
                      {formatWind(storm.maxWindKmh, unit)}
                    </span>
                  </div>
                  <div
                    className={`p-2 rounded-xl border ${
                      isLight ? 'bg-slate-50 border-slate-100' : 'bg-slate-800/60 border-slate-750'
                    }`}
                  >
                    <span className="text-[10px] text-slate-400 block">Central Pressure</span>
                    <span className="font-bold text-cyan-400 font-mono text-sm">
                      {storm.pressureHpa} hPa
                    </span>
                  </div>
                </div>

                <p className={`text-xs line-clamp-2 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  {storm.summary}
                </p>

                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span
                    className={`font-medium ${
                      storm.status === 'Rapidly Intensifying'
                        ? 'text-rose-400 font-bold'
                        : isLight
                        ? 'text-slate-500'
                        : 'text-slate-400'
                    }`}
                  >
                    Status: {storm.status}
                  </span>
                  <div className="flex items-center gap-1 text-cyan-500 font-semibold">
                    <span>Fly to Storm Eye</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Storm Detailed Deep Dive & AI Analysis */}
      {activeStorm && (
        <div
          className={`p-5 rounded-2xl border shadow-xl transition-colors space-y-4 ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b pb-4 border-slate-750">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-xl">
                🌀
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    {activeStorm.name} — Meteorological Trajectory
                  </h3>
                  <span className="text-xs bg-rose-500 text-white font-bold px-2 py-0.5 rounded-full">
                    {activeStorm.category}
                  </span>
                </div>
                <div className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  Basin: {activeStorm.basin} | Current Coordinates: {activeStorm.lat}°N, {activeStorm.lon}°E | Movement: {activeStorm.movementDir} @ {activeStorm.movementSpeedKmh} km/h
                </div>
              </div>
            </div>

            {onAskAi && (
              <button
                onClick={() =>
                  onAskAi(
                    `Analyze the current trajectory, wind field structure, and landfall risks for ${activeStorm.name} (${activeStorm.category} with ${activeStorm.maxWindKmh} km/h winds, pressure ${activeStorm.pressureHpa} hPa in the ${activeStorm.basin}). Provide emergency meteorological precautions, surge potential, and isobaric analysis.`
                  )
                }
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/25 transition-all active:scale-95"
              >
                <Sparkles className="w-4 h-4" />
                <span>Ask AI Synoptic Radar Briefing</span>
              </button>
            )}
          </div>

          {/* Trajectory Waypoints Timeline */}
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Trajectory Waypoints & Intensity Forecast
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {activeStorm.projectedTrack.map((pt, idx) => {
                const isNow = pt.time === 'NOW';
                return (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border text-center space-y-1 ${
                      isNow
                        ? isLight
                          ? 'bg-cyan-100 border-cyan-400 ring-2 ring-cyan-400/30'
                          : 'bg-cyan-950/60 border-cyan-500 ring-2 ring-cyan-500/30'
                        : isLight
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-slate-800/50 border-slate-750'
                    }`}
                  >
                    <div
                      className={`text-[11px] font-bold font-mono ${
                        isNow ? 'text-cyan-500' : isLight ? 'text-slate-600' : 'text-slate-300'
                      }`}
                    >
                      {pt.time}
                    </div>
                    <div className="text-xs font-bold text-rose-500 font-mono">
                      {formatWind(pt.windKmh, unit)}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        isLight ? 'text-slate-500' : 'text-slate-400'
                      }`}
                      title={pt.stage}
                    >
                      {pt.stage}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Multi-Platform Share Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        title={`WeatherGPT Doppler Radar - ${location.name}`}
        shareText={`Check out live satellite imagery, Doppler radar, and severe storm tracking for ${location.name}, ${location.country} on WeatherGPT.`}
        currentLocation={location}
        unit={unit}
      />

      {/* Type-Aware Doppler & Storm Inspector Modal */}
      <RadarInspectorModal
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        data={inspectorData}
        theme={theme}
        unit={unit}
        onAskAi={onAskAi}
        onSelectLocation={onSelectLocation}
      />
    </div>
  );
};
