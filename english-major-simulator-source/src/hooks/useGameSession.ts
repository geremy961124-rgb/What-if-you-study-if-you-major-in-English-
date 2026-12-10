import { useCallback, useState } from 'react';
import { INITIAL_STATS, MAX_WEEKS, QUIZ_WEEKS } from '@/constants/game';
import { resolveEnding } from '@/data/endings';
import { pickEventForWeek, pickQuizForWeek } from '@/engine/selector';
import { applyDelta, isAnyStatDepleted } from '@/engine/stats';
import {
  ChoiceOption,
  EndingInfo,
  GameEvent,
  PlayerStats,
  QuizQuestion,
  StatDelta,
} from '@/types/game';
import { sound } from '@/utils/sound';

interface UseGameSessionOptions {
  onGameOver: () => void;
  onStartPlaying: () => void;
}

export function useGameSession({ onGameOver, onStartPlaying }: UseGameSessionOptions) {
  const [week, setWeek] = useState<number>(1);
  const [stats, setStats] = useState<PlayerStats>(INITIAL_STATS);
  const [lastDelta, setLastDelta] = useState<StatDelta | null>(null);
  const [traits, setTraits] = useState<string[]>([]);
  const [usedEventIds, setUsedEventIds] = useState<Set<string>>(new Set());
  const [usedQuizIds, setUsedQuizIds] = useState<Set<string>>(new Set());
  const [currentEvent, setCurrentEvent] = useState<GameEvent | null>(null);
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion | null>(null);
  const [selectedOutcome, setSelectedOutcome] = useState<ChoiceOption | null>(null);
  const [quizzesCorrect, setQuizzesCorrect] = useState(0);
  const [quizzesTotal, setQuizzesTotal] = useState(0);
  const [ending, setEnding] = useState<EndingInfo | null>(null);

  const startNewSemester = useCallback(() => {
    const firstEvent = pickEventForWeek(1, new Set());
    setStats({ ...INITIAL_STATS });
    setWeek(1);
    setLastDelta(null);
    setTraits([]);
    setUsedEventIds(new Set([firstEvent.id]));
    setUsedQuizIds(new Set());
    setCurrentEvent(firstEvent);
    setCurrentQuiz(null);
    setSelectedOutcome(null);
    setQuizzesCorrect(0);
    setQuizzesTotal(0);
    setEnding(null);
    onStartPlaying();
    sound.playCardFlip();
  }, [onStartPlaying]);

  const checkFailureOrFinish = useCallback(
    (nextStats: PlayerStats, nextWeek: number): boolean => {
      if (isAnyStatDepleted(nextStats)) {
        setEnding(resolveEnding(nextStats));
        onGameOver();
        sound.playFail();
        return true;
      }
      if (nextWeek > MAX_WEEKS) {
        setEnding(resolveEnding(nextStats));
        onGameOver();
        sound.playVictory();
        return true;
      }
      return false;
    },
    [onGameOver]
  );

  const handleChooseOption = useCallback(
    (choice: ChoiceOption) => {
      if (selectedOutcome) return;
      sound.playStamp();
      const nextStats = applyDelta(stats, choice.effects);
      setStats(nextStats);
      setLastDelta(choice.effects);
      setSelectedOutcome(choice);

      if (choice.addTrait && !traits.includes(choice.addTrait)) {
        setTraits((prev) => [...prev, choice.addTrait!]);
      }
    },
    [selectedOutcome, stats, traits]
  );

  const handleQuizAnswer = useCallback(
    (isCorrect: boolean) => {
      if (!currentQuiz) return;
      const delta = isCorrect
        ? currentQuiz.rewardEffects
        : currentQuiz.penaltyEffects;
      if (isCorrect) {
        sound.playSuccess();
        setQuizzesCorrect((c) => c + 1);
      } else {
        sound.playFail();
      }
      setQuizzesTotal((t) => t + 1);
      setStats(applyDelta(stats, delta));
      setLastDelta(delta);
    },
    [currentQuiz, stats]
  );

  const advanceTurn = useCallback(() => {
    if (checkFailureOrFinish(stats, week)) return;

    const nextWeek = week + 1;
    if (checkFailureOrFinish(stats, nextWeek)) return;

    sound.playCardFlip();
    setWeek(nextWeek);
    setSelectedOutcome(null);
    setLastDelta(null);

    if (QUIZ_WEEKS.has(nextWeek)) {
      const quiz = pickQuizForWeek(nextWeek, usedQuizIds);
      setUsedQuizIds((prev) => new Set(prev).add(quiz.id));
      setCurrentQuiz(quiz);
      setCurrentEvent(null);
    } else {
      const evt = pickEventForWeek(nextWeek, usedEventIds);
      setUsedEventIds((prev) => new Set(prev).add(evt.id));
      setCurrentEvent(evt);
      setCurrentQuiz(null);
    }
  }, [checkFailureOrFinish, stats, week, usedQuizIds, usedEventIds]);

  return {
    week,
    maxWeeks: MAX_WEEKS,
    stats,
    lastDelta,
    traits,
    currentEvent,
    currentQuiz,
    selectedOutcome,
    quizzesCorrect,
    quizzesTotal,
    ending,
    startNewSemester,
    handleChooseOption,
    handleQuizAnswer,
    advanceTurn,
  };
}
