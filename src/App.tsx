import React, { useState, useEffect } from 'react';
import {
  GlobalLocation,
  LiveWeatherData,
  ChatSession,
  ChatMessage,
  WeatherUnit,
  ThemeMode,
  LanguageCode,
  WeatherAdvisoryMode,
} from './types/weather';
import {
  fetchLiveWeather,
  fetchPresetLocations,
  sendWeatherChatMessage,
} from './services/weatherService';
import { TRANSLATIONS, SUPPORTED_LANGUAGES } from './utils/translations';
import { ChatSidebar } from './components/ChatSidebar';
import { WeatherChat } from './components/WeatherChat';
import { GlobalWeatherDashboard } from './components/GlobalWeatherDashboard';
import { GlobalRadarMap } from './components/GlobalRadarMap';
import { WorldLocationModal } from './components/WorldLocationModal';
import { StorageArchitectureModal } from './components/StorageArchitectureModal';
import { WeatherBackground, DynamicWeatherType } from './components/WeatherBackground';
import { WeatherAtmosphereModal } from './components/WeatherAtmosphereModal';
import { CloudSun, MessageSquare, BarChart3, Radar, Sun, Moon, Globe, Home, PanelLeft, Sparkles } from 'lucide-react';

const DEFAULT_GLOBAL_LOCATION: GlobalLocation = {
  name: 'New York',
  admin1: 'New York',
  country: 'United States',
  countryCode: 'US',
  lat: 40.7128,
  lon: -74.006,
  timezone: 'America/New_York',
  flag: '🇺🇸',
};

