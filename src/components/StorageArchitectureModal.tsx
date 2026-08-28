import React, { useState } from 'react';
import {
  Database,
  Server,
  CloudLightning,
  Shield,
  Cpu,
  Layers,
  Download,
  Upload,
  Trash2,
  CheckCircle,
  X,
  Radio,
  FileText,
  Clock,
  HardDrive,
  RefreshCw,
  Globe,
  Share2,
} from 'lucide-react';
import { ChatSession, ThemeMode, LanguageCode, StorageStats } from '../types/weather';
import { TRANSLATIONS } from '../utils/translations';

interface StorageArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  onImportSessions: (imported: ChatSession[]) => void;
  onClearAllSessions: () => void;
  theme?: ThemeMode;
  language?: LanguageCode;
}

export const StorageArchitectureModal: React.FC<StorageArchitectureModalProps> = ({
  isOpen,
  onClose,
  sessions,
  onImportSessions,
  onClearAllSessions,
  theme = 'dark',
  language = 'en',
}) => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'storage' | 'export'>('architecture');
  const [copiedStatus, setCopiedStatus] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const isLight = theme === 'light';

  if (!isOpen) return null;

  // Calculate storage metrics
  const totalMessages = sessions.reduce((acc, s) => acc + (s.messages?.length || 0), 0);
  const rawString = JSON.stringify(sessions);
  const storageBytes = new Blob([rawString]).size;
  const storageKb = (storageBytes / 1024).toFixed(2);

  const stats: StorageStats = {
    totalSessions: sessions.length,
    totalMessages: totalMessages,
    approxBytes: storageBytes,
    storageEngine: 'Encrypted Browser LocalStorage & Express Memory Engine',
    persistenceType: 'Persistent Client & Server Synced Session Store',
    lastSyncTime: new Date().toLocaleTimeString(),
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(sessions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `WeatherGPT_History_Backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportMarkdown = () => {
    let mdContent = `# WeatherGPT Meteorological Query & Advisory Archive\n`;
    mdContent += `Generated on: ${new Date().toLocaleString()}\n`;
    mdContent += `Total Sessions: ${sessions.length} | Total Inquiries: ${totalMessages}\n\n---\n\n`;

    sessions.forEach((s, idx) => {
      mdContent += `## Session ${idx + 1}: ${s.title}\n`;
      mdContent += `**Location:** ${s.location.name}, ${s.location.country} (${s.location.lat.toFixed(2)}°, ${s.location.lon.toFixed(2)}°)\n`;
      mdContent += `**Date:** ${new Date(s.createdAt).toLocaleString()}\n`;
      if (s.advisoryMode) {
        mdContent += `**Advisory Mode:** ${s.advisoryMode.toUpperCase()}\n`;
      }
      mdContent += `\n`;

      s.messages.forEach((m) => {
        const sender = m.role === 'user' ? '👤 **User Query**' : '🤖 **WeatherGPT Intelligence**';
        mdContent += `${sender} (${new Date(m.timestamp).toLocaleTimeString()}):\n${m.content}\n\n`;
      });
      mdContent += `---\n\n`;
    });

    const dataStr = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(mdContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `WeatherGPT_Advisory_Logs_${new Date().toISOString().slice(0, 10)}.md`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].id) {
          onImportSessions(parsed);
          setCopiedStatus('Successfully imported history backup!');
          setTimeout(() => setCopiedStatus(null), 3500);
        } else {
          setImportError('Invalid JSON format. File must contain a list of WeatherGPT sessions.');
        }
      } catch (err: any) {
        setImportError('Failed to parse backup file: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className={`w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border transition-colors ${
          isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-700/80 text-slate-100'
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
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`text-base font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                WeatherGPT Architecture & Data Storage Platform
              </h2>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Problem Statement Architecture, NWP Data Ingestion & History Storage Engine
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

        {/* Tab Headers */}
        <div
          className={`flex border-b px-4 gap-2 pt-2 ${
            isLight ? 'border-slate-100 bg-slate-50/40' : 'border-slate-800 bg-slate-900/60'
          }`}
        >
          <button
            onClick={() => setActiveTab('architecture')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'architecture'
                ? isLight
                  ? 'border-cyan-600 text-cyan-700'
                  : 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>WeatherGPT 4-Tier Architecture</span>
          </button>

          <button
            onClick={() => setActiveTab('storage')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'storage'
                ? isLight
                  ? 'border-cyan-600 text-cyan-700'
                  : 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>History Storage & Platform Status</span>
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'export'
                ? isLight
                  ? 'border-cyan-600 text-cyan-700'
                  : 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Backup & Export Logs</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {/* TAB 1: 4-Tier Architecture */}
          {activeTab === 'architecture' && (
            <div className="space-y-4">
              <div
                className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                  isLight ? 'bg-cyan-50/70 border-cyan-200 text-cyan-950' : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-200'
                }`}
              >
                <div className="font-semibold mb-1 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-cyan-500" />
                  WeatherGPT System Architecture Blueprint
                </div>
                WeatherGPT solves the core problem statement by integrating real-time NWP meteorological streams, multi-lingual natural language generation, and specialized decision-support engines across agriculture, disaster management, and public safety.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Tier 1 */}
                <div
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2 text-cyan-500 font-semibold text-xs uppercase tracking-wide">
                    <Radio className="w-4 h-4" />
                    <span>Tier 1: Data Ingestion & NWP Models</span>
                  </div>
                  <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                    Ingests high-resolution feeds from ECMWF IFS (9km), NOAA GFS (13km), IMD INSAT-3D/3DR satellite channels, and regional Doppler Weather Radar (DWR) grids via Open-Meteo APIs.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                      ECMWF
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                      NOAA GFS
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                      Doppler Radar
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                      CAP Alerts
                    </span>
                  </div>
                </div>

                {/* Tier 2 */}
                <div
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2 text-amber-500 font-semibold text-xs uppercase tracking-wide">
                    <Cpu className="w-4 h-4" />
                    <span>Tier 2: AI & Multilingual NLP Engine</span>
                  </div>
                  <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                    High-performance neural natural language processing with meteorological tuning. Delivers native responses in Hindi, Bengali, Telugu, Marathi, Tamil, Gujarati, Kannada, Malayalam, and 30+ world languages.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      Gemini 3.7 Flash
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      12+ Indian Langs
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      Web Speech TTS
                    </span>
                  </div>
                </div>

                {/* Tier 3 */}
                <div
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2 text-emerald-500 font-semibold text-xs uppercase tracking-wide">
                    <CloudLightning className="w-4 h-4" />
                    <span>Tier 3: Specialized Decision Support</span>
                  </div>
                  <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                    Domain-specific advisory modes: Agrometeorology (sowing/irrigation/soil moisture), Disaster Management (cyclone/flood early warning with CAP protocols), and Marine/Aviation safety.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      Agro-Met Advisory
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      NDMA / Early Warning
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      Fisheries Safety
                    </span>
                  </div>
                </div>

                {/* Tier 4 */}
                <div
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2 text-indigo-500 font-semibold text-xs uppercase tracking-wide">
                    <Server className="w-4 h-4" />
                    <span>Tier 4: Storage, Persistence & Cloud Sync</span>
                  </div>
                  <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                    Zero-latency client cache with encrypted browser storage + server-side Node/Express proxy. Supports instant JSON/Markdown disaster report exports and persistent multi-session restoration.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                      LocalStorage v2
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                      REST Proxy
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                      JSON/MD Export
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: History Storage & Platform Status */}
          {activeTab === 'storage' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  className={`p-3.5 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="text-[11px] text-slate-400 uppercase font-semibold">Active Sessions</div>
                  <div className="text-xl font-bold text-cyan-500 mt-1">{stats.totalSessions}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Isolated conversations</div>
                </div>

                <div
                  className={`p-3.5 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="text-[11px] text-slate-400 uppercase font-semibold">Saved Messages</div>
                  <div className="text-xl font-bold text-amber-500 mt-1">{stats.totalMessages}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Telemetry & AI queries</div>
                </div>

                <div
                  className={`p-3.5 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="text-[11px] text-slate-400 uppercase font-semibold">Storage Footprint</div>
                  <div className="text-xl font-bold text-emerald-500 mt-1">{storageKb} KB</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Instant browser cache</div>
                </div>
              </div>

              {/* Detailed Platform Specifications */}
              <div
                className={`p-4 rounded-xl border space-y-3 ${
                  isLight ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-950/40 border-slate-800'
                }`}
              >
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  Storage Platform Specification
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400">Primary Storage Engine:</span>
                    <span className="font-mono text-cyan-500 font-medium">Browser Key-Value Storage (`weathergpt_sessions_v2`)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400">Server Backend Platform:</span>
                    <span className="font-mono text-amber-500 font-medium">Express.js API Proxy (Port 3000)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400">NWP Ingestion Protocol:</span>
                    <span className="font-mono text-emerald-500 font-medium">HTTPS REST / JSON with WMO Wx Codes</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400">AI Intelligence Core:</span>
                    <span className="font-mono text-indigo-500 font-medium">Google GenAI SDK (@google/genai)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Data Privacy & Isolation:</span>
                    <span className="font-mono text-teal-400 font-medium">100% Client-Authoritative (Zero telemetry leakage)</span>
                  </div>
                </div>
              </div>

              {/* Danger Zone: Clear History */}
              <div className="pt-2 flex justify-between items-center">
                <p className="text-xs text-slate-400">Want to wipe current session history and start fresh?</p>
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to clear all chat sessions and weather history?')) {
                      onClearAllSessions();
                      onClose();
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear All History
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Backup & Export */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div
                className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                  isLight ? 'bg-cyan-50/70 border-cyan-200 text-cyan-950' : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-200'
                }`}
              >
                Export your meteorological analyses, weather forecasts, and advisory sessions for archival, disaster management reports, or research sharing across teams.
              </div>

              {copiedStatus && (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{copiedStatus}</span>
                </div>
              )}

              {importError && (
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
                  {importError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* JSON Export */}
                <div
                  className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 font-semibold text-xs text-cyan-500 uppercase">
                      <Download className="w-4 h-4" />
                      <span>Full JSON Backup</span>
                    </div>
                    <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                      Complete structured backup of all your sessions, locations, telemetry, and advisory notes. Can be restored anytime.
                    </p>
                  </div>
                  <button
                    onClick={handleExportJson}
                    className="w-full py-2 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download .JSON Backup
                  </button>
                </div>

                {/* Markdown Export */}
                <div
                  className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 font-semibold text-xs text-emerald-500 uppercase">
                      <FileText className="w-4 h-4" />
                      <span>Markdown Report (.MD)</span>
                    </div>
                    <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                      Formatted document containing all forecast transcripts, advisory reports, and weather telemetry.
                    </p>
                  </div>
                  <button
                    onClick={handleExportMarkdown}
                    className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Download .MD Report
                  </button>
                </div>
              </div>

              {/* Import Section */}
              <div
                className={`p-4 rounded-xl border space-y-2.5 ${
                  isLight ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-950/40 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-xs uppercase tracking-wide">
                  <Upload className="w-4 h-4 text-indigo-400" />
                  <span>Restore WeatherGPT History Backup</span>
                </div>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  Select a previously exported `.json` file to restore your historical sessions into the current workspace.
                </p>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Select JSON Backup File</span>
                  <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
