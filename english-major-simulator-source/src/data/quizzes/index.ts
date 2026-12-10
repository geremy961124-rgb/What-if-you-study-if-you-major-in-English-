import { QuizQuestion } from '@/types/game';
import { INTRO_LIT_QUIZZES } from './introLit';
import { PHONETICS_QUIZZES } from './phonetics';
import { WESTERN_LIT_QUIZZES } from './westernLit';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  ...WESTERN_LIT_QUIZZES,
  ...PHONETICS_QUIZZES,
  ...INTRO_LIT_QUIZZES,
];

export {
  INTRO_LIT_QUIZZES,
  PHONETICS_QUIZZES,
  WESTERN_LIT_QUIZZES,
};
