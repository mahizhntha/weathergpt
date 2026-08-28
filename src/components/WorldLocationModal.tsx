import React, { useState, useEffect, useMemo } from 'react';
import { Search, MapPin, Navigation, X, Globe, Check, Loader2, Compass, Layers, ChevronRight, Building2, Map } from 'lucide-react';
import { GlobalLocation, ThemeMode, LanguageCode } from '../types/weather';
import {
  searchGlobalLocations,
  fetchPresetLocations,
  reverseGeocodeGps,
} from '../services/weatherService';
import { TRANSLATIONS } from '../utils/translations';
import { WORLD_HIERARCHY, CountryHierarchy } from '../data/worldHierarchyData';

interface WorldLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (loc: GlobalLocation) => void;
  currentLocation: GlobalLocation;
  theme?: ThemeMode;
  language?: LanguageCode;
}

type ModalTab = 'search' | 'hierarchy' | 'coordinates';

export const WorldLocationModal: React.FC<WorldLocationModalProps> = ({
  isOpen,
  onClose,
  onSelectLocation,
  currentLocation,
  theme = 'dark',
  language = 'en',
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('search');
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GlobalLocation[]>([]);
  const [presets, setPresets] = useState<GlobalLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Hierarchy navigation states
  const [selectedRegion, setSelectedRegion] = useState<string>('India');
  const [selectedCountry, setSelectedCountry] = useState<CountryHierarchy>(WORLD_HIERARCHY[0]);
  const [selectedStateIndex, setSelectedStateIndex] = useState<number>(0);

  // Custom coordinate input
  const [customLat, setCustomLat] = useState<string>('');
  const [customLon, setCustomLon] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');
  const [coordError, setCoordError] = useState<string | null>(null);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const isLight = theme === 'light';

  const regions = useMemo(() => {
    return Array.from(new Set(WORLD_HIERARCHY.map((c) => c.region)));
  }, []);

  const countriesInRegion = useMemo(() => {
    return WORLD_HIERARCHY.filter((c) => c.region === selectedRegion);
  }, [selectedRegion]);

  useEffect(() => {
    if (countriesInRegion.length > 0) {
      setSelectedCountry(countriesInRegion[0]);
      setSelectedStateIndex(0);
    }
  }, [selectedRegion, countriesInRegion]);

  useEffect(() => {
    fetchPresetLocations().then((list) => {
      setPresets(list);
    });
  }, []);

  useEffect(() => {
    setGpsError(null);
    if (!query.trim() || query.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timeout = setTimeout(() => {
      searchGlobalLocations(query).then((results) => {
        setSearchResults(results);
        setIsSearching(false);
      });
    }, 250);

    return () => clearTimeout(timeout);
  }, [query]);

  const handleGpsLocation = () => {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported in this browser environment.');
      return;
    }

    setIsLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        try {
          const revLoc = await reverseGeocodeGps(lat, lon);
          if (revLoc) {
            onSelectLocation(revLoc);
          } else {
            const fallbackGpsLoc: GlobalLocation = {
              name: `GPS Point (${lat.toFixed(3)}°, ${lon.toFixed(3)}°)`,
              admin1: 'Automatic Fix',
              country: 'Local Coordinates',
              lat,
              lon,
              timezone: 'auto',
              flag: '📍',
            };
            onSelectLocation(fallbackGpsLoc);
          }
          setIsLocatingGps(false);
          onClose();
        } catch {
          const fallbackGpsLoc: GlobalLocation = {
            name: `GPS Point (${lat.toFixed(3)}°, ${lon.toFixed(3)}°)`,
            admin1: 'Local Station',
            country: 'Sensor Position',
            lat,
            lon,
            timezone: 'auto',
            flag: '📍',
          };
          onSelectLocation(fallbackGpsLoc);
          setIsLocatingGps(false);
          onClose();
        }
      },
      (err) => {
        console.warn('GPS location error:', err);
        setIsLocatingGps(false);
        setGpsError('GPS permission was denied or timed out. Please enter your city or coordinates.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleCustomCoordinates = (e: React.FormEvent) => {
    e.preventDefault();
    setCoordError(null);
    const lat = parseFloat(customLat);
    const lon = parseFloat(customLon);

    if (isNaN(lat) || lat < -90 || lat > 90) {
      setCoordError('Latitude must be a valid number between -90 and +90 degrees.');
      return;
    }
    if (isNaN(lon) || lon < -180 || lon > 180) {
      setCoordError('Longitude must be a valid number between -180 and +180 degrees.');
      return;
    }

    const loc: GlobalLocation = {
      name: customName.trim() || `Station (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
      admin1: 'Custom Met Coordinates',
      country: 'Observatory Point',
      lat,
      lon,
      timezone: 'auto',
      flag: '📍',
    };

    onSelectLocation(loc);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className={`w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border transition-colors ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-slate-900 border-slate-700/80 text-slate-100'
        }`}
      >
        {/* Header */}
        <div
          className={`p-4 border-b flex items-center justify-between ${
            isLight ? 'border-slate-100 bg-slate-50/70' : 'border-slate-800 bg-slate-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-sm ${
                isLight ? 'bg-cyan-100 text-cyan-700' : 'bg-cyan-500/20 text-cyan-400'
              }`}
            >
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`text-base font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {t.selectLocationTitle || 'Global Location & Weather Station'}
              </h2>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Search country, state/province, district, city, or input coordinates
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              isLight
                ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          className={`flex border-b px-4 gap-2 pt-2 ${
            isLight ? 'border-slate-100 bg-slate-50/40' : 'border-slate-800 bg-slate-900/60'
          }`}
        >
          <button
            onClick={() => setActiveTab('search')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'search'
                ? isLight
                  ? 'border-cyan-600 text-cyan-700'
                  : 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search World Cities</span>
          </button>

          <button
            onClick={() => setActiveTab('hierarchy')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'hierarchy'
                ? isLight
                  ? 'border-cyan-600 text-cyan-700'
                  : 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Country & State Hierarchy</span>
          </button>

          <button
            onClick={() => setActiveTab('coordinates')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'coordinates'
                ? isLight
                  ? 'border-cyan-600 text-cyan-700'
                  : 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Custom Lat/Lon</span>
          </button>
        </div>

        {/* TAB 1: Search World */}
        {activeTab === 'search' && (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Search Input & GPS */}
            <div className={`p-4 border-b space-y-3 ${isLight ? 'border-slate-100' : 'border-slate-800'}`}>
              <div className="relative">
                <Search
                  className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                    isLight ? 'text-slate-400' : 'text-slate-400'
                  }`}
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search any city, state, or district (e.g. Pune, London, Kyoto, Austin)..."
                  autoFocus
                  className={`w-full rounded-xl pl-10 pr-10 py-2.5 text-sm transition-colors border focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-cyan-600 focus:bg-white'
                      : 'bg-slate-950 border-slate-700 text-white placeholder-slate-500 focus:border-cyan-500'
                  }`}
                />
                {isSearching && (
                  <Loader2 className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-cyan-500 animate-spin" />
                )}
                {query && !isSearching && (
                  <button
                    onClick={() => setQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {gpsError && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs">
                  {gpsError}
                </div>
              )}

              <button
                onClick={handleGpsLocation}
                disabled={isLocatingGps}
                className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-medium transition-colors disabled:opacity-50 ${
                  isLight
                    ? 'bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border-cyan-200'
                    : 'bg-slate-800 hover:bg-slate-750 text-cyan-400 border-cyan-500/20'
                }`}
              >
                {isLocatingGps ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-500" />
                    <span>{t.locatingGps || 'Locating device via GPS sensor...'}</span>
                  </>
                ) : (
                  <>
                    <Navigation className="w-3.5 h-3.5 text-cyan-500" />
                    <span>{t.useGpsBtn || 'Use Device GPS Location'}</span>
                  </>
                )}
              </button>
            </div>

            {/* Results or Presets */}
            <div className="overflow-y-auto p-4 flex-1 space-y-4">
              {query.trim().length >= 2 ? (
                <div>
                  <div
                    className={`text-[11px] font-semibold uppercase tracking-wider mb-2 ${
                      isLight ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  >
                    Search Results ({searchResults.length})
                  </div>
                  {searchResults.length === 0 && !isSearching ? (
                    <div
                      className={`text-center py-8 text-sm ${
                        isLight ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      No locations found for "{query}". Try a different district or state name.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {searchResults.map((loc, idx) => {
                        const isSelected =
                          Math.abs(loc.lat - currentLocation.lat) < 0.05 &&
                          Math.abs(loc.lon - currentLocation.lon) < 0.05;
                        return (
                          <button
                            key={`${loc.name}-${loc.lat}-${loc.lon}-${idx}`}
                            onClick={() => {
                              onSelectLocation(loc);
                              onClose();
                            }}
                            className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all ${
                              isSelected
                                ? isLight
                                  ? 'bg-cyan-50 border border-cyan-300 text-cyan-950 font-medium'
                                  : 'bg-cyan-500/15 border border-cyan-500/40 text-white'
                                : isLight
                                ? 'hover:bg-slate-50 text-slate-800 border border-slate-200'
                                : 'hover:bg-slate-800/80 text-slate-200 border border-slate-800'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-xl">{loc.flag || '📍'}</span>
                              <div>
                                <div
                                  className={`text-sm font-medium flex items-center gap-1.5 ${
                                    isLight ? 'text-slate-900' : 'text-white'
                                  }`}
                                >
                                  {loc.name}
                                  {loc.admin1 && (
                                    <span
                                      className={`text-xs font-normal ${
                                        isLight ? 'text-slate-500' : 'text-slate-400'
                                      }`}
                                    >
                                      • {loc.admin1}
                                    </span>
                                  )}
                                </div>
                                <div
                                  className={`text-xs ${
                                    isLight ? 'text-slate-500' : 'text-slate-400'
                                  }`}
                                >
                                  {loc.country} {loc.countryCode ? `(${loc.countryCode})` : ''} • Coordinates: {loc.lat.toFixed(2)}°, {loc.lon.toFixed(2)}°
                                </div>
                              </div>
                            </div>
                            {isSelected && <Check className="w-4 h-4 text-cyan-500 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <div
                    className={`text-[11px] font-semibold uppercase tracking-wider mb-2.5 ${
                      isLight ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  >
                    Featured Meteorological Hubs & Capital Observatories
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {presets.map((loc) => {
                      const isSelected =
                        Math.abs(loc.lat - currentLocation.lat) < 0.05 &&
                        Math.abs(loc.lon - currentLocation.lon) < 0.05;
                      return (
                        <button
                          key={`${loc.name}-${loc.country}`}
                          onClick={() => {
                            onSelectLocation(loc);
                            onClose();
                          }}
                          className={`flex items-center justify-between p-2.5 rounded-xl text-left transition-all ${
                            isSelected
                              ? isLight
                                ? 'bg-cyan-50 border border-cyan-300 text-cyan-950 font-medium'
                                : 'bg-cyan-500/15 border border-cyan-500/40 text-white'
                              : isLight
                              ? 'hover:bg-slate-50 text-slate-700 border border-slate-200'
                              : 'hover:bg-slate-800 text-slate-300 border border-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <span className="text-lg">{loc.flag || '🌐'}</span>
                            <div className="truncate">
                              <div
                                className={`text-xs font-semibold truncate ${
                                  isLight ? 'text-slate-900' : 'text-white'
                                }`}
                              >
                                {loc.name}
                              </div>
                              <div
                                className={`text-[11px] truncate ${
                                  isLight ? 'text-slate-500' : 'text-slate-400'
                                }`}
                              >
                                {loc.country}
                              </div>
                            </div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-cyan-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Country & State Hierarchy */}
        {activeTab === 'hierarchy' && (
          <div className="flex flex-col flex-1 overflow-hidden p-4 space-y-3">
            {/* Region selector chips */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {regions.map((reg) => (
                <button
                  key={reg}
                  onClick={() => setSelectedRegion(reg)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedRegion === reg
                      ? isLight
                        ? 'bg-cyan-600 text-white'
                        : 'bg-cyan-500 text-slate-950 font-semibold'
                      : isLight
                      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>

            {/* Split view: Countries / States on left, Cities on right */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 overflow-hidden">
              {/* Left Column: Country & State Selection */}
              <div
                className={`rounded-xl border p-2.5 overflow-y-auto space-y-2.5 ${
                  isLight ? 'border-slate-200 bg-slate-50/50' : 'border-slate-800 bg-slate-950/40'
                }`}
              >
                <div
                  className={`text-[11px] font-semibold uppercase tracking-wider px-1 ${
                    isLight ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  States / Provinces / Territories
                </div>

                <div className="space-y-1">
                  {selectedCountry.states.map((st, idx) => {
                    const isActive = selectedStateIndex === idx;
                    return (
                      <button
                        key={st.stateName}
                        onClick={() => setSelectedStateIndex(idx)}
                        className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-medium text-left transition-colors ${
                          isActive
                            ? isLight
                              ? 'bg-cyan-100/70 text-cyan-900 font-semibold'
                              : 'bg-cyan-500/20 text-cyan-300 font-semibold'
                            : isLight
                            ? 'hover:bg-slate-100 text-slate-700'
                            : 'hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Map className="w-3.5 h-3.5 opacity-70" />
                          <span>{st.stateName}</span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Cities in selected State */}
              <div
                className={`rounded-xl border p-2.5 overflow-y-auto space-y-2 ${
                  isLight ? 'border-slate-200 bg-slate-50/50' : 'border-slate-800 bg-slate-950/40'
                }`}
              >
                <div
                  className={`text-[11px] font-semibold uppercase tracking-wider px-1 flex items-center justify-between ${
                    isLight ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  <span>Cities in {selectedCountry.states[selectedStateIndex]?.stateName}</span>
                  <span>{selectedCountry.flag}</span>
                </div>

                <div className="space-y-1.5">
                  {selectedCountry.states[selectedStateIndex]?.cities.map((city) => {
                    const isSelected =
                      Math.abs(city.lat - currentLocation.lat) < 0.05 &&
                      Math.abs(city.lon - currentLocation.lon) < 0.05;
                    return (
                      <button
                        key={`${city.name}-${city.lat}`}
                        onClick={() => {
                          onSelectLocation(city);
                          onClose();
                        }}
                        className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left transition-all ${
                          isSelected
                            ? isLight
                              ? 'bg-cyan-50 border border-cyan-300 text-cyan-950 font-medium'
                              : 'bg-cyan-500/15 border border-cyan-500/40 text-white'
                            : isLight
                            ? 'hover:bg-white bg-slate-100/60 text-slate-800 border border-slate-200/60'
                            : 'hover:bg-slate-800 bg-slate-900 text-slate-200 border border-slate-800'
                        }`}
                      >
                        <div>
                          <div
                            className={`text-xs font-semibold ${
                              isLight ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {city.name}
                          </div>
                          <div
                            className={`text-[10px] ${
                              isLight ? 'text-slate-500' : 'text-slate-400'
                            }`}
                          >
                            {city.admin1} • {city.lat.toFixed(2)}°N, {city.lon.toFixed(2)}°E
                          </div>
                        </div>
                        {isSelected ? (
                          <Check className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 opacity-60" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Coordinates Input */}
        {activeTab === 'coordinates' && (
          <form onSubmit={handleCustomCoordinates} className="p-5 space-y-4 flex-1 overflow-y-auto">
            <div
              className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                isLight ? 'bg-cyan-50/60 border-cyan-200 text-cyan-950' : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-200'
              }`}
            >
              <div className="font-semibold mb-1 flex items-center gap-1.5">
                <Compass className="w-4 h-4" />
                Precise NWP Micro-Climate Grid Coordinate Ingestion
              </div>
              Input direct decimal latitude and longitude to query high-resolution ECMWF / GFS meteorological data for remote farms, research stations, or offshore marine sectors.
            </div>

            {coordError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs">
                {coordError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={`block text-xs font-medium mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Latitude (-90.0 to +90.0)
                </label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 18.5204"
                  value={customLat}
                  onChange={(e) => setCustomLat(e.target.value)}
                  required
                  className={`w-full rounded-xl px-3 py-2 text-sm border focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:border-cyan-600'
                      : 'bg-slate-950 border-slate-700 text-white focus:border-cyan-500'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-xs font-medium mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Longitude (-180.0 to +180.0)
                </label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 73.8567"
                  value={customLon}
                  onChange={(e) => setCustomLon(e.target.value)}
                  required
                  className={`w-full rounded-xl px-3 py-2 text-sm border focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:border-cyan-600'
                      : 'bg-slate-950 border-slate-700 text-white focus:border-cyan-500'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-xs font-medium mb-1.5 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Custom Station / Location Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Pune Agricultural Research Hub or My Farm Field #3"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className={`w-full rounded-xl px-3 py-2 text-sm border focus:outline-none focus:ring-2 focus:ring-cyan-500/30 ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:border-cyan-600'
                    : 'bg-slate-950 border-slate-700 text-white focus:border-cyan-500'
                }`}
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              Set Custom Coordinates & Load Weather
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
