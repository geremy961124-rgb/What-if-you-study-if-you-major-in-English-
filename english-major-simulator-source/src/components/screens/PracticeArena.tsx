import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { QuizCard } from '@/components/game/QuizCard';
import { QUIZ_QUESTIONS } from '@/data/quizzes';
import { QuizDomain } from '@/types/game';

interface PracticeArenaProps {
  onBackToTitle: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onPlaySound: (type: 'success' | 'fail' | 'flip') => void;
}

type FilterDomain = 'ALL' | QuizDomain;

type SubFilter = 'ALL' | 'multiple_choice' | 'written';

const FILTERS: { key: FilterDomain; label: string }[] = [
  { key: 'ALL', label: '全部科目' },
  { key: '文學作品導讀 Introduction to Literature', label: '文學作品導讀' },
  { key: '西洋文學概論 Introduction to Western Literature', label: '西洋文學概論' },
  { key: '英語語音學 English Phonetics', label: '英語語音學' },
];

export const PracticeArena: React.FC<PracticeArenaProps> = ({
  onBackToTitle,
  muted,
  onToggleMute,
  onPlaySound,
}) => {
  const [filter, setFilter] = useState<FilterDomain>('ALL');
  const [subFilter, setSubFilter] = useState<SubFilter>('ALL');
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const hasSubParts =
    filter === '英語語音學 English Phonetics' ||
    filter === '文學作品導讀 Introduction to Literature' ||
    filter === '西洋文學概論 Introduction to Western Literature';

  const filteredQuestions = useMemo(() => {
    const base =
      filter === 'ALL'
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((q) => q.domain === filter);

    if (hasSubParts && subFilter !== 'ALL') {
      if (subFilter === 'multiple_choice') {
        return base.filter((q) => (q.questionType ?? 'multiple_choice') === 'multiple_choice');
      }
      return base.filter(
        (q) => q.questionType === 'transcription' || q.questionType === 'fill_in_blank'
      );
    }
    return base;
  }, [filter, subFilter, hasSubParts]);

  const domainCounts = useMemo(() => {
    const base =
      filter === 'ALL'
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((q) => q.domain === filter);
    const mc = base.filter((q) => (q.questionType ?? 'multiple_choice') === 'multiple_choice');
    const written = base.filter(
      (q) => q.questionType === 'transcription' || q.questionType === 'fill_in_blank'
    );
    return { all: base.length, mc: mc.length, written: written.length };
  }, [filter]);

  const currentQuiz = filteredQuestions[index] ?? null;

  const handleFilterChange = (nextFilter: FilterDomain) => {
    setFilter(nextFilter);
    setSubFilter('ALL');
    setIndex(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setFinished(false);
    onPlaySound('flip');
  };

  const handleSubFilterChange = (nextSub: SubFilter) => {
    setSubFilter(nextSub);
    setIndex(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setFinished(false);
    onPlaySound('flip');
  };

  const handleAnswer = (isCorrect: boolean) => {
    setAnsweredCount((c) => c + 1);
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      onPlaySound('success');
    } else {
      onPlaySound('fail');
    }
  };

  const handleContinue = () => {
    onPlaySound('flip');
    if (index + 1 >= filteredQuestions.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  const handleRestartSet = () => {
    setIndex(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setFinished(false);
    onPlaySound('flip');
  };

  const writtenPartLabel =
    filter === '英語語音學 English Phonetics'
      ? `Part II 音標填空 (${domainCounts.written}題)`
      : `Part 2 填空題 (${domainCounts.written}題)`;

  const mcPartLabel =
    filter === '英語語音學 English Phonetics'
      ? `Part I 選擇題 (${domainCounts.mc}題)`
      : `Part 1 選擇題 (${domainCounts.mc}題)`;

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#111520] text-slate-100">
      {/* Top Bar */}
      <header className="w-full max-w-5xl mx-auto px-4 pt-4 pb-2 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToTitle}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>回主畫面</span>
        </button>

        {/* Subject Filter Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto max-w-full">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => handleFilterChange(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === f.key
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono tabular-nums text-slate-300">
            答對 {correctCount}/{answeredCount}
          </span>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? '開啟音效' : '靜音'}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Part 1 / Part 2 sub-filter for multi-part subjects */}
      {hasSubParts && (
        <div className="w-full max-w-4xl mx-auto px-4 pt-1 flex justify-center">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-900/90 border border-slate-800 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => handleSubFilterChange('ALL')}
              className={`px-3 py-1 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                subFilter === 'ALL'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              全部題庫 ({domainCounts.all}題)
            </button>
            <button
              type="button"
              onClick={() => handleSubFilterChange('multiple_choice')}
              className={`px-3 py-1 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                subFilter === 'multiple_choice'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {mcPartLabel}
            </button>
            <button
              type="button"
              onClick={() => handleSubFilterChange('written')}
              className={`px-3 py-1 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                subFilter === 'written'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {writtenPartLabel}
            </button>
          </div>
        </div>
      )}

      {/* Main Practice Stage */}
      <main className="flex-1 flex flex-col items-center justify-center py-6">
        {!finished && currentQuiz ? (
          <div className="w-full space-y-3">
            <div className="text-center text-xs font-mono tabular-nums text-slate-400">
              題目 {index + 1} / {filteredQuestions.length}
            </div>
            <QuizCard
              quiz={currentQuiz}
              modeLabel="課程實戰練習"
              onAnswer={handleAnswer}
              onContinue={handleContinue}
              continueLabel={
                index + 1 >= filteredQuestions.length ? '查看練習總結' : '下一題'
              }
              showStatEffects={false}
            />
          </div>
        ) : (
          <div className="w-full max-w-md mx-auto px-4">
            <div className="bg-[#FAF7F0] text-slate-900 rounded-2xl border border-slate-300 shadow-2xl p-6 sm:p-8 text-center space-y-5 animate-card-enter">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2
                  className="text-2xl font-bold text-slate-900"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  課程練習完成！
                </h2>
                <p className="text-sm text-slate-600">
                  你在本回合答對了{' '}
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {correctCount} / {filteredQuestions.length}
                  </span>{' '}
                  題英語系必修知識。
                </p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-left">
                教授評語：只要掌握閱讀理解、音標規律與語境意識，英語系並沒有傳說中那麼遙不可及。準備好隨時去「學期生存模式」挑戰 16 週吧！
              </p>
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleRestartSet}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>再練一次</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToTitle}
                  className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  回主畫面
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
