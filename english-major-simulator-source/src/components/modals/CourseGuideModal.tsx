import React from 'react';
import { X, BookOpen, ScrollText, Sparkles } from 'lucide-react';
import { COURSE_PILLARS, CoursePillarIcon, TEAM_CREDITS } from '@/data/courseGuide';

interface CourseGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const PILLAR_ICONS: Record<CoursePillarIcon, React.FC<{ className?: string }>> = {
  westernLit: ScrollText,
  introLit: BookOpen,
  phonetics: Sparkles,
};

export const CourseGuideModal: React.FC<CourseGuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#FAF7F0] text-slate-900 rounded-2xl border border-slate-300 shadow-2xl p-6 sm:p-8 animate-card-enter">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-amber-700 tracking-wide">
              新生防焦慮手冊 · 課程真相圖鑑
            </p>
            <h2
              id="guide-modal-title"
              className="text-2xl font-bold text-slate-900 mt-1"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              英語系到底都在學什麼？
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉圖鑑"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {COURSE_PILLARS.map(({ icon, title, myth, reality }) => {
            const Icon = PILLAR_ICONS[icon];
            return (
              <div
                key={title}
                className="p-4 rounded-xl bg-white border border-slate-200/90 space-y-2"
              >
                <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base">
                  <Icon className="w-4 h-4 text-amber-600 shrink-0" />
                  <h3>{title}</h3>
                </div>
                <p className="text-xs text-rose-700 font-medium">
                  迷思：{myth}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  真相：{reality}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-600 leading-relaxed">
            <p className="font-bold text-slate-800">{TEAM_CREDITS.department}</p>
            <p className="mt-0.5">{TEAM_CREDITS.members}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            我懂了，返回遊戲
          </button>
        </div>
      </div>
    </div>
  );
};
