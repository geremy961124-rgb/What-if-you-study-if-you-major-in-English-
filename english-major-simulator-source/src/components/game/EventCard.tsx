import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CreatureArtwork } from '@/components/artwork/CreatureArtwork';
import { STAT_KEYS, STAT_LABELS } from '@/constants/game';
import { getPlayerMood } from '@/engine/stats';
import { ChoiceOption, GameEvent, PlayerStats } from '@/types/game';

interface EventCardProps {
  event: GameEvent;
  stats: PlayerStats;
  onChoose: (choice: ChoiceOption) => void;
  onAdvance: () => void;
  selectedOutcome: ChoiceOption | null;
  disabled?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  stats,
  onChoose,
  onAdvance,
  selectedOutcome,
  disabled = false,
}) => {
  const [hoveredChoice, setHoveredChoice] = useState<ChoiceOption | null>(null);

  const avgMood = getPlayerMood(stats);

  useEffect(() => {
    setHoveredChoice(null);
  }, [event.id]);

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedOutcome) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onAdvance();
        }
        return;
      }

      if (e.key === '1' && event.choices[0]) {
        e.preventDefault();
        onChoose(event.choices[0]);
      } else if (e.key === '2' && event.choices[1]) {
        e.preventDefault();
        onChoose(event.choices[1]);
      } else if (e.key === '3' && event.choices[2]) {
        e.preventDefault();
        onChoose(event.choices[2]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [event, selectedOutcome, onChoose, onAdvance, disabled]);

  // Calculate subtle tilt angle when hovering choices
  const hoverIndex = hoveredChoice
    ? event.choices.findIndex((c) => c.id === hoveredChoice.id)
    : -1;
  const tiltDeg =
    hoverIndex === 0 ? -1.4 : hoverIndex === event.choices.length - 1 ? 1.4 : 0;

  return (
    <div className="w-full max-w-xl mx-auto px-4">
      <article
        key={event.id}
        className="animate-card-enter relative bg-[#FAF7F0] text-slate-900 rounded-2xl border border-slate-300 shadow-2xl overflow-hidden transition-transform duration-150"
        style={{
          transform: !selectedOutcome ? `rotate(${tiltDeg}deg)` : 'rotate(0deg)',
        }}
      >
        {/* Top clean metadata bar (no pills) */}
        <div className="px-6 pt-5 pb-3 border-b border-slate-200 flex items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 truncate">
            <span className="font-semibold text-amber-800">{event.domain}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{event.speaker}</span>
          </div>
          {hoveredChoice && !selectedOutcome && (
            <div className="flex items-center gap-2 shrink-0 text-[11px] font-medium text-slate-600">
              <span>影響預覽:</span>
              {STAT_KEYS.map((k) => {
                const eff = hoveredChoice.effects[k];
                if (!eff) return null;
                return (
                  <span key={k} className="inline-flex items-center gap-0.5">
                    <span>{STAT_LABELS[k]}</span>
                    <span
                      className={`inline-block w-2 h-2 rounded-full ${
                        Math.abs(eff) >= 12 ? 'scale-125' : ''
                      } ${eff > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                    />
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Character Portrait + Prompt */}
        <div className="px-6 py-5 flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="shrink-0 bg-slate-100 border border-slate-200 rounded-xl p-3 flex items-center justify-center">
            <CreatureArtwork
              character={event.character}
              mood={avgMood}
              className="w-24 h-24 sm:w-28 sm:h-28"
            />
          </div>

          <div className="flex-1 min-w-0 text-center sm:text-left">
            <h2
              className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug text-balance"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {event.title}
            </h2>
            {event.englishQuote && (
              <p className="mt-1.5 text-xs italic text-slate-500 font-serif">
                {event.englishQuote}
              </p>
            )}
            <p className="mt-3 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
              {event.prompt}
            </p>
          </div>
        </div>

        {/* Choices OR Outcome View */}
        {!selectedOutcome ? (
          <div className="px-6 pb-6 pt-1 space-y-2.5">
            {event.choices.map((choice, idx) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => onChoose(choice)}
                onMouseEnter={() => setHoveredChoice(choice)}
                onMouseLeave={() => setHoveredChoice(null)}
                onFocus={() => setHoveredChoice(choice)}
                onBlur={() => setHoveredChoice(null)}
                className="w-full min-h-[48px] text-left px-4 py-3 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-400 active:scale-[0.99] transition-all duration-150 flex items-center justify-between gap-3 group cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
              >
                <div className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold text-slate-400 group-hover:text-amber-700 mt-0.5 shrink-0">
                    {idx + 1}.
                  </span>
                  <span className="text-sm font-medium text-slate-800 group-hover:text-slate-950 leading-snug">
                    {choice.label}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-amber-600 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        ) : (
          <div className="px-6 pb-6 pt-2 space-y-4 border-t border-slate-200 bg-amber-50/50">
            <div className="flex items-start justify-between gap-3 pt-2">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 animate-stamp-pop">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>結果：{selectedOutcome.outcomeTag}</span>
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {selectedOutcome.outcomeText}
                </p>
              </div>
            </div>

            {/* Explicit numeric deltas */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums">
              {STAT_KEYS.map((k) => {
                const val = selectedOutcome.effects[k];
                if (!val) return null;
                return (
                  <span
                    key={k}
                    className={`font-bold ${
                      val > 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {STAT_LABELS[k]} {val > 0 ? `+${val}` : val}
                  </span>
                );
              })}
              {selectedOutcome.addTrait && (
                <span className="text-amber-800 font-sans font-semibold">
                  · 獲得稱號「{selectedOutcome.addTrait}」
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onAdvance}
              className="w-full py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <span>進入下一週</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </article>
    </div>
  );
};
