import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Delete,
  GraduationCap,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { CreatureArtwork } from '@/components/artwork/CreatureArtwork';
import { IPA_QUICK_SYMBOLS, STAT_KEYS, STAT_LABELS } from '@/constants/game';
import { checkTextQuizAnswer, isNonEmptyQuizInput } from '@/engine/quizValidator';
import { QuizQuestion } from '@/types/game';

interface QuizCardProps {
  quiz: QuizQuestion;
  modeLabel?: string;
  onAnswer: (isCorrect: boolean) => void;
  onContinue: () => void;
  continueLabel?: string;
  disabled?: boolean;
  showStatEffects?: boolean;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  quiz,
  modeLabel = '教授突襲小考',
  onAnswer,
  onContinue,
  continueLabel = '繼續學期',
  disabled = false,
  showStatEffects = true,
}) => {
  const isTranscription = quiz.questionType === 'transcription';
  const isFillInBlank = quiz.questionType === 'fill_in_blank';
  const isTextInput = isTranscription || isFillInBlank;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [submittedCorrect, setSubmittedCorrect] = useState<boolean | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const options = quiz.options ?? [];
  const selectedOpt = options.find((o) => o.id === selectedId) ?? null;

  const isAnswered = isTextInput ? submittedCorrect !== null : selectedOpt !== null;
  const isCorrect = isTextInput ? Boolean(submittedCorrect) : Boolean(selectedOpt?.isCorrect);

  useEffect(() => {
    setSelectedId(null);
    setTextInput('');
    setSubmittedCorrect(null);
  }, [quiz.id]);

  const handleSelectOption = useCallback(
    (optId: string, correct: boolean) => {
      if (isAnswered) return;
      setSelectedId(optId);
      onAnswer(correct);
    },
    [isAnswered, onAnswer]
  );

  const handleSubmitText = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isAnswered || !isNonEmptyQuizInput(quiz, textInput)) return;
    const correct = checkTextQuizAnswer(quiz, textInput);
    setSubmittedCorrect(correct);
    onAnswer(correct);
  };

  const insertSymbol = (sym: string) => {
    if (isAnswered) return;
    const el = inputRef.current;
    if (el && typeof el.selectionStart === 'number' && typeof el.selectionEnd === 'number') {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = textInput.slice(0, start) + sym + textInput.slice(end);
      setTextInput(next);
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start + sym.length, start + sym.length);
      });
    } else {
      setTextInput((prev) => prev + sym);
    }
  };

  const handleBackspace = () => {
    if (isAnswered || !textInput) return;
    setTextInput((prev) => Array.from(prev).slice(0, -1).join(''));
    inputRef.current?.focus();
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAnswered) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onContinue();
        }
        return;
      }

      if (isTextInput) return;

      const keyMap: Record<string, number> = {
        '1': 0,
        '2': 1,
        '3': 2,
        '4': 3,
        a: 0,
        A: 0,
        b: 1,
        B: 1,
        c: 2,
        C: 2,
        d: 3,
        D: 3,
      };
      const idx = keyMap[e.key];
      if (idx !== undefined && options[idx]) {
        e.preventDefault();
        handleSelectOption(options[idx].id, options[idx].isCorrect);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, isAnswered, isTextInput, options, onContinue, handleSelectOption]);

  const activeEffects = isCorrect ? quiz.rewardEffects : quiz.penaltyEffects;

  return (
    <div className="w-full max-w-xl mx-auto px-4">
      <article
        key={quiz.id}
        className="animate-card-enter bg-[#FAF7F0] text-slate-900 rounded-2xl border-2 border-amber-400/80 shadow-2xl overflow-hidden"
      >
        {/* Header bar */}
        <div className="px-6 pt-4 pb-3 bg-amber-50 border-b border-amber-200/80 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-bold text-amber-900 min-w-0 truncate">
            <GraduationCap className="w-4 h-4 text-amber-700 shrink-0" />
            <span className="shrink-0">{modeLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{quiz.domain}</span>
          </div>
          <span className="text-slate-500 shrink-0">{quiz.professor}</span>
        </div>

        {/* Question */}
        <div className="px-6 py-5 flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="shrink-0 bg-white border border-slate-200 rounded-xl p-2.5">
            <CreatureArtwork
              character={quiz.character}
              mood={isAnswered ? (isCorrect ? 'happy' : 'stressed') : 'normal'}
              className="w-24 h-24"
            />
          </div>
          <div className="flex-1 min-w-0 text-center sm:text-left">
            <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed [overflow-wrap:anywhere]">
              {quiz.prompt}
            </p>
            <div className="mt-2.5 px-3 py-2 rounded-lg bg-slate-900 text-amber-300 font-mono text-xs sm:text-sm [overflow-wrap:anywhere]">
              {quiz.englishSnippet}
            </div>
          </div>
        </div>

        {/* Body: Either Multiple Choice OR Text Input (Transcription / Fill-in-blank) */}
        {!isTextInput ? (
          <div className="px-6 pb-5 space-y-2.5">
            {options.map((opt, idx) => {
              let btnStyle =
                'bg-white hover:bg-amber-50 border-slate-200 hover:border-amber-400 text-slate-800';
              if (isAnswered) {
                if (opt.isCorrect) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                } else if (opt.id === selectedId && !opt.isCorrect) {
                  btnStyle = 'bg-rose-50 border-rose-500 text-rose-950';
                } else {
                  btnStyle = 'bg-slate-100 border-slate-200 text-slate-400';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(opt.id, opt.isCorrect)}
                  className={`w-full min-h-[46px] text-left px-4 py-2.5 rounded-xl border transition-all duration-150 flex items-center justify-between gap-3 ${btnStyle} ${
                    !isAnswered ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs font-bold opacity-60 mt-0.5 shrink-0">
                      {idx + 1}.
                    </span>
                    <span className="text-sm leading-snug">{opt.label}</span>
                  </div>
                  {isAnswered && opt.isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                  {isAnswered && opt.id === selectedId && !opt.isCorrect && (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleSubmitText} className="px-6 pb-5 space-y-3">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={textInput}
                disabled={isAnswered}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={
                  isTranscription
                    ? '點選下方符號或輸入 IPA，例如 /ʃɪp/'
                    : '請輸入正確的英文單字或片語...'
                }
                aria-label={isTranscription ? 'IPA 音標輸入欄' : '英文填空輸入欄'}
                className={`flex-1 px-4 py-2.5 rounded-xl border font-mono text-base tracking-wide bg-white focus:outline-none focus:ring-2 ${
                  isAnswered
                    ? isCorrect
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : 'border-rose-500 bg-rose-50 text-rose-950'
                    : 'border-slate-300 text-slate-900 focus:ring-amber-400 focus:border-amber-500'
                }`}
              />
              {!isAnswered && (
                <button
                  type="submit"
                  disabled={!isNonEmptyQuizInput(quiz, textInput)}
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  送出
                </button>
              )}
            </div>

            {!isAnswered && isTranscription && (
              <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>IPA 符號快速鍵（斜線 / 可省略）</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleBackspace}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    >
                      <Delete className="w-3 h-3" />
                      <span>退格</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTextInput('');
                        inputRef.current?.focus();
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>清空</span>
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {IPA_QUICK_SYMBOLS.map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => insertSymbol(sym)}
                      className="min-w-[34px] h-8 px-2 rounded-lg bg-slate-100 hover:bg-amber-100 border border-slate-200 hover:border-amber-400 font-mono text-sm font-semibold text-slate-800 transition-colors cursor-pointer"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isAnswered && quiz.displayAnswer && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm">
                <span className="text-slate-600 font-medium">
                  {isTranscription ? '教師參考答案 (General American IPA)' : '參考答案'}
                </span>
                <span className="font-mono font-bold text-base text-emerald-700 [overflow-wrap:anywhere]">
                  {quiz.displayAnswer}
                </span>
              </div>
            )}
          </form>
        )}

        {/* Feedback & Explanation */}
        {isAnswered && (
          <div className="px-6 pb-6 pt-3 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className={isCorrect ? 'text-emerald-700' : 'text-rose-700'}>
                {isCorrect ? '教授點頭稱讚：答對了！' : '教授微笑提醒：這題很常考錯喔！'}
              </span>
              {showStatEffects && (
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  {STAT_KEYS.map((k) => {
                    const v = activeEffects[k];
                    if (!v) return null;
                    return (
                      <span key={k} className={v > 0 ? 'text-emerald-700' : 'text-rose-700'}>
                        {STAT_LABELS[k]} {v > 0 ? `+${v}` : v}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{quiz.explanation}</p>

            <button
              type="button"
              onClick={onContinue}
              className="w-full py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>{continueLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </article>
    </div>
  );
};
