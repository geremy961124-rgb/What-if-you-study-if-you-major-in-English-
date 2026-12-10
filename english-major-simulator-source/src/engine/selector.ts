import { QUIZ_DOMAINS_BY_WEEK } from '@/constants/game';
import { GAME_EVENTS } from '@/data/events';
import { QUIZ_QUESTIONS } from '@/data/quizzes';
import { GameEvent, QuizQuestion } from '@/types/game';

export function pickEventForWeek(
  week: number,
  usedIds: ReadonlySet<string>,
  events: readonly GameEvent[] = GAME_EVENTS
): GameEvent {
  const candidates = events.filter(
    (e) => !usedIds.has(e.id) && week >= e.weekRange[0] && week <= e.weekRange[1]
  );
  const pool =
    candidates.length > 0
      ? candidates
      : events.filter((e) => !usedIds.has(e.id));
  const fallbackPool = pool.length > 0 ? pool : events;
  const idx = Math.floor(Math.random() * fallbackPool.length);
  return fallbackPool[idx];
}

export function pickQuizForWeek(
  week: number,
  usedQuizIds: ReadonlySet<string>,
  quizzes: readonly QuizQuestion[] = QUIZ_QUESTIONS
): QuizQuestion {
  const targetDomains = QUIZ_DOMAINS_BY_WEEK[week];
  const domainMatches = targetDomains
    ? quizzes.filter((q) => targetDomains.includes(q.domain) && !usedQuizIds.has(q.id))
    : [];
  const unused =
    domainMatches.length > 0
      ? domainMatches
      : quizzes.filter((q) => !usedQuizIds.has(q.id));
  const pool = unused.length > 0 ? unused : quizzes;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx];
}