export const App: React.FC = () => {
  // Language State (Multi-language localization)
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('weathergpt_language_v2');
    if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
      return saved as LanguageCode;
    }
    // Browser language detection
    if (typeof navigator !== 'undefined' && navigator.language) {
      const browserLang = navigator.language.slice(0, 2).toLowerCase();
      const match = SUPPORTED_LANGUAGES.find((l) => l.code === browserLang);
      if (match) return match.code;
    }
    return 'en';
  });

  const handleLanguageChange = (newLang: LanguageCode) => {
    setLanguage(newLang);
    localStorage.setItem('weathergpt_language_v2', newLang);
  };

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const currentLangInfo = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  // Theme State (Default: Day / Light mode)
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('weathergpt_theme_mode_v2');
    if (saved === 'light' || saved === 'dark') return saved;
    return 'light';
  });

  // Sync theme & RTL to document element
  useEffect(() => {
    localStorage.setItem('weathergpt_theme_mode_v2', theme);
    if (theme === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      document.body.className = 'bg-slate-50 text-slate-900 antialiased selection:bg-cyan-500 selection:text-white';
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      document.body.className = 'bg-slate-950 text-slate-100 antialiased selection:bg-cyan-500 selection:text-white';
    }

    if (currentLangInfo.dir === 'rtl') {
      document.documentElement.setAttribute('dir', 'rtl');
    } else {
      document.documentElement.setAttribute('dir', 'ltr');
    }
  }, [theme, language, currentLangInfo.dir]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Unit State (Celsius vs Fahrenheit)
  const [unit, setUnit] = useState<WeatherUnit>(() => {
    return (localStorage.getItem('weathergpt_unit_v2') as WeatherUnit) || 'celsius';
  });

  const toggleUnit = () => {
    setUnit((prev) => {
      const next = prev === 'celsius' ? 'fahrenheit' : 'celsius';
      localStorage.setItem('weathergpt_unit_v2', next);
      return next;
    });
  };

  // Location State
  const [currentLocation, setCurrentLocation] = useState<GlobalLocation>(() => {
    try {
      const saved = localStorage.getItem('weathergpt_location_v2');
      return saved ? JSON.parse(saved) : DEFAULT_GLOBAL_LOCATION;
    } catch {
      return DEFAULT_GLOBAL_LOCATION;
    }
  });

  // Weather Data State
  const [weatherData, setWeatherData] = useState<LiveWeatherData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState<boolean>(true);

  // View Mode: 'chat' | 'dashboard' | 'radar'
  const [activeView, setActiveView] = useState<'chat' | 'dashboard' | 'radar'>('chat');

  // Sidebar & Modal states (Default closed format)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [presetLocations, setPresetLocations] = useState<GlobalLocation[]>([]);

  // Specialized Advisory Domain Mode
  const [advisoryMode, setAdvisoryMode] = useState<WeatherAdvisoryMode>(() => {
    return (localStorage.getItem('weathergpt_advisory_mode_v2') as WeatherAdvisoryMode) || 'general';
  });

  const handleAdvisoryModeChange = (mode: WeatherAdvisoryMode) => {
    setAdvisoryMode(mode);
    localStorage.setItem('weathergpt_advisory_mode_v2', mode);
  };

  // Storage & Architecture Inspector Modal
  const [isStorageModalOpen, setIsStorageModalOpen] = useState(false);

  // Atmospheric Background Scene & Weather Effects Engine
  const [atmosphereScene, setAtmosphereScene] = useState<DynamicWeatherType | 'auto'>(() => {
    return (localStorage.getItem('weathergpt_atmosphere_scene_v2') as DynamicWeatherType | 'auto') || 'auto';
  });
  const [daytimeOverride, setDaytimeOverride] = useState<boolean | null>(null);
  const [isAtmosphereModalOpen, setIsAtmosphereModalOpen] = useState(false);

  const handleSelectAtmosphereScene = (scene: DynamicWeatherType | 'auto') => {
    setAtmosphereScene(scene);
    localStorage.setItem('weathergpt_atmosphere_scene_v2', scene);
  };

  // Chat Sessions & Messages State
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem('weathergpt_sessions_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Error loading sessions:', e);
    }
    const initId = 'session_' + Date.now();
    return [
      {
        id: initId,
        title: 'New Weather Query',
        createdAt: new Date().toISOString(),
        location: DEFAULT_GLOBAL_LOCATION,
        messages: [],
      },
    ];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return sessions[0]?.id || 'session_default';
  });

  const [isAiLoading, setIsAiLoading] = useState(false);

  // Load Preset Locations
  useEffect(() => {
    fetchPresetLocations().then((list) => setPresetLocations(list));
  }, []);

  // Fetch Live Weather whenever currentLocation changes
  useEffect(() => {
    setIsLoadingWeather(true);
    fetchLiveWeather(
      currentLocation.lat,
      currentLocation.lon,
      currentLocation.name,
      currentLocation.country,
      currentLocation.admin1,
      currentLocation.timezone
    )
      .then((data) => {
        setWeatherData(data);
        setIsLoadingWeather(false);
      })
      .catch((err) => {
        console.error('Failed to load weather:', err);
        setIsLoadingWeather(false);
      });

    localStorage.setItem('weathergpt_location_v2', JSON.stringify(currentLocation));
  }, [currentLocation]);

  // Persist Chat Sessions
  useEffect(() => {
    localStorage.setItem('weathergpt_sessions_v2', JSON.stringify(sessions));
  }, [sessions]);

  // Active Session Helper
  const currentSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const currentMessages = currentSession?.messages || [];

  // Handle Location Selection
  const handleSelectLocation = (newLoc: GlobalLocation) => {
    setCurrentLocation(newLoc);
  };

  // Handle New Chat
  const handleNewChat = () => {
    const newSessionId = 'session_' + Date.now();
    const newSession: ChatSession = {
      id: newSessionId,
      title: `Weather in ${currentLocation.name}`,
      createdAt: new Date().toISOString(),
      location: currentLocation,
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSessionId);
    setActiveView('chat');
  };

  // Handle Delete Session
  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      if (filtered.length === 0) {
        const fallbackId = 'session_' + Date.now();
        const fallbackSession: ChatSession = {
          id: fallbackId,
          title: 'New Weather Query',
          createdAt: new Date().toISOString(),
          location: currentLocation,
          messages: [],
        };
        setActiveSessionId(fallbackId);
        return [fallbackSession];
      }
      if (activeSessionId === id) {
        setActiveSessionId(filtered[0].id);
      }
      return filtered;
    });
  };

  // Handle Rename Session
  const handleRenameSession = (id: string, newTitle: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: newTitle } : s))
    );
  };

  // Handle Sending a Message in Chat
  const handleSendMessage = async (
    text: string,
    model: 'gpt-4o' | 'o1-met' = 'gpt-4o',
    overrideLocation?: GlobalLocation,
    overrideWeather?: LiveWeatherData | null
  ) => {
    if (!text.trim() || isAiLoading) return;

    const activeLoc = overrideLocation || currentLocation;
    const activeWeather = overrideWeather !== undefined ? overrideWeather : weatherData;

    // If a new target location was pointed on the radar, update active location state
    if (overrideLocation) {
      setCurrentLocation(overrideLocation);
    }
    if (overrideWeather) {
      setWeatherData(overrideWeather);
    }

    const userMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    // Update session title if first message
    const isFirstMessage = currentMessages.length === 0;
    const cleanTitle = text.length > 30 ? text.substring(0, 30) + '...' : text;

    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            title: isFirstMessage ? cleanTitle : s.title,
            messages: [...s.messages, userMsg],
          };
        }
        return s;
      })
    );

    setIsAiLoading(true);

    try {
      const chatRes = await sendWeatherChatMessage(
        text,
        [...currentMessages, userMsg],
        activeLoc,
        activeWeather,
        unit,
        language,
        advisoryMode,
        model
      );

      const aiMsg: ChatMessage = {
        id: 'msg_' + (Date.now() + 1),
        role: 'assistant',
        content: chatRes.reply,
        timestamp: new Date().toISOString(),
      };

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === activeSessionId) {
            return {
              ...s,
              messages: [...s.messages, aiMsg],
            };
          }
          return s;
        })
      );

      // If backend detected location, update active location as well
      if (chatRes.detectedLocation) {
        setCurrentLocation(chatRes.detectedLocation);
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      const fallbackAiMsg: ChatMessage = {
        id: 'msg_' + (Date.now() + 1),
        role: 'assistant',
        content: `### 🌤️ Weather Intelligence for **${activeLoc.name}**\n\nConditions remain stable with seasonal temperatures prevailing across the region. Check the Global Forecast Hub or Doppler Radar for live telemetry.`,
        timestamp: new Date().toISOString(),
      };

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === activeSessionId) {
            return {
              ...s,
              messages: [...s.messages, fallbackAiMsg],
            };
          }
          return s;
        })
      );
    } finally {
      setIsAiLoading(false);
    }
  };

  const isLight = theme === 'light';

  return (
    <div
      className={`flex h-screen w-screen overflow-hidden font-sans transition-colors duration-200 relative ${
        isLight ? 'bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* Global Dynamic Atmospheric Weather Background (Rain, Snow, Clouds, Fog, Thunder, Sunbeams, Stars) */}
      <WeatherBackground weatherData={weatherData} theme={theme} />

      {/* ChatGPT-style Left Sidebar */}
      <ChatSidebar
        isOpen={isSidebarOpen}
        onCloseMobile={() => setIsSidebarOpen(false)}
        onToggleDesktop={() => setIsSidebarOpen(!isSidebarOpen)}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={(id) => setActiveSessionId(id)}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        onRenameSession={handleRenameSession}
        currentLocation={currentLocation}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
        activeView={activeView}
        onSelectView={(view) => setActiveView(view)}
        unit={unit}
        onToggleUnit={toggleUnit}
        theme={theme}
        onToggleTheme={toggleTheme}
        language={language}
        onLanguageChange={handleLanguageChange}
        presetLocations={presetLocations}
        onSelectPresetLocation={handleSelectLocation}
        advisoryMode={advisoryMode}
        onAdvisoryModeChange={handleAdvisoryModeChange}
        onOpenStorageModal={() => setIsStorageModalOpen(true)}
        atmosphereScene={atmosphereScene}
        onOpenAtmosphereModal={() => setIsAtmosphereModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {/* View 1: ChatGPT-style Conversational Weather Stream */}
        {activeView === 'chat' && (
          <WeatherChat
            currentLocation={currentLocation}
            weatherData={weatherData}
            messages={currentMessages}
            onSendMessage={handleSendMessage}
            isLoading={isAiLoading}
            unit={unit}
            onToggleUnit={toggleUnit}
            theme={theme}
            onToggleTheme={toggleTheme}
            language={language}
            onLanguageChange={handleLanguageChange}
            onOpenLocationModal={() => setIsLocationModalOpen(true)}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            isSidebarOpen={isSidebarOpen}
            onNewChat={handleNewChat}
            onSelectView={(view) => setActiveView(view)}
            advisoryMode={advisoryMode}
            onAdvisoryModeChange={handleAdvisoryModeChange}
            onOpenStorageModal={() => setIsStorageModalOpen(true)}
            atmosphereScene={atmosphereScene}
            daytimeOverride={daytimeOverride}
            onOpenAtmosphereModal={() => setIsAtmosphereModalOpen(true)}
          />
        )}

        {/* View 2: Full Global Meteorological Forecast Dashboard */}
        {activeView === 'dashboard' && (
          <div className="flex-1 flex flex-col h-full overflow-y-auto">
            {/* View Header */}
            <div
              className={`h-14 border-b px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md transition-colors ${
                isLight
                  ? 'bg-white/90 border-slate-200'
                  : 'bg-slate-950/80 border-slate-800/80'
              }`}
            >
              {/* Left: 1. Toggle Sidebar, 2. Home Button */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className={`p-2 rounded-xl transition-colors ${
                    isLight
                      ? 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`}
                  title="Toggle Sidebar"
                  aria-label="Toggle Sidebar"
                >
                  <PanelLeft className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    handleNewChat();
                    setActiveView('chat');
                  }}
                  title="Return to Home / Weather Hub"
                  aria-label="Home"
                  className={`p-2 rounded-xl border transition-all ${
                    isLight
                      ? 'bg-cyan-50 hover:bg-cyan-100 text-cyan-900 border-cyan-200 shadow-2xs'
                      : 'bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-300 border-cyan-800'
                  }`}
                >
                  <Home className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                </button>
              </div>

              {/* Right: Icon-only Controls */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={toggleTheme}
                  title={`Switch to ${isLight ? t.darkMode : t.dayMode}`}
                  aria-label="Toggle Theme"
                  className={`p-2 rounded-xl border transition-all ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                      : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300'
                  }`}
                >
                  {isLight ? (
                    <Moon className="w-4 h-4 text-indigo-600" />
                  ) : (
                    <Sun className="w-4 h-4 text-amber-400" />
                  )}
                </button>

                <button
                  onClick={() => setActiveView('chat')}
                  title="Open WeatherChat AI"
                  aria-label="WeatherChat AI"
                  className={`p-2 rounded-xl border transition-colors ${
                    isLight
                      ? 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'
                      : 'bg-slate-900 hover:bg-slate-850 text-slate-200 border-slate-800'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 text-cyan-500" />
                </button>
              </div>
            </div>

            <div className="p-4 md:p-6 flex-1">
              <GlobalWeatherDashboard
                location={currentLocation}
                weatherData={weatherData}
                unit={unit}
                theme={theme}
                language={language}
                onAskAi={(prompt) => {
                  setActiveView('chat');
                  handleSendMessage(prompt);
                }}
                onOpenLocationModal={() => setIsLocationModalOpen(true)}
                onReturnHome={() => {
                  handleNewChat();
                  setActiveView('chat');
                }}
              />
            </div>
          </div>
        )}

        {/* View 3: Worldwide Doppler Radar & RainViewer Map */}
        {activeView === 'radar' && (
          <div className="flex-1 flex flex-col h-full overflow-y-auto">
            {/* View Header */}
            <div
              className={`h-14 border-b px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md transition-colors ${
                isLight
                  ? 'bg-white/90 border-slate-200'
                  : 'bg-slate-950/80 border-slate-800/80'
              }`}
            >
              {/* Left: 1. Toggle Sidebar, 2. Home Button */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className={`p-2 rounded-xl transition-colors ${
                    isLight
                      ? 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`}
                  title="Toggle Sidebar"
                  aria-label="Toggle Sidebar"
                >
                  <PanelLeft className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    handleNewChat();
                    setActiveView('chat');
                  }}
                  title="Return to Home / Weather Hub"
                  aria-label="Home"
                  className={`p-2 rounded-xl border transition-all ${
                    isLight
                      ? 'bg-cyan-50 hover:bg-cyan-100 text-cyan-900 border-cyan-200 shadow-2xs'
                      : 'bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-300 border-cyan-800'
                  }`}
                >
                  <Home className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                </button>
              </div>

              {/* Right: Icon-only Controls */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={toggleTheme}
                  title={`Switch to ${isLight ? t.darkMode : t.dayMode}`}
                  aria-label="Toggle Theme"
                  className={`p-2 rounded-xl border transition-all ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                      : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300'
                  }`}
                >
                  {isLight ? (
                    <Moon className="w-4 h-4 text-indigo-600" />
                  ) : (
                    <Sun className="w-4 h-4 text-amber-400" />
                  )}
                </button>

                <button
                  onClick={() => setActiveView('chat')}
                  title="Open WeatherChat AI"
                  aria-label="WeatherChat AI"
                  className={`p-2 rounded-xl border transition-colors ${
                    isLight
                      ? 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'
                      : 'bg-slate-900 hover:bg-slate-850 text-slate-200 border-slate-800'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 text-cyan-500" />
                </button>
              </div>
            </div>

            <div className="p-4 md:p-6 flex-1">
              <GlobalRadarMap
                location={currentLocation}
                theme={theme}
                language={language}
                unit={unit}
                onOpenLocationModal={() => setIsLocationModalOpen(true)}
                onSelectLocation={handleSelectLocation}
                onAskAi={(prompt, targetLoc, liveContext) => {
                  setActiveView('chat');
                  handleSendMessage(prompt, 'gpt-4o', targetLoc, liveContext);
                }}
                onReturnHome={() => {
                  handleNewChat();
                  setActiveView('chat');
                }}
              />
            </div>
          </div>
        )}
      </main>

      {/* Worldwide Location Search Modal */}
      <WorldLocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSelectLocation={handleSelectLocation}
        currentLocation={currentLocation}
        theme={theme}
        language={language}
      />

      {/* Storage Architecture & Backup Engine Modal */}
      <StorageArchitectureModal
        isOpen={isStorageModalOpen}
        onClose={() => setIsStorageModalOpen(false)}
        sessions={sessions}
        theme={theme}
        language={language}
        onImportSessions={(newSessions) => {
          setSessions(newSessions);
          if (newSessions.length > 0) {
            setActiveSessionId(newSessions[0].id);
          }
        }}
        onClearAllSessions={() => {
          handleNewChat();
          setSessions([]);
          localStorage.removeItem('weathergpt_sessions_v2');
        }}
      />

      {/* Atmospheric Background & Weather Effects Engine Modal */}
      <WeatherAtmosphereModal
        isOpen={isAtmosphereModalOpen}
        onClose={() => setIsAtmosphereModalOpen(false)}
        currentType={atmosphereScene}
        onSelectType={handleSelectAtmosphereScene}
        daytimeOverride={daytimeOverride}
        onSelectDaytimeOverride={setDaytimeOverride}
        theme={theme}
        onToggleTheme={toggleTheme}
        activeCityName={currentLocation.name}
        activeWeatherCodeDesc={
          weatherData?.current
            ? `${weatherData.current.temperature_2m}°C, Code ${weatherData.current.weather_code}`
            : 'Live Telemetry'
        }
      />
    </div>
  );
};

export default App;
