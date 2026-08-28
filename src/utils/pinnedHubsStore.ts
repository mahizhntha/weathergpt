import { GlobalLocation, PinnedHub } from '../types/weather';

const PINNED_HUBS_KEY = 'weathergpt_pinned_hubs_v2';
const RECENT_LOCATIONS_KEY = 'weathergpt_recent_locations_v2';

export const DEFAULT_PINNED_HUBS: PinnedHub[] = [
  {
    id: 'hub_tokyo',
    name: 'Tokyo',
    admin1: 'Tokyo Prefecture',
    country: 'Japan',
    lat: 35.6762,
    lon: 139.6503,
    flag: '🇯🇵',
    isCustom: false,
    notes: 'East Asia Synoptic Center',
  },
  {
    id: 'hub_nyc',
    name: 'New York',
    admin1: 'New York',
    country: 'United States',
    lat: 40.7128,
    lon: -74.006,
    flag: '🇺🇸',
    isCustom: false,
    notes: 'North Atlantic Coastal Hub',
  },
  {
    id: 'hub_london',
    name: 'London',
    admin1: 'England',
    country: 'United Kingdom',
    lat: 51.5074,
    lon: -0.1278,
    flag: '🇬🇧',
    isCustom: false,
    notes: 'Western Europe Marine Array',
  },
  {
    id: 'hub_paris',
    name: 'Paris',
    admin1: 'Île-de-France',
    country: 'France',
    lat: 48.8566,
    lon: 2.3522,
    flag: '🇫🇷',
    isCustom: false,
    notes: 'Continental Meteorology Hub',
  },
  {
    id: 'hub_mumbai',
    name: 'Mumbai',
    admin1: 'Maharashtra',
    country: 'India',
    lat: 19.076,
    lon: 72.8777,
    flag: '🇮🇳',
    isCustom: false,
    notes: 'Arabian Sea Monsoon Radar',
  },
  {
    id: 'hub_sydney',
    name: 'Sydney',
    admin1: 'New South Wales',
    country: 'Australia',
    lat: -33.8688,
    lon: 151.2093,
    flag: '🇦🇺',
    isCustom: false,
    notes: 'Southern Ocean Climate Anchor',
  },
  {
    id: 'hub_dubai',
    name: 'Dubai',
    admin1: 'Dubai',
    country: 'United Arab Emirates',
    lat: 25.2048,
    lon: 55.2708,
    flag: '🇦🇪',
    isCustom: false,
    notes: 'Gulf Arid Atmospheric Observatory',
  },
  {
    id: 'hub_singapore',
    name: 'Singapore',
    country: 'Singapore',
    lat: 1.3521,
    lon: 103.8198,
    flag: '🇸🇬',
    isCustom: false,
    notes: 'Equatorial Convective Center',
  },
];

export function getSavedPinnedHubs(): PinnedHub[] {
  try {
    const raw = localStorage.getItem(PINNED_HUBS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to load pinned hubs:', e);
  }
  return DEFAULT_PINNED_HUBS;
}

export function savePinnedHubs(hubs: PinnedHub[]): void {
  try {
    localStorage.setItem(PINNED_HUBS_KEY, JSON.stringify(hubs));
  } catch (e) {
    console.warn('Failed to save pinned hubs:', e);
  }
}

export function addCustomPinnedHub(hub: Omit<PinnedHub, 'id' | 'addedAt'>): PinnedHub {
  const current = getSavedPinnedHubs();
  const newHub: PinnedHub = {
    ...hub,
    id: 'hub_custom_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    isCustom: true,
    addedAt: new Date().toISOString(),
  };
  const updated = [newHub, ...current];
  savePinnedHubs(updated);
  return newHub;
}

export function updatePinnedHub(id: string, updates: Partial<PinnedHub>): PinnedHub[] {
  const current = getSavedPinnedHubs();
  const updated = current.map((h) => {
    if (h.id === id) {
      return {
        ...h,
        ...updates,
      };
    }
    return h;
  });
  savePinnedHubs(updated);
  return updated;
}

export function resetPinnedHubsToDefault(): PinnedHub[] {
  savePinnedHubs(DEFAULT_PINNED_HUBS);
  return DEFAULT_PINNED_HUBS;
}

export function removePinnedHub(id: string): PinnedHub[] {
  const current = getSavedPinnedHubs();
  const updated = current.filter((h) => h.id !== id);
  savePinnedHubs(updated);
  return updated;
}

export function isLocationPinned(loc: GlobalLocation, hubs: PinnedHub[]): boolean {
  return hubs.some(
    (h) =>
      (Math.abs(h.lat - loc.lat) < 0.05 && Math.abs(h.lon - loc.lon) < 0.05) ||
      (h.name.toLowerCase() === loc.name.toLowerCase() && h.country.toLowerCase() === loc.country.toLowerCase())
  );
}

// Recent Locations Storage
export function getSavedRecentLocations(): GlobalLocation[] {
  try {
    const raw = localStorage.getItem(RECENT_LOCATIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn('Failed to load recent locations:', e);
  }
  return [];
}

export function saveRecentLocation(loc: GlobalLocation): GlobalLocation[] {
  try {
    const recents = getSavedRecentLocations();
    const filtered = recents.filter(
      (r) =>
        !(
          (Math.abs(r.lat - loc.lat) < 0.05 && Math.abs(r.lon - loc.lon) < 0.05) ||
          (r.name.toLowerCase() === loc.name.toLowerCase() && r.country.toLowerCase() === loc.country.toLowerCase())
        )
    );
    const updated = [loc, ...filtered].slice(0, 10);
    localStorage.setItem(RECENT_LOCATIONS_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.warn('Failed to save recent location:', e);
    return [];
  }
}

export function clearRecentLocations(): void {
  try {
    localStorage.removeItem(RECENT_LOCATIONS_KEY);
  } catch (e) {
    console.warn('Failed to clear recent locations:', e);
  }
}
