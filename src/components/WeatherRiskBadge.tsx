import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Info,
  ChevronDown,
  ChevronUp,
  Thermometer,
  CloudRain,
  Wind,
  Sun,
  Maximize2,
} from 'lucide-react';
import {
  MeteorologicalRiskLevel,
  RiskAssessmentDetails,
  ThemeMode,
} from '../types/weather';

interface WeatherRiskBadgeProps {
  assessment: RiskAssessmentDetails;
  theme?: ThemeMode;
  onOpenModal?: () => void;
  compact?: boolean;
}

const RISK_LEVELS: Array<{
  key: MeteorologicalRiskLevel;
  label: string;
  shortLabel: string;
  icon: string;
  color: string;
}> = [
  { key: 'normal', label: 'Normal', shortLabel: 'Normal', icon: '🟢', color: 'emerald' },
  { key: 'moderate', label: 'Moderate', shortLabel: 'Moderate', icon: '🟡', color: 'amber' },
  { key: 'risk', label: 'Risk', shortLabel: 'Risk', icon: '🟠', color: 'orange' },
  { key: 'very_risk', label: 'Very Risk', shortLabel: 'Very Risk', icon: '🔴', color: 'rose' },
];

export const WeatherRiskBadge: React.FC<WeatherRiskBadgeProps> = ({
  assessment,
  theme = 'light',
  onOpenModal,
  compact = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const isLight = theme === 'light';
  const { level, safetyScore, description, threats } = assessment;

  // Active status color configurations
  const statusColors = {
    normal: {
      badge: isLight
        ? 'bg-emerald-100/90 text-emerald-800 border-emerald-300'
        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      activeStep: isLight ? 'bg-emerald-600 text-white' : 'bg-emerald-500 text-white',
      accentBorder: isLight ? 'border-emerald-300' : 'border-emerald-500/30',
      cardBg: isLight ? 'bg-emerald-50/70 border-emerald-200/90' : 'bg-emerald-950/20 border-emerald-500/30',
      scoreColor: isLight ? 'text-emerald-700' : 'text-emerald-400',
    },
    moderate: {
      badge: isLight
        ? 'bg-amber-100/90 text-amber-900 border-amber-300'
        : 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      activeStep: isLight ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-amber-500 text-slate-950 font-bold',
      accentBorder: isLight ? 'border-amber-300' : 'border-amber-500/30',
      cardBg: isLight ? 'bg-amber-50/70 border-amber-200/90' : 'bg-amber-950/20 border-amber-500/30',
      scoreColor: isLight ? 'text-amber-700' : 'text-amber-400',
    },
    risk: {
      badge: isLight
        ? 'bg-orange-100/90 text-orange-950 border-orange-300'
        : 'bg-orange-500/20 text-orange-300 border-orange-500/40',
      activeStep: isLight ? 'bg-orange-600 text-white' : 'bg-orange-500 text-white',
      accentBorder: isLight ? 'border-orange-300' : 'border-orange-500/30',
      cardBg: isLight ? 'bg-orange-50/70 border-orange-200/90' : 'bg-orange-950/20 border-orange-500/30',
      scoreColor: isLight ? 'text-orange-700' : 'text-orange-400',
    },
    very_risk: {
      badge: isLight
        ? 'bg-rose-100/90 text-rose-950 border-rose-300'
        : 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      activeStep: isLight ? 'bg-rose-600 text-white' : 'bg-rose-500 text-white',
      accentBorder: isLight ? 'border-rose-300' : 'border-rose-500/30',
      cardBg: isLight ? 'bg-rose-50/70 border-rose-200/90' : 'bg-rose-950/20 border-rose-500/30',
      scoreColor: isLight ? 'text-rose-700' : 'text-rose-400',
    },
  }[level];

  const getRiskIcon = () => {
    switch (level) {
      case 'very_risk':
        return <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />;
      case 'risk':
        return <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />;
      case 'moderate':
        return <Info className="w-4 h-4 text-amber-600 shrink-0" />;
      case 'normal':
      default:
        return <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />;
    }
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shadow-2xs ${statusColors.badge}`}
        >
          {getRiskIcon()}
          <span>{assessment.badgeText}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border transition-all p-3 sm:p-3.5 mb-3 shadow-2xs ${statusColors.cardBg}`}
    >
      {/* Header Row: Threat Title, 4-tier step preview, and Expand/Pop-up trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-2xs ${statusColors.badge}`}
          >
            {getRiskIcon()}
            <span>{assessment.badgeText}</span>
          </div>

          <div
            className={`text-[11px] font-mono font-medium px-2 py-0.5 rounded-md ${
              isLight ? 'bg-white/80 text-slate-700' : 'bg-white/10 text-slate-300'
            }`}
          >
            Safety Index: <span className={`font-bold ${statusColors.scoreColor}`}>{safetyScore}/100</span>
          </div>
        </div>

        {/* 4-Step Risk Level Matrix Indicator (Multi-device friendly) */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          <div
            className={`flex items-center p-1 rounded-xl border text-[10px] font-semibold gap-1 ${
              isLight ? 'bg-white/90 border-slate-200' : 'bg-black/20 border-white/10'
            }`}
          >
            {RISK_LEVELS.map((item) => {
              const isActive = item.key === level;
              return (
                <div
                  key={item.key}
                  className={`px-2 py-0.5 rounded-lg transition-all text-center select-none ${
                    isActive
                      ? `${statusColors.activeStep} shadow-xs scale-105`
                      : isLight
                      ? 'text-slate-400'
                      : 'text-slate-500'
                  }`}
                  title={`${item.label} Risk Assessment`}
                >
                  <span className="hidden xs:inline mr-1">{item.icon}</span>
                  <span>{item.shortLabel}</span>
                </div>
              );
            })}
          </div>

          {/* Pop-up Inspector Modal Button */}
          {onOpenModal && (
            <button
              onClick={onOpenModal}
              title="Pop up full answer and threat details in dedicated window"
              className={`p-1.5 rounded-xl border text-xs font-medium flex items-center gap-1 transition-colors ${
                isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                  : 'bg-[#2f2f2f] hover:bg-[#3a3a3a] text-slate-200 border-[#424242]'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span className="hidden sm:inline text-[11px]">Pop-up</span>
            </button>
          )}

          {/* Toggle Accordion */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Collapse Threat Matrix' : 'Expand Threat Matrix'}
            className={`p-1.5 rounded-xl transition-colors ${
              isLight ? 'hover:bg-white/60 text-slate-600' : 'hover:bg-white/10 text-slate-300'
            }`}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Description */}
      <div
        className={`text-xs mt-2 leading-relaxed ${
          isLight ? 'text-slate-700' : 'text-slate-300'
        }`}
      >
        {description}
      </div>

      {/* Expandable 4-Axis Telemetry Matrix */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-2 animate-in fade-in duration-150">
          {/* Thermal */}
          <div
            className={`p-2 rounded-xl border text-xs ${
              isLight ? 'bg-white/80 border-slate-200' : 'bg-black/20 border-white/10'
            }`}
          >
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
              <Thermometer className="w-3.5 h-3.5 text-amber-500" />
              <span>Thermal</span>
            </div>
            <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
              {threats.thermal.desc}
            </div>
          </div>

          {/* Precipitation / Flood */}
          <div
            className={`p-2 rounded-xl border text-xs ${
              isLight ? 'bg-white/80 border-slate-200' : 'bg-black/20 border-white/10'
            }`}
          >
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
              <CloudRain className="w-3.5 h-3.5 text-cyan-500" />
              <span>Precip & Flood</span>
            </div>
            <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
              {threats.precipitation.desc}
            </div>
          </div>

          {/* Wind / Squall */}
          <div
            className={`p-2 rounded-xl border text-xs ${
              isLight ? 'bg-white/80 border-slate-200' : 'bg-black/20 border-white/10'
            }`}
          >
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
              <Wind className="w-3.5 h-3.5 text-blue-500" />
              <span>Surface Wind</span>
            </div>
            <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
              {threats.wind.desc}
            </div>
          </div>

          {/* UV / Clarity */}
          <div
            className={`p-2 rounded-xl border text-xs ${
              isLight ? 'bg-white/80 border-slate-200' : 'bg-black/20 border-white/10'
            }`}
          >
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
              <Sun className="w-3.5 h-3.5 text-orange-500" />
              <span>Solar & Visibility</span>
            </div>
            <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
              {threats.visibilityUv.desc}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
