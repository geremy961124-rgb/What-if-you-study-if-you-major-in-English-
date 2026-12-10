import React, { useEffect } from 'react';
import { Play, GraduationCap, BookOpen, Volume2, VolumeX } from 'lucide-react';
import { CreatureArtwork } from '@/components/artwork/CreatureArtwork';

interface TitleScreenProps {
  onStartSurvival: () => void;
  onStartPractice: () => void;
  onStartClassroom3D: () => void;
  onOpenGuide: () => void;
  muted: boolean;
  onToggleMute: () => void;
  disabled?: boolean;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartSurvival,
  onStartPractice,
  onStartClassroom3D,
  onOpenGuide,
  muted,
  onToggleMute,
  disabled = false,
}) => {
  useEffect(() => {
    if (disabled) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'BUTTON') {
          e.preventDefault();
          onStartSurvival();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStartSurvival, disabled]);

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-[#111520] text-slate-100">
      {/* Atmospheric subtle desk-grid & spotlight backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 35%, rgba(245, 158, 11, 0.16), transparent 60%), linear-gradient(to right, rgba(148, 163, 184, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.06) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 48px 48px, 48px 48px',
        }}
      />

      {/* Minimal top utility strip */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pt-5 flex items-center justify-between text-xs text-slate-400">
        <span className="tracking-wide">
          國立彰化師範大學 · 文學院 · 英語學系 第11組
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onStartClassroom3D}
            title="進入隱藏 3D 教室小遊戲"
            aria-label="進入隱藏 3D 教室小遊戲"
            className="w-8 h-8 rounded-full bg-rose-600/90 hover:bg-rose-500 active:scale-95 text-white font-black text-base leading-none flex items-center justify-center border border-rose-300/70 shadow-md shadow-rose-900/40 transition-all cursor-pointer"
          >
            !
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? '開啟音效' : '靜音'}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{muted ? '音效已關' : '音效已開'}</span>
          </button>
        </div>
      </div>

      {/* Main focal centerpiece */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: Title lockup + actions */}
          <div className="lg:col-span-7 flex flex-col items-start text-left space-y-6">
            {/* Bespoke inline SVG title emblem */}
            <div className="space-y-2">
              <svg
                viewBox="0 0 360 44"
                className="w-64 sm:w-80 h-auto overflow-visible"
                aria-hidden="true"
              >
                <rect x="0" y="6" width="38" height="32" rx="6" fill="#F59E0B" />
                <text
                  x="19"
                  y="28"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="800"
                  fill="#111520"
                  fontFamily="serif"
                >
                  ENG
                </text>
                <text
                  x="50"
                  y="20"
                  fontSize="12"
                  fontWeight="600"
                  fill="#FBBF24"
                  letterSpacing="1.5"
                >
                  DEPARTMENT SIMULATOR
                </text>
                <text
                  x="50"
                  y="36"
                  fontSize="11"
                  fill="#94A3B8"
                  fontFamily="serif"
                  fontStyle="italic"
                >
                  What if you study, if you major in English?
                </text>
              </svg>

              <h1
                className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.1] text-balance"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                英語系模擬器
              </h1>
            </div>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              「讀英語系不就是每天背單字嗎？」——才怪！在這裡，你將化身剛踏入文學院的「彰師英語小生物」，挺過
              16 週的西洋文學悲劇、文學作品導讀與 IPA 音標地獄，在爆笑與自嘲中放下選課焦慮。
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartSurvival}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-bold text-base shadow-lg shadow-amber-500/15 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>開始學期模擬 (16週)</span>
              </button>

              <button
                type="button"
                onClick={onStartPractice}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <GraduationCap className="w-4 h-4 text-amber-400" />
                <span>課程實戰練習</span>
              </button>

              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>選課圖鑑與製作團隊</span>
              </button>
            </div>
          </div>

          {/* Right: Interactive Hero Creature Showcase Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-xs bg-[#FAF7F0] text-slate-900 rounded-2xl p-6 shadow-2xl border-2 border-slate-200 rotate-1 hover:rotate-0 transition-transform duration-200">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 pb-3 border-b border-slate-200">
                <span>STUDENT ID · #S1541000</span>
                <span className="font-mono text-amber-700 font-bold">FRESHMAN</span>
              </div>

              <div className="py-5 flex flex-col items-center">
                <div className="animate-float-slow">
                  <CreatureArtwork
                    character="freshman_creature"
                    mood="normal"
                    className="w-36 h-36"
                  />
                </div>
                <p className="mt-3 text-base font-bold text-slate-900">
                  彰師英語小生物（準新生）
                </p>
                <p className="text-xs text-slate-500 mt-1 text-center leading-relaxed">
                  攜帶物品：厚重牛津字典 ×1、冰美式 ×2、對早八的敬畏之心
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 grid grid-cols-4 gap-2 text-center text-[11px] font-mono tabular-nums text-slate-600">
                <div>
                  <div className="font-bold text-slate-900">60</div>
                  <div>GPA</div>
                </div>
                <div>
                  <div className="font-bold text-slate-900">65</div>
                  <div>理智</div>
                </div>
                <div>
                  <div className="font-bold text-slate-900">70</div>
                  <div>體力</div>
                </div>
                <div>
                  <div className="font-bold text-slate-900">60</div>
                  <div>社交</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Single flat control-hint line */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-5 text-center text-xs text-slate-400">
        點擊選項或按 1 · 2 · 3 選擇　·　Enter / Space 開始與前進　·　Esc 暫停與查看選課指南
      </footer>
    </div>
  );
};
