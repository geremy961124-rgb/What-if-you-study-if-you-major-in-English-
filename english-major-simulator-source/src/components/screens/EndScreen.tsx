import React from 'react';
import { RotateCcw, BookOpen, Home, Trophy, AlertTriangle } from 'lucide-react';
import { CreatureArtwork } from '@/components/artwork/CreatureArtwork';
import { EndingInfo, PlayerStats } from '@/types/game';

interface EndScreenProps {
  ending: EndingInfo;
  weekReached: number;
  stats: PlayerStats;
  traits: string[];
  quizzesCorrect: number;
  quizzesTotal: number;
  onRestart: () => void;
  onBackToTitle: () => void;
  onOpenGuide: () => void;
}

export const EndScreen: React.FC<EndScreenProps> = ({
  ending,
  weekReached,
  stats,
  traits,
  quizzesCorrect,
  quizzesTotal,
  onRestart,
  onBackToTitle,
  onOpenGuide,
}) => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-[#111520]">
      <div className="w-full max-w-2xl bg-[#FAF7F0] text-slate-900 rounded-2xl border border-slate-300 shadow-2xl overflow-hidden animate-card-enter">
        {/* Top banner */}
        <div
          className={`px-6 py-4 flex items-center justify-between text-xs font-bold tracking-wide ${
            ending.isVictory
              ? 'bg-emerald-900 text-emerald-100'
              : 'bg-rose-950 text-rose-100'
          }`}
        >
          <span className="flex items-center gap-2">
            {ending.isVictory ? (
              <Trophy className="w-4 h-4 text-amber-300" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-300" />
            )}
            <span>{ending.badgeText}</span>
          </span>
          <span className="font-mono tabular-nums">
            存活週數：W{String(weekReached).padStart(2, '0')} / 16
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Portrait & Ending Headline */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="shrink-0 bg-white border border-slate-200 rounded-2xl p-4">
              <CreatureArtwork
                character={ending.character}
                mood={ending.isVictory ? 'happy' : 'stressed'}
                className="w-28 h-28"
              />
            </div>

            <div className="text-center sm:text-left space-y-2">
              <h2
                className="text-2xl sm:text-3xl font-black text-slate-900 text-balance"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {ending.title}
              </h2>
              <p className="text-sm font-semibold text-amber-800">
                {ending.subtitle}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {ending.description}
              </p>
            </div>
          </div>

          {/* 4 Stats Readout */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white border border-slate-200 rounded-xl p-4">
            {[
              { label: 'GPA 績點', val: stats.gpa },
              { label: '理智 SAN', val: stats.sanity },
              { label: '體力肝值', val: stats.stamina },
              { label: '社交存在感', val: stats.social },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <div className="text-xs text-slate-500">{item.label}</div>
                <div
                  className={`text-2xl font-mono tabular-nums font-bold mt-0.5 ${
                    item.val <= 0 ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {item.val}
                </div>
              </div>
            ))}
          </div>

          {/* Traits & Quiz record as clean unboxed metadata */}
          <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-slate-800">小考表現：</span>
            <span className="font-mono tabular-nums">
              {quizzesCorrect}/{quizzesTotal} 題答對
            </span>
            {traits.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-slate-800">學期稱號：</span>
                <span>{traits.join(' · ')}</span>
              </>
            )}
          </div>

          {/* Freshman Anti-Anxiety Takeaway */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
            <div className="text-xs font-bold text-amber-900">
              給想讀英語系的學弟妹（選系防焦慮筆記）
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              {ending.freshmanAdvice}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onRestart}
              className="flex-1 min-w-[160px] py-3 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>再玩一學期</span>
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>課程圖鑑</span>
            </button>

            <button
              type="button"
              onClick={onBackToTitle}
              className="py-3 px-4 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 font-medium text-sm flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>回主畫面</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
