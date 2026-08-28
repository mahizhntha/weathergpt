import React, { useState, useEffect } from 'react';
import {
  Star,
  Pin,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Search,
  RotateCcw,
  MapPin,
  Globe,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { GlobalLocation, PinnedHub, ThemeMode } from '../types/weather';
import {
  getSavedPinnedHubs,
  addCustomPinnedHub,
  updatePinnedHub,
  removePinnedHub,
  resetPinnedHubsToDefault,
  isLocationPinned,
} from '../utils/pinnedHubsStore';

interface EditPinnedHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation: GlobalLocation;
  onSelectLocation: (loc: GlobalLocation) => void;
  theme: ThemeMode;
}

export const EditPinnedHubModal: React.FC<EditPinnedHubModalProps> = ({
  isOpen,
  onClose,
  currentLocation,
  onSelectLocation,
  theme,
}) => {
  const [hubs, setHubs] = useState<PinnedHub[]>(getSavedPinnedHubs);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingHubId, setEditingHubId] = useState<string | null>(null);

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editCountry, setEditCountry] = useState('');
  const [editFlag, setEditFlag] = useState('📍');
  const [editLat, setEditLat] = useState('');
  const [editLon, setEditLon] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Add form state
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [newFlag, setNewFlag] = useState('📍');
  const [newLat, setNewLat] = useState('');
  const [newLon, setNewLon] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const isLight = theme === 'light';

  useEffect(() => {
    if (isOpen) {
      setHubs(getSavedPinnedHubs());
      setEditingHubId(null);
      setIsAddingNew(false);
      setFormError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isCurrentPinned = isLocationPinned(currentLocation, hubs);

  const handleStartEdit = (hub: PinnedHub) => {
    setEditingHubId(hub.id);
    setEditName(hub.name);
    setEditCountry(hub.country);
    setEditFlag(hub.flag || '📍');
    setEditLat(hub.lat.toString());
    setEditLon(hub.lon.toString());
    setEditNotes(hub.notes || '');
    setFormError(null);
    setIsAddingNew(false);
  };

  const handleCancelEdit = () => {
    setEditingHubId(null);
    setFormError(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHubId) return;

    if (!editName.trim()) {
      setFormError('Hub name cannot be empty.');
      return;
    }

    const latNum = parseFloat(editLat);
    const lonNum = parseFloat(editLon);

    if (isNaN(latNum) || latNum < -90 || latNum > 90) {
      setFormError('Latitude must be between -90 and 90.');
      return;
    }

    if (isNaN(lonNum) || lonNum < -180 || lonNum > 180) {
      setFormError('Longitude must be between -180 and 180.');
      return;
    }

    const updated = updatePinnedHub(editingHubId, {
      name: editName.trim(),
      country: editCountry.trim() || 'Custom Observatory',
      flag: editFlag.trim() || '📍',
      lat: latNum,
      lon: lonNum,
      notes: editNotes.trim(),
    });

    setHubs(updated);
    setEditingHubId(null);
    setFormError(null);
  };

  const handleDeleteHub = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = removePinnedHub(id);
    setHubs(updated);
    if (editingHubId === id) {
      setEditingHubId(null);
    }
  };

  const handlePinCurrent = () => {
    if (isCurrentPinned) {
      const match = hubs.find(
        (h) =>
          (Math.abs(h.lat - currentLocation.lat) < 0.05 && Math.abs(h.lon - currentLocation.lon) < 0.05) ||
          (h.name.toLowerCase() === currentLocation.name.toLowerCase() &&
            h.country.toLowerCase() === currentLocation.country.toLowerCase())
      );
      if (match) {
        const updated = removePinnedHub(match.id);
        setHubs(updated);
      }
    } else {
      addCustomPinnedHub({
        name: currentLocation.name,
        country: currentLocation.country,
        admin1: currentLocation.admin1,
        lat: currentLocation.lat,
        lon: currentLocation.lon,
        flag: currentLocation.flag || '📍',
        notes: 'User Pinned Hub',
      });
      setHubs(getSavedPinnedHubs());
    }
  };

  const handleAddNewHub = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!newName.trim()) {
      setFormError('Please enter a location or hub name.');
      return;
    }

    const latNum = parseFloat(newLat);
    const lonNum = parseFloat(newLon);

    if (isNaN(latNum) || latNum < -90 || latNum > 90) {
      setFormError('Latitude must be between -90 and 90.');
      return;
    }

    if (isNaN(lonNum) || lonNum < -180 || lonNum > 180) {
      setFormError('Longitude must be between -180 and 180.');
      return;
    }

    const newHub = addCustomPinnedHub({
      name: newName.trim(),
      country: newCountry.trim() || 'Custom Observatory',
      flag: newFlag.trim() || '📍',
      lat: latNum,
      lon: lonNum,
      notes: newNotes.trim() || 'User Synoptic Pin',
    });

    setHubs(getSavedPinnedHubs());
    setIsAddingNew(false);
    setNewName('');
    setNewCountry('');
    setNewLat('');
    setNewLon('');
    setNewNotes('');
  };

  const handlePrefillWithCurrent = () => {
    setNewName(currentLocation.name);
    setNewCountry(currentLocation.country);
    setNewLat(currentLocation.lat.toString());
    setNewLon(currentLocation.lon.toString());
    setNewFlag(currentLocation.flag || '📍');
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset all pinned hubs to the standard world hubs?')) {
      const reset = resetPinnedHubsToDefault();
      setHubs(reset);
      setEditingHubId(null);
      setIsAddingNew(false);
    }
  };

  const filteredHubs = hubs.filter(
    (h) =>
      h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (h.notes && h.notes.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className={`w-full max-w-xl rounded-2xl shadow-2xl border flex flex-col max-h-[85vh] overflow-hidden ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-400/30'
            : 'bg-[#1e1e1e] border-[#333333] text-white shadow-black/80'
        }`}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30">
              <Star className="w-4 h-4 fill-amber-500" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight">Manage Pinned World Hubs</h2>
              <p className="text-[11px] text-slate-400">
                Edit names, customize notes, adjust coordinates, or add new observatories
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePinCurrent}
              title="Pin / Unpin Current Selected Location"
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                isCurrentPinned
                  ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40'
                  : isLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  : 'bg-white/10 hover:bg-white/15 text-slate-300 border-white/10'
              }`}
            >
              <Pin className="w-3.5 h-3.5" />
              <span>{isCurrentPinned ? 'Pinned ⭐' : '+ Pin Current'}</span>
            </button>

            <button
              onClick={onClose}
              className={`p-1.5 rounded-xl transition-colors ${
                isLight ? 'hover:bg-slate-100 text-slate-600' : 'hover:bg-white/10 text-slate-400'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Toolbar: Search, Add Button & Reset */}
        <div className="px-5 py-2.5 border-b border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search pinned hubs by city, country or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border focus:outline-none transition-all ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-900 focus:border-amber-500'
                  : 'bg-[#141414] border-[#2b2b2b] text-white focus:border-amber-400'
              }`}
            />
          </div>

          <button
            onClick={() => {
              setIsAddingNew(!isAddingNew);
              setEditingHubId(null);
              setFormError(null);
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              isAddingNew
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAddingNew ? 'Close Form' : '+ New Hub'}</span>
          </button>

          <button
            onClick={handleResetDefaults}
            title="Reset to 8 standard global hubs"
            className={`p-1.5 rounded-xl border transition-colors shrink-0 ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
                : 'bg-white/5 hover:bg-white/10 text-slate-400 border-white/10'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Modal Body Container */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3 scrollbar-thin">
          {formError && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs flex items-center justify-between">
              <span>{formError}</span>
              <button onClick={() => setFormError(null)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* ADD NEW HUB FORM */}
          {isAddingNew && (
            <form
              onSubmit={handleAddNewHub}
              className={`p-3.5 rounded-2xl border space-y-3 animate-in fade-in-50 ${
                isLight ? 'bg-emerald-50/50 border-emerald-200' : 'bg-emerald-950/20 border-emerald-800/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Create Custom Weather Station</span>
                </span>
                <button
                  type="button"
                  onClick={handlePrefillWithCurrent}
                  className="text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline font-semibold"
                >
                  Autofill Current Location
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div className="col-span-3">
                  <label className="text-[10px] text-slate-400 block mb-0.5">Hub / Station Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Mount Everest Base Camp"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-xs rounded-xl border focus:outline-none ${
                      isLight
                        ? 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500'
                        : 'bg-[#161616] border-[#303030] text-white focus:border-emerald-400'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">Flag / Emoji</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={newFlag}
                    onChange={(e) => setNewFlag(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-center text-xs rounded-xl border focus:outline-none ${
                      isLight
                        ? 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500'
                        : 'bg-[#161616] border-[#303030] text-white focus:border-emerald-400'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Country / Region</label>
                <input
                  type="text"
                  placeholder="e.g., Nepal, Himalayas"
                  value={newCountry}
                  onChange={(e) => setNewCountry(e.target.value)}
                  className={`w-full px-2.5 py-1.5 text-xs rounded-xl border focus:outline-none ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500'
                      : 'bg-[#161616] border-[#303030] text-white focus:border-emerald-400'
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
                    placeholder="28.004"
                    value={newLat}
                    onChange={(e) => setNewLat(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-xs font-mono rounded-xl border focus:outline-none ${
                      isLight
                        ? 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500'
                        : 'bg-[#161616] border-[#303030] text-white focus:border-emerald-400'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">Longitude (-180 to 180) *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="86.852"
                    value={newLon}
                    onChange={(e) => setNewLon(e.target.value)}
                    className={`w-full px-2.5 py-1.5 text-xs font-mono rounded-xl border focus:outline-none ${
                      isLight
                        ? 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500'
                        : 'bg-[#161616] border-[#303030] text-white focus:border-emerald-400'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5">Station Notes / Description</label>
                <input
                  type="text"
                  placeholder="e.g., High-altitude alpine weather station"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className={`w-full px-2.5 py-1.5 text-xs rounded-xl border focus:outline-none ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500'
                      : 'bg-[#161616] border-[#303030] text-white focus:border-emerald-400'
                  }`}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-3 py-1.5 rounded-xl text-slate-400 hover:text-slate-200 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
                >
                  Save Hub ⭐
                </button>
              </div>
            </form>
          )}

          {/* LIST OF HUBS WITH EDIT / DELETE ACTIONS */}
          <div className="space-y-2">
            {filteredHubs.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">
                <Globe className="w-8 h-8 mx-auto text-slate-500 opacity-60 mb-2" />
                <p>No pinned hubs matching "{searchQuery}"</p>
              </div>
            ) : (
              filteredHubs.map((hub) => {
                const isCurrent =
                  Math.abs(hub.lat - currentLocation.lat) < 0.05 &&
                  Math.abs(hub.lon - currentLocation.lon) < 0.05;
                const isEditing = editingHubId === hub.id;

                if (isEditing) {
                  return (
                    <form
                      key={hub.id}
                      onSubmit={handleSaveEdit}
                      className={`p-3.5 rounded-2xl border space-y-2.5 animate-in fade-in-50 ${
                        isLight ? 'bg-amber-50/70 border-amber-200' : 'bg-amber-950/20 border-amber-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                          <Edit2 className="w-3 h-3" />
                          <span>Editing: {hub.name}</span>
                        </span>
                        <span className="text-[10px] text-slate-400">ID: {hub.id}</span>
                      </div>

                      <div className="grid grid-cols-4 gap-2">
                        <div className="col-span-3">
                          <label className="text-[10px] text-slate-400 block mb-0.5">Hub Name *</label>
                          <input
                            type="text"
                            required
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className={`w-full px-2.5 py-1.5 text-xs rounded-xl border focus:outline-none ${
                              isLight
                                ? 'bg-white border-slate-200 text-slate-900 focus:border-amber-500'
                                : 'bg-[#161616] border-[#303030] text-white focus:border-amber-400'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 block mb-0.5">Emoji / Flag</label>
                          <input
                            type="text"
                            maxLength={4}
                            value={editFlag}
                            onChange={(e) => setEditFlag(e.target.value)}
                            className={`w-full px-2.5 py-1.5 text-center text-xs rounded-xl border focus:outline-none ${
                              isLight
                                ? 'bg-white border-slate-200 text-slate-900 focus:border-amber-500'
                                : 'bg-[#161616] border-[#303030] text-white focus:border-amber-400'
                            }`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">Country / Region</label>
                        <input
                          type="text"
                          value={editCountry}
                          onChange={(e) => setEditCountry(e.target.value)}
                          className={`w-full px-2.5 py-1.5 text-xs rounded-xl border focus:outline-none ${
                            isLight
                              ? 'bg-white border-slate-200 text-slate-900 focus:border-amber-500'
                              : 'bg-[#161616] border-[#303030] text-white focus:border-amber-400'
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-400 block mb-0.5">Latitude *</label>
                          <input
                            type="number"
                            step="any"
                            required
                            value={editLat}
                            onChange={(e) => setEditLat(e.target.value)}
                            className={`w-full px-2.5 py-1.5 text-xs font-mono rounded-xl border focus:outline-none ${
                              isLight
                                ? 'bg-white border-slate-200 text-slate-900 focus:border-amber-500'
                                : 'bg-[#161616] border-[#303030] text-white focus:border-amber-400'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 block mb-0.5">Longitude *</label>
                          <input
                            type="number"
                            step="any"
                            required
                            value={editLon}
                            onChange={(e) => setEditLon(e.target.value)}
                            className={`w-full px-2.5 py-1.5 text-xs font-mono rounded-xl border focus:outline-none ${
                              isLight
                                ? 'bg-white border-slate-200 text-slate-900 focus:border-amber-500'
                                : 'bg-[#161616] border-[#303030] text-white focus:border-amber-400'
                            }`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">Notes / Description</label>
                        <input
                          type="text"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          className={`w-full px-2.5 py-1.5 text-xs rounded-xl border focus:outline-none ${
                            isLight
                              ? 'bg-white border-slate-200 text-slate-900 focus:border-amber-500'
                              : 'bg-[#161616] border-[#303030] text-white focus:border-amber-400'
                          }`}
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="px-3 py-1.5 rounded-xl text-slate-400 hover:text-slate-200 text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md"
                        >
                          Update Hub
                        </button>
                      </div>
                    </form>
                  );
                }

                return (
                  <div
                    key={hub.id}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                      isCurrent
                        ? isLight
                          ? 'bg-amber-50/80 border-amber-300 shadow-xs'
                          : 'bg-amber-500/15 border-amber-500/40 shadow-sm'
                        : isLight
                        ? 'bg-slate-50/70 hover:bg-slate-100/90 border-slate-200'
                        : 'bg-[#161616] hover:bg-[#202020] border-[#292929]'
                    }`}
                  >
                    <div
                      onClick={() => {
                        onSelectLocation({
                          name: hub.name,
                          country: hub.country,
                          admin1: hub.admin1,
                          lat: hub.lat,
                          lon: hub.lon,
                          flag: hub.flag,
                        });
                        onClose();
                      }}
                      className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                    >
                      <span className="text-xl shrink-0">{hub.flag || '📍'}</span>
                      <div className="truncate min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold truncate">{hub.name}</span>
                          {isCurrent && (
                            <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30">
                              Active
                            </span>
                          )}
                          {hub.isCustom && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                              Custom
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {hub.country} • {hub.lat.toFixed(2)}°, {hub.lon.toFixed(2)}°
                        </div>
                        {hub.notes && (
                          <div className="text-[10px] text-cyan-600 dark:text-cyan-400/90 italic truncate mt-0.5">
                            "{hub.notes}"
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      <button
                        onClick={() => handleStartEdit(hub)}
                        title="Edit hub details"
                        className={`p-1.5 rounded-xl border transition-colors ${
                          isLight
                            ? 'bg-white hover:bg-slate-200 text-slate-700 border-slate-200'
                            : 'bg-white/10 hover:bg-white/15 text-slate-200 border-white/10'
                        }`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => handleDeleteHub(hub.id, e)}
                        title="Delete hub"
                        className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs shrink-0">
          <span className="text-slate-400">
            Total Pinned Hubs: <strong>{hubs.length}</strong>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
