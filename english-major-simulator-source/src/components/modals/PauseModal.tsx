import React from 'react';
import { Play, RotateCcw, BookOpen, Home } from 'lucide-react';

interface PauseModalProps {
  open: boolean;
  week: number;
  onResume: () => void;
  onRestart: () => void;
  onOpenGuide: () => void;
  onQuitToTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  open,
  week,
  onResume,
  onRestart,
  onOpenGuide,
  onQuitToTitle,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="w-full max-w-sm bg-[#FAF7F0] text-slate-900 rounded-2xl border border-slate-300 shadow-2xl p-6 space-y-5 animate-card-enter">
        <div className="text-center space-y-1">
          <p className="text-xs font-mono text-amber-800 font-bold">
            PAUSE · WEEK {String(week).padStart(2, '0')}
          </p>
          <h2
            id="pause-title"
            className="text-2xl font-bold text-slate-900"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            下課十分鐘
          </h2>
          <p className="text-xs text-slate-500">
            喘口氣，去白沙湖邊喝口水再繼續上課。
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>繼續學期 (Esc)</span>
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>查看英語系課程圖鑑</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重新開始本學期</span>
          </button>

          <button
            type="button"
            onClick={onQuitToTitle}
            className="w-full py-2.5 px-4 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>返回主畫面</span>
          </button>
        </div>
      </div>
    </div>
  );
};
