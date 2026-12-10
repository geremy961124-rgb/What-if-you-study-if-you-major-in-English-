import { QuizQuestion } from '@/types/game';

export function normalizeIpa(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/^\/+|\/+$/g, '')
    .replace(/\./g, '')
    .replace(/'/g, 'ˈ')
    .replace(/,/g, 'ˌ')
    .replace(/:/g, 'ː')
    .replace(/ɡ/g, 'g');
}

export function normalizeBlankText(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function isNonEmptyQuizInput(quiz: QuizQuestion, rawInput: string): boolean {
  const isTranscription = quiz.questionType === 'transcription';
  return isTranscription
    ? normalizeIpa(rawInput).length > 0
    : normalizeBlankText(rawInput).length > 0;
}

export function checkTextQuizAnswer(quiz: QuizQuestion, rawInput: string): boolean {
  const normalizer =
    quiz.questionType === 'transcription' ? normalizeIpa : normalizeBlankText;
  const normalizedUser = normalizer(rawInput);
  if (!normalizedUser) return false;
  const accepted = (quiz.acceptedAnswers ?? []).map((ans) => normalizer(ans));
  return accepted.includes(normalizedUser);
}
