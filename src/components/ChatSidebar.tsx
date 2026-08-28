import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  MessageSquare,
  Trash2,
  Globe,
  MapPin,
  Sparkles,
  CloudSun,
  ChevronRight,
  SlidersHorizontal,
  Compass,
  Radar,
  BarChart3,
  X,
  Sun,
  Moon,
  Languages,
  SquarePen,
  PanelLeftClose,
  PanelLeft,
  MoreHorizontal,
  Check,
  Edit2,
  Zap,
  Database,
  Sprout,
  ShieldAlert,
  Anchor,
  Plane,
  Activity,
  Home,
  ChevronDown,
  Thermometer,
} from 'lucide-react';
import { GlobalLocation, ChatSession, WeatherUnit, ThemeMode, LanguageCode, WeatherAdvisoryMode, PinnedHub } from '../types/weather';
import { TRANSLATIONS, SUPPORTED_LANGUAGES } from '../utils/translations';
import { getSavedPinnedHubs } from '../utils/pinnedHubsStore';
import { EditPinnedHubModal } from './EditPinnedHubModal';

interface ChatSidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
  onToggleDesktop?: () => void;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onRenameSession?: (id: string, newTitle: string) => void;
  currentLocation: GlobalLocation;
  onOpenLocationModal: () => void;
  activeView: 'chat' | 'dashboard' | 'radar';
  onSelectView: (view: 'chat' | 'dashboard' | 'radar') => void;
  unit: WeatherUnit;
  onToggleUnit: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  presetLocations: GlobalLocation[];
  onSelectPresetLocation: (loc: GlobalLocation) => void;
  advisoryMode?: WeatherAdvisoryMode;
  onAdvisoryModeChange?: (mode: WeatherAdvisoryMode) => void;
  onOpenStorageModal?: () => void;
  atmosphereScene?: any;
  onOpenAtmosphereModal?: () => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  isOpen,
  onCloseMobile,
  onToggleDesktop,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onRenameSession,
  currentLocation,
  onOpenLocationModal,
  activeView,
  onSelectView,
  unit,
  onToggleUnit,
  theme,
  onToggleTheme,
  language,
  onLanguageChange,
  presetLocations,
  onSelectPresetLocation,
  advisoryMode = 'general',
  onAdvisoryModeChange,
  onOpenStorageModal,
  atmosphereScene = 'auto',
  onOpenAtmosphereModal,
}) => {
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitleText, setEditTitleText] = useState('');
  const [activeMenuSessionId, setActiveMenuSessionId] = useState<string | null>(null);
  const [isAdvisoryOpen, setIsAdvisoryOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isPinnedHubsOpen, setIsPinnedHubsOpen] = useState(false);
  const [isPinnedHubModalOpen, setIsPinnedHubModalOpen] = useState(false);
  const [isSidebarLangOpen, setIsSidebarLangOpen] = useState(false);
  const [pinnedHubsList, setPinnedHubsList] = useState<PinnedHub[]>(getSavedPinnedHubs);
  const sidebarLangRef = useRef<HTMLDivElement>(null);

  // Sync pinned hubs whenever sidebar is interacted with
  useEffect(() => {
    setPinnedHubsList(getSavedPinnedHubs());
  }, [isOpen, isPinnedHubsOpen]);

  // Close sidebar language menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sidebarLangRef.current && !sidebarLangRef.current.contains(e.target as Node)) {
        setIsSidebarLangOpen(false);
      }
    };
    if (isSidebarLangOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSidebarLangOpen]);

  const isLight = theme === 'light';
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const currentLangInfo = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  const getModeInfo = (mode: WeatherAdvisoryMode) => {
    switch (mode) {
      case 'general':
        return { label: t.generalForecast || 'General Forecast', icon: '🌍', shortLabel: t.publicDomain || 'Public' };
      case 'agriculture':
        return { label: t.agricultureAdvisory || 'Agrometeorology', icon: '🌾', shortLabel: t.agroDomain || 'Agro' };
      case 'disaster':
        return { label: t.disasterAlerts || 'Disaster Alerts', icon: '🚨', shortLabel: t.alertDomain || 'Alerts' };
      case 'marine':
        return { label: t.marineFisheries || 'Marine & Fisheries', icon: '⚓', shortLabel: t.marineDomain || 'Marine' };
      case 'aviation':
        return { label: t.aviationAirfield || 'Aviation & Airfield', icon: '✈️', shortLabel: t.aviationDomain || 'Aviation' };
      case 'climate':
        return { label: t.climateNormals || 'Climate Normals', icon: '🌡️', shortLabel: t.climateDomain || 'Climate' };
      default:
        return { label: t.generalForecast || 'General Forecast', icon: '🌍', shortLabel: t.publicDomain || 'Public' };
    }
  };

  // Group chat history into ChatGPT style buckets
  const now = new Date();
  const todaySessions: ChatSession[] = [];
  const yesterdaySessions: ChatSession[] = [];
  const previous7DaysSessions: ChatSession[] = [];
  const olderSessions: ChatSession[] = [];

  sessions.forEach((s) => {
    const sessionDate = new Date(s.createdAt);
    const diffTime = Math.abs(now.getTime() - sessionDate.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0 && now.getDate() === sessionDate.getDate()) {
      todaySessions.push(s);
    } else if (diffDays <= 1) {
      yesterdaySessions.push(s);
    } else if (diffDays <= 7) {
      previous7DaysSessions.push(s);
    } else {
      olderSessions.push(s);
    }
  });

  const handleStartRename = (s: ChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(s.id);
    setEditTitleText(s.title);
    setActiveMenuSessionId(null);
  };

  const handleSaveRename = (id: string, e: React.FormEvent | React.MouseEvent) => {
    e.stopPropagation();
    if (editTitleText.trim() && onRenameSession) {
      onRenameSession(id, editTitleText.trim());
    }
    setEditingSessionId(null);
  };

  const renderSessionItem = (s: ChatSession) => {
    const isActive = s.id === activeSessionId && activeView === 'chat';
    const isEditing = editingSessionId === s.id;
    const isMenuOpen = activeMenuSessionId === s.id;

    if (isEditing) {
      return (
        <form
          key={s.id}
          onSubmit={(e) => handleSaveRename(s.id, e)}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 border border-cyan-500/50"
        >
          <input
            type="text"
            autoFocus
            value={editTitleText}
            onChange={(e) => setEditTitleText(e.target.value)}
            onBlur={(e) => handleSaveRename(s.id, e)}
            className="flex-1 bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none px-1"
          />
          <button
            type="submit"
            className="p-1 text-emerald-600 dark:text-emerald-400 hover:opacity-80"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
        </form>
      );
    }

    return (
      <div
        key={s.id}
        onClick={() => {
          onSelectSession(s.id);
          onSelectView('chat');
          onCloseMobile();
        }}
        className={`group relative w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-all ${
          isActive
            ? isLight
              ? 'bg-slate-200/90 text-slate-950 font-semibold shadow-2xs'
              : 'bg-[#262626] text-white font-semibold'
            : isLight
            ? 'text-slate-800 hover:bg-slate-200/60 hover:text-slate-950'
            : 'text-slate-200 hover:bg-[#212121] hover:text-white'
        }`}
      >
        <div className="flex items-center gap-2.5 truncate flex-1 min-w-0 pr-1">
          <MessageSquare
            className={`w-3.5 h-3.5 shrink-0 transition-transform group-hover:scale-110 ${
              isActive
                ? 'text-cyan-600 dark:text-cyan-400'
                : isLight
                ? 'text-slate-500 group-hover:text-cyan-600'
                : 'text-slate-400 group-hover:text-cyan-400'
            }`}
          />
          <span className="truncate">{s.title || 'Weather Query'}</span>
        </div>

        {/* ChatGPT Style Hover Actions with icons */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onRenameSession && (
            <button
              onClick={(e) => handleStartRename(s, e)}
              title="Rename conversation"
              className={`p-1 rounded-md transition-colors ${
                isLight
                  ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-300/60'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <Edit2 className="w-3 h-3" />
            </button>
          )}

          <button
            onClick={(e) => onDeleteSession(s.id, e)}
            title="Delete conversation"
            className={`p-1 rounded-md transition-colors ${
              isLight
                ? 'text-slate-500 hover:text-rose-600 hover:bg-rose-100'
                : 'text-slate-400 hover:text-rose-400 hover:bg-rose-950/40'
            }`}
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-[260px] flex flex-col transition-all duration-300 ease-in-out border-r shrink-0 ${
          isLight
            ? 'bg-[#f9f9f9] border-slate-200/80 text-slate-900'
            : 'bg-[#171717] border-[#262626] text-slate-200'
        } ${isOpen ? 'translate-x-0' : '-translate-x-full md:-translate-x-full md:w-0 md:border-r-0 md:overflow-hidden'}`}
      >
        {/* Top Header & Brand */}
        <div className="h-14 px-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-600 via-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-xs">
              <CloudSun className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`text-sm font-semibold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                WeatherGPT
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-md bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 border border-cyan-500/20 font-bold">
                4o
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Desktop Collapse Button */}
            {onToggleDesktop && (
              <button
                onClick={onToggleDesktop}
                title="Close sidebar"
                className={`p-1.5 rounded-lg transition-colors hidden md:flex items-center justify-center ${
                  isLight
                    ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/60'
                    : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )}

            {/* Mobile Close Button */}
            <button
              onClick={onCloseMobile}
              className={`p-1.5 rounded-lg md:hidden ${
                isLight ? 'text-slate-500 hover:text-slate-900' : 'text-slate-400 hover:text-white'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ChatGPT Style "New Chat" Button */}
        <div className="px-3 py-1.5">
          <button
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all group ${
              isLight
                ? 'hover:bg-slate-200/60 text-slate-800'
                : 'hover:bg-[#212121] text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 flex items-center justify-center">
                <SquarePen className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </div>
              <span className="font-medium text-xs">{t.newChat}</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 opacity-60">
              ⌘N
            </span>
          </button>
        </div>

        {/* Quick Intelligence Views (Home, Chat, Live Forecast Dashboard, Doppler Radar) */}
        <div className="px-3 py-1.5 space-y-0.5 border-b pb-2.5 mb-1 border-slate-200/60 dark:border-[#262626]">
          <button
            onClick={() => {
              onSelectView('chat');
              onNewChat();
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'chat' && sessions.find((s) => s.id === activeSessionId)?.messages.length === 0
                ? isLight
                  ? 'bg-cyan-100 text-cyan-950 font-bold border border-cyan-300/60 shadow-2xs'
                  : 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                : isLight
                ? 'text-slate-800 hover:bg-slate-200/60 hover:text-cyan-800'
                : 'text-slate-200 hover:bg-[#212121] hover:text-cyan-300'
            }`}
          >
            <Home className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span className="truncate">{t.homeHub || 'Home / Weather Hub'}</span>
          </button>

          <button
            onClick={() => {
              onSelectView('chat');
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeView === 'chat' && (sessions.find((s) => s.id === activeSessionId)?.messages.length ?? 0) > 0
                ? isLight
                  ? 'bg-slate-200/80 text-slate-950 font-semibold'
                  : 'bg-[#212121] text-white font-medium'
                : isLight
                ? 'text-slate-700 hover:bg-slate-200/50'
                : 'text-slate-300 hover:bg-[#212121] hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span className="truncate">{t.viewChat}</span>
          </button>

          <button
            onClick={() => {
              onSelectView('dashboard');
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeView === 'dashboard'
                ? isLight
                  ? 'bg-slate-200/80 text-slate-950 font-semibold'
                  : 'bg-[#212121] text-white font-medium'
                : isLight
                ? 'text-slate-700 hover:bg-slate-200/50'
                : 'text-slate-300 hover:bg-[#212121] hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span className="truncate">{t.viewDashboard}</span>
          </button>

          <button
            onClick={() => {
              onSelectView('radar');
              onCloseMobile();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeView === 'radar'
                ? isLight
                  ? 'bg-slate-200/80 text-slate-950 font-semibold'
                  : 'bg-[#212121] text-white font-medium'
                : isLight
                ? 'text-slate-700 hover:bg-slate-200/50'
                : 'text-slate-300 hover:bg-[#212121] hover:text-white'
            }`}
          >
            <Radar className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span className="truncate">{t.viewRadar}</span>
          </button>
        </div>

        {/* 1. Advisory Domain Dropdown */}
        {onAdvisoryModeChange && (
          <div className="px-3 py-1.5 border-b pb-2 mb-1 border-slate-200/60 dark:border-[#262626]">
            <button
              type="button"
              onClick={() => setIsAdvisoryOpen(!isAdvisoryOpen)}
              className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isLight ? 'hover:bg-slate-200/60 text-slate-800' : 'hover:bg-[#212121] text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <span className="font-semibold text-[11px] truncate">
                  {t.advisoryDomain || 'Advisory Domain'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-medium flex items-center gap-1">
                  <span>{getModeInfo(advisoryMode).icon}</span>
                  <span className="truncate max-w-[75px]">{getModeInfo(advisoryMode).shortLabel}</span>
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    isAdvisoryOpen ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            {isAdvisoryOpen && (
              <div className="mt-1.5 space-y-1 p-1 rounded-lg bg-slate-100/80 dark:bg-[#191919] border border-slate-200/70 dark:border-[#282828] animate-in fade-in duration-150">
                {(['general', 'agriculture', 'disaster', 'marine', 'aviation', 'climate'] as WeatherAdvisoryMode[]).map(
                  (mode) => {
                    const info = getModeInfo(mode);
                    const isSelected = advisoryMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          onAdvisoryModeChange(mode);
                          setIsAdvisoryOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-xs transition-colors text-left ${
                          isSelected
                            ? isLight
                              ? 'bg-cyan-100 text-cyan-950 font-semibold'
                              : 'bg-cyan-500/20 text-cyan-300 font-medium'
                            : isLight
                            ? 'text-slate-700 hover:bg-slate-200/70'
                            : 'text-slate-300 hover:bg-[#252525]'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="text-sm shrink-0">{info.icon}</span>
                          <span className="truncate text-[11px]">{info.label}</span>
                        </div>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                        )}
                      </button>
                    );
                  }
                )}
              </div>
            )}
          </div>
        )}

        {/* 2. Chat History Dropdown Header */}
        <div className="px-3 py-1">
          <button
            type="button"
            onClick={() => setIsHistoryOpen(!isHistoryOpen)}
            className={`w-full flex items-center justify-between px-2 py-1 rounded-lg text-xs font-semibold transition-colors ${
              isLight ? 'hover:bg-slate-200/50 text-slate-700' : 'hover:bg-[#212121] text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-[11px] font-bold uppercase tracking-wider truncate">
                {t.chatHistory || 'Chat History'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-[#262626] text-slate-600 dark:text-slate-400 font-mono">
                {sessions.length}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                  isHistoryOpen ? 'rotate-180' : ''
                }`}
              />
            </div>
          </button>
        </div>

        {/* Chat History Groupings List (Collapsible) */}
        {isHistoryOpen && (
          <div className="flex-1 overflow-y-auto px-3 py-1 space-y-3 scrollbar-thin">
            {todaySessions.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-400 px-2 py-1">
                  {t.historyToday}
                </div>
                <div className="space-y-0.5">{todaySessions.map(renderSessionItem)}</div>
              </div>
            )}

            {yesterdaySessions.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-400 px-2 py-1">
                  {t.historyYesterday}
                </div>
                <div className="space-y-0.5">{yesterdaySessions.map(renderSessionItem)}</div>
              </div>
            )}

            {previous7DaysSessions.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-400 px-2 py-1">
                  {t.historyPrev7Days}
                </div>
                <div className="space-y-0.5">{previous7DaysSessions.map(renderSessionItem)}</div>
              </div>
            )}

            {olderSessions.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-400 px-2 py-1">
                  {t.historyOlder}
                </div>
                <div className="space-y-0.5">{olderSessions.map(renderSessionItem)}</div>
              </div>
            )}

            {sessions.length === 0 && (
              <div className="text-center py-6 px-4 text-xs text-slate-400">
                {t.noRecentChats}
              </div>
            )}
          </div>
        )}

        {/* 3. Pinned World Hubs Dropdown */}
        <div className="px-3 py-2 border-t border-slate-200/60 dark:border-[#262626]">
          <button
            type="button"
            onClick={() => setIsPinnedHubsOpen(!isPinnedHubsOpen)}
            className={`w-full flex items-center justify-between px-1 py-1 rounded text-left transition-colors ${
              isLight ? 'hover:bg-slate-200/50' : 'hover:bg-[#212121]'
            }`}
          >
            <div className="flex items-center gap-1.5 truncate">
              <Globe className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                {t.worldMetHubs || 'Pinned World Hubs'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-[#262626] text-slate-600 dark:text-slate-400 font-mono">
                {pinnedHubsList.length}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                  isPinnedHubsOpen ? 'rotate-180' : ''
                }`}
              />
            </div>
          </button>

          {isPinnedHubsOpen && (
            <div className="mt-1.5 animate-in fade-in duration-150">
              <div className="grid grid-cols-2 gap-1 max-h-32 overflow-y-auto pr-0.5 scrollbar-thin">
                {pinnedHubsList.map((hub) => {
                  const isCurrent =
                    Math.abs(hub.lat - currentLocation.lat) < 0.05 &&
                    Math.abs(hub.lon - currentLocation.lon) < 0.05;
                  return (
                    <button
                      key={hub.id}
                      onClick={() => {
                        onSelectPresetLocation({
                          name: hub.name,
                          country: hub.country,
                          admin1: hub.admin1,
                          lat: hub.lat,
                          lon: hub.lon,
                          flag: hub.flag,
                        });
                        onCloseMobile();
                      }}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-left text-xs transition-colors truncate ${
                        isCurrent
                          ? isLight
                            ? 'bg-amber-100 text-amber-950 font-bold border border-amber-300/80'
                            : 'bg-amber-500/20 text-amber-300 font-medium border border-amber-500/40'
                          : isLight
                          ? 'text-slate-600 hover:bg-slate-200/50'
                          : 'text-slate-300 hover:bg-[#212121]'
                      }`}
                    >
                      <span className="text-xs shrink-0">{hub.flag || '📍'}</span>
                      <span className="truncate text-[11px]">{hub.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-200/40 dark:border-[#262626] text-[10px]">
                <button
                  onClick={() => setIsPinnedHubModalOpen(true)}
                  className="text-amber-600 dark:text-amber-400 hover:underline font-semibold flex items-center gap-1 py-0.5"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Manage / Edit Hubs</span>
                </button>

                <button
                  onClick={onOpenLocationModal}
                  className="text-cyan-600 dark:text-cyan-400 hover:underline font-semibold flex items-center gap-1 py-0.5"
                >
                  <Globe className="w-3 h-3" />
                  <span>{t.searchWorld}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom ChatGPT User Profile & Quick Control Action Buttons */}
        <div className="p-2.5 border-t border-slate-200/60 dark:border-[#262626] space-y-2">
          {/* Active Location Pill */}
          <button
            onClick={onOpenLocationModal}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
              isLight
                ? 'hover:bg-slate-200/60 text-slate-800'
                : 'hover:bg-[#212121] text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <span className="text-sm">{currentLocation.flag || '📍'}</span>
              <div className="truncate text-left">
                <div className="font-semibold text-xs truncate">
                  {currentLocation.name}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {currentLocation.country}
                </div>
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          {/* 4 Dedicated Quick Control Buttons: System Language, Temperature Unit, Architecture & Storage, Day/Night Mode */}
          <div className="space-y-1 pt-1.5 border-t border-slate-200/50 dark:border-[#262626]">
            {/* 1. Choose System Language */}
            <div className="relative" ref={sidebarLangRef}>
              <button
                type="button"
                onClick={() => setIsSidebarLangOpen(!isSidebarLangOpen)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  isSidebarLangOpen
                    ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-500 ring-2 ring-cyan-500/20'
                    : isLight
                    ? 'bg-slate-100/90 hover:bg-slate-200/90 border-slate-200 text-slate-750'
                    : 'bg-[#1e1e1e] hover:bg-[#282828] border-[#333] text-slate-200'
                }`}
                title="Choose System Language"
              >
                <div className="flex items-center gap-2 truncate">
                  <Globe className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                  <span className="truncate">{currentLangInfo.name}</span>
                </div>
                <ChevronDown className="w-3 h-3 opacity-60 shrink-0 ml-1" />
              </button>

              {/* Language Dropdown Menu */}
              {isSidebarLangOpen && (
                <div
                  className={`absolute bottom-full left-0 mb-1.5 w-full max-h-60 overflow-y-auto rounded-xl border shadow-2xl p-1.5 z-50 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150 ${
                    isLight
                      ? 'bg-white/95 border-slate-200 text-slate-900'
                      : 'bg-slate-900/95 border-slate-700 text-white'
                  }`}
                >
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200/50 dark:border-slate-800/80 mb-1 flex items-center justify-between">
                    <span>Language</span>
                    <span className="text-[9px] text-cyan-500 font-normal">{SUPPORTED_LANGUAGES.length} Available</span>
                  </div>
                  <div className="space-y-0.5">
                    {SUPPORTED_LANGUAGES.map((l) => {
                      const isSelected = language === l.code;
                      return (
                        <button
                          key={l.code}
                          onClick={() => {
                            onLanguageChange(l.code);
                            setIsSidebarLangOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-colors ${
                            isSelected
                              ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 font-semibold'
                              : isLight
                              ? 'hover:bg-slate-100 text-slate-700'
                              : 'hover:bg-slate-800 text-slate-300'
                          }`}
                        >
                          <span className="truncate">{l.flag} {l.name}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-cyan-500 shrink-0 ml-1" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Temperature Unit Toggle */}
            <button
              type="button"
              onClick={onToggleUnit}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                isLight
                  ? 'bg-slate-100/90 hover:bg-slate-200/90 border-slate-200 text-slate-750'
                  : 'bg-[#1e1e1e] hover:bg-[#282828] border-[#333] text-slate-200'
              }`}
              title={`Toggle Temperature Unit (Current: ${unit === 'celsius' ? 'Celsius °C' : 'Fahrenheit °F'})`}
            >
              <div className="flex items-center gap-2 truncate">
                <Thermometer className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="truncate">{unit === 'celsius' ? '°C (Celsius)' : '°F (Fahrenheit)'}</span>
              </div>
              <span className="text-[10px] opacity-60 font-mono font-bold uppercase">{unit === 'celsius' ? '°C' : '°F'}</span>
            </button>

            {/* 3. WeatherGPT Architecture & Data Storage */}
            {onOpenStorageModal && (
              <button
                type="button"
                onClick={() => {
                  onOpenStorageModal();
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  isLight
                    ? 'bg-cyan-50/80 hover:bg-cyan-100/90 border-cyan-200 text-cyan-900'
                    : 'bg-cyan-950/30 hover:bg-cyan-900/50 border-cyan-800/60 text-cyan-300'
                }`}
                title="WeatherGPT Architecture & Data Storage Platform"
              >
                <div className="flex items-center gap-2 truncate">
                  <Database className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                  <span className="truncate">Architecture & Storage</span>
                </div>
                <ChevronRight className="w-3 h-3 opacity-60 shrink-0 ml-1" />
              </button>
            )}

            {/* 4. Atmospheric Background Scene Engine */}
            {onOpenAtmosphereModal && (
              <button
                type="button"
                onClick={() => {
                  onOpenAtmosphereModal();
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  atmosphereScene && atmosphereScene !== 'auto'
                    ? isLight
                      ? 'bg-amber-50/90 hover:bg-amber-100/90 border-amber-300 text-amber-900'
                      : 'bg-amber-950/40 hover:bg-amber-900/60 border-amber-800 text-amber-300'
                    : isLight
                    ? 'bg-slate-100/90 hover:bg-slate-200/90 border-slate-200 text-slate-750'
                    : 'bg-[#1e1e1e] hover:bg-[#282828] border-[#333] text-slate-200'
                }`}
                title="WeatherGPT Atmospheric Background Scene & Weather Effects"
              >
                <div className="flex items-center gap-2 truncate">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="truncate">Atmosphere & Effects</span>
                </div>
                <span className="text-[10px] opacity-75 font-mono uppercase">
                  {atmosphereScene === 'auto' ? 'Live GPS' : atmosphereScene}
                </span>
              </button>
            )}

            {/* 5. Day / Night Mode Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                isLight
                  ? 'bg-slate-100/90 hover:bg-slate-200/90 border-slate-200 text-slate-750'
                  : 'bg-[#1e1e1e] hover:bg-[#282828] border-[#333] text-slate-200'
              }`}
              title={`Switch to ${isLight ? 'Night Mode' : 'Day Mode'}`}
            >
              <div className="flex items-center gap-2 truncate">
                {isLight ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">Day Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">Night Mode</span>
                  </>
                )}
              </div>
              <span className="text-[10px] opacity-60 capitalize">{isLight ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Edit Pinned Hubs Modal */}
      <EditPinnedHubModal
        isOpen={isPinnedHubModalOpen}
        onClose={() => {
          setIsPinnedHubModalOpen(false);
          setPinnedHubsList(getSavedPinnedHubs());
        }}
        currentLocation={currentLocation}
        onSelectLocation={(loc) => {
          onSelectPresetLocation(loc);
          setPinnedHubsList(getSavedPinnedHubs());
          onCloseMobile();
        }}
        theme={theme}
      />
    </>
  );
};
