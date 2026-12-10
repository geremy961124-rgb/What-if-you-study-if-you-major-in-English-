import React from 'react';
import { BookOpen, Brain, Coffee, Users, Volume2, VolumeX, Pause } from 'lucide-react';
import { PlayerStats, StatDelta, StatKey } from '@/types/game';

interface HudBarProps {
  week: number;
  maxWeeks: number;
  stats: PlayerStats;
  lastDelta: StatDelta | null;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
}

const STAT_META: {
  key: StatKey;
  label: string;
  short: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { key: 'gpa', label: 'GPA 績點', short: 'GPA', icon: BookOpen },
  { key: 'sanity', label: '理智值', short: 'SAN', icon: Brain },
  { key: 'stamina', label: '肝指數', short: 'HP', icon: Coffee },
  { key: 'social', label: '存在感', short: 'SOC', icon: Users },
];

export const HudBar: React.FC<HudBarProps> = ({
  week,
  maxWeeks,
  stats,
  lastDelta,
  muted,
  onToggleMute,
  onPause,
}) => {
  return (
    <header className="w-full max-w-4xl mx-auto px-4 pt-3 pb-2 select-none">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#181D2B]/95 border border-slate-700/70 rounded-xl px-4 py-2.5 shadow-lg">
        {/* Week progress indicator */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-slate-400 tracking-wide">
              學期進度
            </span>
            <div className="flex items-baseline gap-1 font-mono tabular-nums">
              <span className="text-lg font-bold text-amber-400">
                W{String(week).padStart(2, '0')}
              </span>
              <span className="text-xs text-slate-400">/ {maxWeeks}</span>
            </div>
          </div>
          <div className="hidden sm:block w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-200"
              style={{ width: `${Math.min(100, (week / maxWeeks) * 100)}%` }}
            />
          </div>
        </div>

        {/* 4 Core Meters with explicit text + icon + bar (no hue-only) */}
        <div className="grid grid-cols-4 gap-2 sm:gap-4 flex-1 max-w-xl">
          {STAT_META.map(({ key, label, icon: Icon }) => {
            const val = stats[key];
            const delta = lastDelta?.[key];
            const isDanger = val <= 20;
            const barColor = isDanger
              ? 'bg-rose-500'
              : val >= 75
              ? 'bg-emerald-400'
              : 'bg-amber-400';

            return (
              <div key={key} className="relative flex flex-col gap-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs">
                  <span className="flex items-center gap-1 text-slate-300 truncate">
                    <Icon className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span className="hidden md:inline truncate">{label}</span>
                  </span>
                  <span
                    className={`font-mono tabular-nums font-bold ${
                      isDanger ? 'text-rose-400' : 'text-slate-100'
                    }`}
                  >
                    {val}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${barColor} transition-all duration-200`}
                    style={{ width: `${val}%` }}
                  />
                </div>
                {delta !== undefined && delta !== 0 && (
                  <span
                    key={`${week}-${key}-${delta}`}
                    className={`animate-delta-float pointer-events-none absolute -bottom-4 right-0 font-mono tabular-nums text-[11px] font-bold ${
                      delta > 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? '開啟音效' : '靜音'}
            aria-label={muted ? '開啟音效' : '靜音'}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onPause}
            title="暫停與選課圖鑑 (Esc)"
            aria-label="暫停遊戲"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">暫停</span>
          </button>
        </div>
      </div>
    </header>
  );
};
