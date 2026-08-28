import React, { useState, useEffect, useRef } from 'react';
import {
  Star,
  Pin,
  Clock,
  Globe,
  Plus,
  Trash2,
  Check,
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
  Compass,
  Sparkles,
  Edit2,
  Settings,
} from 'lucide-react';
import { GlobalLocation, PinnedHub, ThemeMode } from '../types/weather';
import {
  getSavedPinnedHubs,
  savePinnedHubs,
  addCustomPinnedHub,
  removePinnedHub,
  isLocationPinned,
  getSavedRecentLocations,
  clearRecentLocations,
} from '../utils/pinnedHubsStore';
import { EditPinnedHubModal } from './EditPinnedHubModal';

interface PinnedHubsDropdownProps {
  currentLocation: GlobalLocation;
  onSelectLocation: (loc: GlobalLocation) => void;
  onOpenLocationModal?: () => void;
  theme: ThemeMode;
  variant?: 'header' | 'sidebar';
}

export const PinnedHubsDropdown: React.FC<PinnedHubsDropdownProps> = ({
  currentLocation,
  onSelectLocation,
  onOpenLocationModal,
  theme,
  variant = 'header',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'pinned' | 'recent' | 'major' | 'custom'>('pinned');
  const [pinnedHubs, setPinnedHubs] = useState<PinnedHub[]>(getSavedPinnedHubs);
  const [recentLocations, setRecentLocations] = useState<GlobalLocation[]>(getSavedRecentLocations);
  const [searchFilter, setSearchFilter] = useState('');

  // Custom Form state
  const [customName, setCustomName] = useState('');
  const [customCountry, setCustomCountry] = useState('');
  const [customLat, setCustomLat] = useState('');
  const [customLon, setCustomLon] = useState('');
  const [customFlag, setCustomFlag] = useState('📍');
  const [customNotes, setCustomNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const isLight = theme === 'light';

  // Reload pinned & recents whenever dropdown opens
  useEffect(() => {
    if (isOpen) {
      setPinnedHubs(getSavedPinnedHubs());
      setRecentLocations(getSavedRecentLocations());
      setFormError(null);
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const isCurrentPinned = isLocationPinned(currentLocation, pinnedHubs);

  // Pin / Unpin current location
  const handleTogglePinCurrent = () => {
    if (isCurrentPinned) {
      const match = pinnedHubs.find(
        (h) =>
          (Math.abs(h.lat - currentLocation.lat) < 0.05 && Math.abs(h.lon - currentLocation.lon) < 0.05) ||
          (h.name.toLowerCase() === currentLocation.name.toLowerCase() &&
            h.country.toLowerCase() === currentLocation.country.toLowerCase())
      );
      if (match) {
        const updated = removePinnedHub(match.id);
        setPinnedHubs(updated);
      }
    } else {
      const newHub = addCustomPinnedHub({
        name: currentLocation.name,
        country: currentLocation.country,
        admin1: currentLocation.admin1,
        lat: currentLocation.lat,
        lon: currentLocation.lon,
        flag: currentLocation.flag || '📍',
        notes: 'User Pinned Hub',
      });
      setPinnedHubs(getSavedPinnedHubs());
    }
  };

  const handleDeleteHub = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = removePinnedHub(id);
    setPinnedHubs(updated);
  };

  const handleClearRecents = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearRecentLocations();
    setRecentLocations([]);
  };

  const handleSaveCustomHub = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!customName.trim()) {
      setFormError('Please enter a location or station name.');
      return;
    }

    const latNum = parseFloat(customLat);
    const lonNum = parseFloat(customLon);

    if (isNaN(latNum) || latNum < -90 || latNum > 90) {
      setFormError('Latitude must be a valid number between -90 and 90.');
      return;
    }

    if (isNaN(lonNum) || lonNum < -180 || lonNum > 180) {
      setFormError('Longitude must be a valid number between -180 and 180.');
      return;
    }

    const newHub = addCustomPinnedHub({
      name: customName.trim(),
      country: customCountry.trim() || 'Custom Observatory',
      lat: latNum,
      lon: lonNum,
      flag: customFlag.trim() || '📍',
      notes: customNotes.trim() || 'Personal Synoptic Pin',
    });

    setPinnedHubs(getSavedPinnedHubs());
    setCustomName('');
    setCustomCountry('');
    setCustomLat('');
    setCustomLon('');
    setCustomNotes('');
    setActiveTab('pinned');

    // Automatically navigate to new hub
    onSelectLocation({
      name: newHub.name,
      country: newHub.country,
      lat: newHub.lat,
      lon: newHub.lon,
      flag: newHub.flag,
    });
  };

  // Pre-fill custom form with current location coordinates
  const handlePrefillWithCurrent = () => {
    setCustomName(currentLocation.name);
    setCustomCountry(currentLocation.country);
    setCustomLat(currentLocation.lat.toString());
    setCustomLon(currentLocation.lon.toString());
    setCustomFlag(currentLocation.flag || '📍');
  };

  // Filtered lists
  const filteredPinned = pinnedHubs.filter(
    (h) =>
      h.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      h.country.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const customOnlyHubs = filteredPinned.filter((h) => h.isCustom);
  const majorOnlyHubs = filteredPinned.filter((h) => !h.isCustom);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button Matching Advisory Domain Styling */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        title="Pinned World Hubs & Recent Observatories"
        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
          variant === 'sidebar' ? 'w-full justify-between' : ''
        } ${
          isOpen
            ? isLight
              ? 'bg-amber-100/90 text-amber-900 border-amber-300 shadow-xs ring-2 ring-amber-400/20'
              : 'bg-amber-500/25 text-amber-200 border-amber-500/50 shadow-md ring-1 ring-amber-400/30'
            : isLight
            ? 'bg-slate-100 hover:bg-slate-200/80 text-slate-800 border-slate-200'
            : 'bg-white/10 hover:bg-white/15 text-white border-white/10'
        }`}
      >
        <div className="flex items-center gap-1.5 truncate">
          <Star className={`w-3.5 h-3.5 ${isCurrentPinned ? 'fill-amber-400 text-amber-400' : 'text-amber-500'}`} />
          <span className="truncate">
            <span className="hidden sm:inline">World Hubs: </span>
            {currentLocation.name}
          </span>
        </div>
        <ChevronDown className={`w-3 h-3 opacity-60 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Container */}
      {isOpen && (
        <div
          className={`absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-[310px] sm:w-[360px] p-2.5 rounded-2xl border shadow-2xl z-50 animate-in fade-in-50 zoom-in-95 ${
            isLight
              ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/50'
              : 'bg-[#212121] border-[#383838] text-white shadow-black/60'
          }`}
        >
          {/* Header Quick Bar */}
          <div className="flex items-center justify-between px-1.5 pb-2 border-b border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="text-xs font-bold tracking-tight">World Hubs & Observatories</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsEditModalOpen(true)}
                title="Edit, Rename & Manage Pinned Hubs"
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                    : 'bg-white/10 hover:bg-white/15 text-slate-300 border-white/10'
                }`}
              >
                <Edit2 className="w-3 h-3 text-cyan-500" />
                <span>Edit</span>
              </button>

              <button
                onClick={handleTogglePinCurrent}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                  isCurrentPinned
                    ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40'
                    : isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                    : 'bg-white/10 hover:bg-white/15 text-slate-300 border-white/10'
                }`}
              >
                <Pin className="w-3 h-3" />
                <span>{isCurrentPinned ? 'Pinned ⭐' : '+ Pin'}</span>
              </button>
            </div>
          </div>

          {/* Navigation Category Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 my-2 rounded-xl bg-slate-100 dark:bg-[#1a1a1a] text-[11px] font-medium">
            <button
              onClick={() => setActiveTab('pinned')}
              className={`py-1 rounded-lg transition-all text-center flex items-center justify-center gap-1 ${
                activeTab === 'pinned'
                  ? isLight
                    ? 'bg-white font-bold text-amber-800 shadow-xs'
                    : 'bg-[#2a2a2a] font-bold text-amber-300 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Star className="w-3 h-3 text-amber-500" />
              <span>Own ({customOnlyHubs.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('recent')}
              className={`py-1 rounded-lg transition-all text-center flex items-center justify-center gap-1 ${
                activeTab === 'recent'
                  ? isLight
                    ? 'bg-white font-bold text-cyan-800 shadow-xs'
                    : 'bg-[#2a2a2a] font-bold text-cyan-300 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Clock className="w-3 h-3 text-cyan-500" />
              <span>Recent</span>
            </button>

            <button
              onClick={() => setActiveTab('major')}
              className={`py-1 rounded-lg transition-all text-center flex items-center justify-center gap-1 ${
                activeTab === 'major'
                  ? isLight
                    ? 'bg-white font-bold text-blue-800 shadow-xs'
                    : 'bg-[#2a2a2a] font-bold text-blue-300 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Globe className="w-3 h-3 text-blue-500" />
              <span>Major</span>
            </button>

            <button
              onClick={() => setActiveTab('custom')}
              className={`py-1 rounded-lg transition-all text-center flex items-center justify-center gap-1 ${
                activeTab === 'custom'
                  ? isLight
                    ? 'bg-white font-bold text-emerald-800 shadow-xs'
                    : 'bg-[#2a2a2a] font-bold text-emerald-300 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Plus className="w-3 h-3 text-emerald-500" />
              <span>+ Add</span>
            </button>
          </div>

          {/* Search Filter for Hubs */}
          {activeTab !== 'custom' && (
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Filter hubs by city or country..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border focus:outline-none ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500'
                    : 'bg-[#171717] border-[#333333] text-white focus:border-cyan-400'
                }`}
              />
            </div>
          )}

          {/* TAB 1: Pinned / Own Custom Hubs */}
          {activeTab === 'pinned' && (
            <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
              {customOnlyHubs.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400 space-y-2">
                  <Star className="w-6 h-6 mx-auto text-slate-500 opacity-60" />
                  <p>No custom pinned hubs yet.</p>
                  <button
                    onClick={() => setActiveTab('custom')}
                    className="text-cyan-500 hover:underline font-semibold text-xs"
                  >
                    + Create your first custom hub
                  </button>
                </div>
              ) : (
                customOnlyHubs.map((hub) => {
                  const isCurrent =
                    Math.abs(hub.lat - currentLocation.lat) < 0.05 &&
                    Math.abs(hub.lon - currentLocation.lon) < 0.05;
                  return (
                    <div
                      key={hub.id}
                      onClick={() => {
                        onSelectLocation({
                          name: hub.name,
                          country: hub.country,
                          admin1: hub.admin1,
                          lat: hub.lat,
                          lon: hub.lon,
                          flag: hub.flag,
                        });
                        setIsOpen(false);
                      }}
                      className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-colors group ${
                        isCurrent
                          ? isLight
                            ? 'bg-amber-50 text-amber-950 font-bold border border-amber-200'
                            : 'bg-amber-500/20 text-amber-200 font-bold border border-amber-500/30'
                          : isLight
                          ? 'hover:bg-slate-100 text-slate-800'
                          : 'hover:bg-[#2a2a2a] text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-sm shrink-0">{hub.flag || '📍'}</span>
                        <div className="truncate">
                          <div className="font-semibold truncate flex items-center gap-1">
                            <span>{hub.name}</span>
                            {hub.isCustom && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                                Custom
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {hub.country} • {hub.lat.toFixed(2)}°, {hub.lon.toFixed(2)}°
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isCurrent && <Check className="w-3.5 h-3.5 text-amber-500" />}
                        <button
                          onClick={(e) => handleDeleteHub(hub.id, e)}
                          title="Unpin / Remove hub"
                          className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 2: Recent Locations */}
          {activeTab === 'recent' && (
            <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
              <div className="flex items-center justify-between px-1 mb-1 text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                <span>Recent History</span>
                {recentLocations.length > 0 && (
                  <button
                    onClick={handleClearRecents}
                    className="text-rose-500 hover:underline lowercase"
                  >
                    clear all
                  </button>
                )}
              </div>

              {recentLocations.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400 space-y-1">
                  <Clock className="w-6 h-6 mx-auto text-slate-500 opacity-60" />
                  <p>No recent locations tracked yet.</p>
                </div>
              ) : (
                recentLocations.map((loc, idx) => {
                  const isCurrent =
                    Math.abs(loc.lat - currentLocation.lat) < 0.05 &&
                    Math.abs(loc.lon - currentLocation.lon) < 0.05;
                  return (
                    <div
                      key={`${loc.name}-${loc.lat}-${idx}`}
                      onClick={() => {
                        onSelectLocation(loc);
                        setIsOpen(false);
                      }}
                      className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-colors ${
                        isCurrent
                          ? isLight
                            ? 'bg-cyan-50 text-cyan-950 font-bold border border-cyan-200'
                            : 'bg-cyan-500/20 text-cyan-200 font-bold border border-cyan-500/30'
                          : isLight
                          ? 'hover:bg-slate-100 text-slate-800'
                          : 'hover:bg-[#2a2a2a] text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-sm shrink-0">{loc.flag || '📍'}</span>
                        <div className="truncate">
                          <div className="font-semibold truncate">{loc.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {loc.country} {loc.admin1 ? `• ${loc.admin1}` : ''}
                          </div>
                        </div>
                      </div>
                      {isCurrent && <Check className="w-3.5 h-3.5 text-cyan-500" />}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 3: Global Major Hubs */}
          {activeTab === 'major' && (
            <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
              <div className="px-1 mb-1 text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Reference Synoptic Observatories
              </div>
              {majorOnlyHubs.map((hub) => {
                const isCurrent =
                  Math.abs(hub.lat - currentLocation.lat) < 0.05 &&
                  Math.abs(hub.lon - currentLocation.lon) < 0.05;
                return (
                  <div
                    key={hub.id}
                    onClick={() => {
                      onSelectLocation({
                        name: hub.name,
                        country: hub.country,
                        admin1: hub.admin1,
                        lat: hub.lat,
                        lon: hub.lon,
                        flag: hub.flag,
                      });
                      setIsOpen(false);
                    }}
                    className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-colors ${
                      isCurrent
                        ? isLight
                          ? 'bg-blue-50 text-blue-950 font-bold border border-blue-200'
                          : 'bg-blue-500/20 text-blue-200 font-bold border border-blue-500/30'
                        : isLight
                        ? 'hover:bg-slate-100 text-slate-800'
                        : 'hover:bg-[#2a2a2a] text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-sm shrink-0">{hub.flag || '🌐'}</span>
                      <div className="truncate">
                        <div className="font-semibold truncate">{hub.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {hub.country} • {hub.notes || 'Global Hub'}
                        </div>
                      </div>
                    </div>
                    {isCurrent && <Check className="w-3.5 h-3.5 text-blue-500" />}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: Custom Hub Builder Form */}
          {activeTab === 'custom' && (
            <form onSubmit={handleSaveCustomHub} className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between pb-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  New Custom Weather Station
                </span>
                <button
                  type="button"
                  onClick={handlePrefillWithCurrent}
                  className="text-[10px] text-cyan-500 hover:underline font-semibold"
                >
                  Use Current Location
                </button>
              </div>

              {formError && (
                <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-[11px]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="text-[10px] text-slate-400 block mb-0.5">Station Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Mount Baker Base"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-xs rounded-xl border focus:outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500'
                        : 'bg-[#171717] border-[#333333] text-white focus:border-cyan-400'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">Flag / Emoji</label>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="📍"
                    value={customFlag}
                    onChange={(e) => setCustomFlag(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-center text-xs rounded-xl border focus:outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500'
                        : 'bg-[#171717] border-[#333333] text-white focus:border-cyan-400'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Country / Region</label>
                <input
                  type="text"
                  placeholder="e.g., United States, Cascades"
                  value={customCountry}
                  onChange={(e) => setCustomCountry(e.target.value)}
                  className={`w-full px-2.5 py-1.5 text-xs rounded-xl border focus:outline-none ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500'
                      : 'bg-[#171717] border-[#333333] text-white focus:border-cyan-400'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">Latitude (-90 to 90) *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="48.776"
                    value={customLat}
                    onChange={(e) => setCustomLat(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-xs font-mono rounded-xl border focus:outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500'
                        : 'bg-[#171717] border-[#333333] text-white focus:border-cyan-400'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">Longitude (-180 to 180) *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="-121.814"
                    value={customLon}
                    onChange={(e) => setCustomLon(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-xs font-mono rounded-xl border focus:outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500'
                        : 'bg-[#171717] border-[#333333] text-white focus:border-cyan-400'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Station Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., Mountain weather array & snow depth"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  className={`w-full px-2.5 py-1.5 text-xs rounded-xl border focus:outline-none ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500'
                      : 'bg-[#171717] border-[#333333] text-white focus:border-cyan-400'
                  }`}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('pinned')}
                  className="px-3 py-1.5 rounded-xl text-slate-400 hover:text-slate-200 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md"
                >
                  Save & Pin Hub ⭐
                </button>
              </div>
            </form>
          )}

          {/* Footer Action to open Full World Location Modal */}
          <div className="pt-2 mt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-[11px]">
            <button
              onClick={() => {
                setIsOpen(false);
                setIsEditModalOpen(true);
              }}
              className="text-amber-600 dark:text-amber-400 hover:underline font-semibold flex items-center gap-1"
            >
              <Edit2 className="w-3 h-3" />
              <span>Manage & Edit Hubs</span>
            </button>

            {onOpenLocationModal && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  onOpenLocationModal();
                }}
                className="text-cyan-600 dark:text-cyan-400 hover:underline font-semibold flex items-center gap-1"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>World Search</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Edit Pinned Hubs Modal */}
      <EditPinnedHubModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setPinnedHubs(getSavedPinnedHubs());
        }}
        currentLocation={currentLocation}
        onSelectLocation={(loc) => {
          onSelectLocation(loc);
          setPinnedHubs(getSavedPinnedHubs());
        }}
        theme={theme}
      />
    </div>
  );
};
