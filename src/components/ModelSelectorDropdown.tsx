import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Zap,
  Check,
  ChevronDown,
  Info,
  Layers,
  Cpu,
  Gauge,
  Sliders,
  Flame,
  Activity,
  Wind,
} from 'lucide-react';
import { AiModelType, ReasoningEffort, EnsembleWeighting, ThemeMode } from '../types/weather';

interface ModelSelectorDropdownProps {
  selectedModel: AiModelType;
  onSelectModel: (model: AiModelType) => void;
  reasoningEffort: ReasoningEffort;
  onReasoningEffortChange: (effort: ReasoningEffort) => void;
  ensembleWeighting: EnsembleWeighting;
  onEnsembleWeightingChange: (weight: EnsembleWeighting) => void;
  showThoughtProcess: boolean;
  onToggleThoughtProcess: () => void;
  theme: ThemeMode;
}

export const ModelSelectorDropdown: React.FC<ModelSelectorDropdownProps> = ({
  selectedModel,
  onSelectModel,
  reasoningEffort,
  onReasoningEffortChange,
  ensembleWeighting,
  onEnsembleWeightingChange,
  showThoughtProcess,
  onToggleThoughtProcess,
  theme,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'models' | 'advanced' | 'comparison'>('models');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isLight = theme === 'light';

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

  const isO1 = selectedModel === 'o1-met';

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Model Trigger Button in Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
          isOpen
            ? isLight
              ? 'bg-slate-200/90 text-slate-950 border-slate-300 shadow-xs'
              : 'bg-white/20 text-white border-white/30 shadow-md'
            : isLight
            ? 'bg-slate-100 hover:bg-slate-200/70 text-slate-800 border-slate-200'
            : 'bg-white/10 hover:bg-white/15 text-white border-white/10'
        }`}
        title="Switch AI Meteorological Engine & Synoptic Reasoning"
      >
        {isO1 ? (
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span className="font-bold">WeatherGPT o1</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-amber-500/20 text-amber-600 dark:text-amber-300 font-mono hidden sm:inline">
              Deep Reasoning
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
            <span className="font-bold">WeatherGPT 4o</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 font-mono hidden sm:inline">
              Fast Omni
            </span>
          </div>
        )}
        <ChevronDown className={`w-3 h-3 opacity-60 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Model Selector & Comparison Dropdown Menu */}
      {isOpen && (
        <div
          className={`absolute left-0 top-full mt-1.5 w-[320px] sm:w-[380px] p-3 rounded-2xl border shadow-2xl z-50 animate-in fade-in-50 zoom-in-95 ${
            isLight
              ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/60'
              : 'bg-[#212121] border-[#383838] text-white shadow-black/70'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-cyan-500" />
              <span className="text-xs font-bold tracking-tight">AI Meteorological Engine</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Gemini 3.7 / Omni Core</span>
          </div>

          {/* Navigation Category Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 my-2 rounded-xl bg-slate-100 dark:bg-[#181818] text-[11px] font-medium">
            <button
              onClick={() => setActiveTab('models')}
              className={`py-1 rounded-lg transition-all text-center flex items-center justify-center gap-1 ${
                activeTab === 'models'
                  ? isLight
                    ? 'bg-white font-bold text-slate-900 shadow-xs'
                    : 'bg-[#2b2b2b] font-bold text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>Models</span>
            </button>

            <button
              onClick={() => setActiveTab('comparison')}
              className={`py-1 rounded-lg transition-all text-center flex items-center justify-center gap-1 ${
                activeTab === 'comparison'
                  ? isLight
                    ? 'bg-white font-bold text-slate-900 shadow-xs'
                    : 'bg-[#2b2b2b] font-bold text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Info className="w-3 h-3 text-cyan-500" />
              <span>4o vs o1</span>
            </button>

            <button
              onClick={() => setActiveTab('advanced')}
              className={`py-1 rounded-lg transition-all text-center flex items-center justify-center gap-1 ${
                activeTab === 'advanced'
                  ? isLight
                    ? 'bg-white font-bold text-slate-900 shadow-xs'
                    : 'bg-[#2b2b2b] font-bold text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sliders className="w-3 h-3 text-amber-500" />
              <span>Physics Tuning</span>
            </button>
          </div>

          {/* TAB 1: Model Choice */}
          {activeTab === 'models' && (
            <div className="space-y-2">
              {/* WeatherGPT 4o Option */}
              <button
                onClick={() => {
                  onSelectModel('gpt-4o');
                }}
                className={`w-full text-left p-2.5 rounded-xl text-xs flex items-start justify-between transition-all ${
                  selectedModel === 'gpt-4o'
                    ? isLight
                      ? 'bg-cyan-50/90 border border-cyan-300 ring-2 ring-cyan-400/20'
                      : 'bg-cyan-500/20 border border-cyan-500/40 ring-1 ring-cyan-400/30'
                    : isLight
                    ? 'hover:bg-slate-100 border border-transparent'
                    : 'hover:bg-[#2a2a2a] border border-transparent'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-cyan-500" />
                    <span className="font-bold text-sm">WeatherGPT 4o</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-mono">
                      Fastest
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    Instant conversational forecasts, rapid UV/clothing advisories, live radar synthesis, and multi-language voice.
                  </p>
                  <div className="flex items-center gap-2 pt-1 text-[10px] font-mono text-slate-400">
                    <span>⚡ Latency: &lt;400ms</span>
                    <span>•</span>
                    <span>🌍 Public Briefings</span>
                  </div>
                </div>
                {selectedModel === 'gpt-4o' && <Check className="w-4 h-4 text-cyan-500 mt-0.5 shrink-0" />}
              </button>

              {/* WeatherGPT o1 Option */}
              <button
                onClick={() => {
                  onSelectModel('o1-met');
                }}
                className={`w-full text-left p-2.5 rounded-xl text-xs flex items-start justify-between transition-all ${
                  selectedModel === 'o1-met'
                    ? isLight
                      ? 'bg-amber-50/90 border border-amber-300 ring-2 ring-amber-400/20'
                      : 'bg-amber-500/20 border border-amber-500/40 ring-1 ring-amber-400/30'
                    : isLight
                    ? 'hover:bg-slate-100 border border-transparent'
                    : 'hover:bg-[#2a2a2a] border border-transparent'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="font-bold text-sm">WeatherGPT o1</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 font-mono">
                      Deep Synoptic CoT
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    Multi-step thermodynamic reasoning, NWP ensemble divergence (ECMWF vs GFS), CAPE/shear physics, cyclone tracks, and disaster risk models.
                  </p>
                  <div className="flex items-center gap-2 pt-1 text-[10px] font-mono text-slate-400">
                    <span>🧠 Chain-of-Thought: Visible</span>
                    <span>•</span>
                    <span>🌪️ Severe Storms</span>
                  </div>
                </div>
                {selectedModel === 'o1-met' && <Check className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />}
              </button>
            </div>
          )}

          {/* TAB 2: Differences & Comparison */}
          {activeTab === 'comparison' && (
            <div className="space-y-2 text-xs">
              <div className="p-2 rounded-xl bg-slate-100 dark:bg-[#1a1a1a] space-y-1.5">
                <div className="font-bold text-[11px] text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
                  Key Differences: 4o vs o1
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                  <div className="space-y-1 p-1.5 rounded-lg bg-white/60 dark:bg-[#242424]">
                    <div className="font-bold text-cyan-600 dark:text-cyan-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      WeatherGPT 4o
                    </div>
                    <ul className="text-[10px] text-slate-400 space-y-0.5 list-disc pl-3">
                      <li>Ultra-low latency reply</li>
                      <li>General public & commute</li>
                      <li>Instant weather summaries</li>
                      <li>Standard 7-day outlook</li>
                    </ul>
                  </div>

                  <div className="space-y-1 p-1.5 rounded-lg bg-white/60 dark:bg-[#242424]">
                    <div className="font-bold text-amber-600 dark:text-amber-300 flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      WeatherGPT o1
                    </div>
                    <ul className="text-[10px] text-slate-400 space-y-0.5 list-disc pl-3">
                      <li>Deep atmospheric CoT</li>
                      <li>ECMWF & GFS ensemble</li>
                      <li>Severe weather & CAPE</li>
                      <li>Emergency hazard protocols</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-400">
                <strong className="text-slate-900 dark:text-white block mb-0.5">When to use which?</strong>
                Use <strong>4o</strong> for daily questions like "What should I wear?" or "Will it rain at 5 PM?".
                Use <strong>o1</strong> for complex situations: storm landfall probabilities, aviation turbulence, agricultural frost/drought modeling, or extreme climate anomalies.
              </div>
            </div>
          )}

          {/* TAB 3: Advanced Physics & Reasoning Options */}
          {activeTab === 'advanced' && (
            <div className="space-y-2.5 text-xs">
              {/* Reasoning Effort */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">
                  Synoptic Reasoning Effort (o1 mode)
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['low', 'medium', 'high'] as ReasoningEffort[]).map((effort) => (
                    <button
                      key={effort}
                      onClick={() => onReasoningEffortChange(effort)}
                      className={`p-1.5 rounded-lg text-center font-medium capitalize transition-colors ${
                        reasoningEffort === effort
                          ? isLight
                            ? 'bg-amber-100 text-amber-900 font-bold border border-amber-300'
                            : 'bg-amber-500/25 text-amber-300 font-bold border border-amber-500/40'
                          : isLight
                          ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          : 'bg-[#1a1a1a] text-slate-400 hover:bg-[#252525]'
                      }`}
                    >
                      {effort}
                    </button>
                  ))}
                </div>
              </div>

              {/* NWP Model Ensemble Weighting */}
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1">
                  NWP Numerical Weather Prediction Ensemble
                </label>
                <select
                  value={ensembleWeighting}
                  onChange={(e) => onEnsembleWeightingChange(e.target.value as EnsembleWeighting)}
                  className={`w-full p-2 rounded-xl text-xs border focus:outline-none ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-900'
                      : 'bg-[#181818] border-[#333333] text-white'
                  }`}
                >
                  <option value="blend">🌐 Multi-Model Blend (ECMWF + GFS + ICON + GEM)</option>
                  <option value="ecmwf">🇪🇺 ECMWF IFS-HRES (0.1° High Precision)</option>
                  <option value="gfs">🇺🇸 NOAA GFS (0.25° Global Forecast System)</option>
                  <option value="icon">🇩🇪 DWD ICON (Global Non-Hydrostatic)</option>
                </select>
              </div>

              {/* Live Thought Process Visibility Toggle */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-800">
                <div>
                  <div className="font-semibold text-xs">Show Synoptic Thought Chain</div>
                  <div className="text-[10px] text-slate-400">Display reasoning steps in chat</div>
                </div>
                <button
                  onClick={onToggleThoughtProcess}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                    showThoughtProcess ? 'bg-amber-500' : isLight ? 'bg-slate-300' : 'bg-slate-700'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      showThoughtProcess ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
