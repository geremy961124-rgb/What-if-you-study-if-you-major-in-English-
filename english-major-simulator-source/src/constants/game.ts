import { PlayerStats, QuizDomain, StatKey } from '@/types/game';

export const MAX_WEEKS = 16;

export const STAT_MIN = 0;
export const STAT_MAX = 100;

export const INITIAL_STATS: PlayerStats = {
  gpa: 60,
  sanity: 65,
  stamina: 70,
  social: 60,
};

export const STAT_KEYS: readonly StatKey[] = ['gpa', 'sanity', 'stamina', 'social'];

export const STAT_LABELS: Record<StatKey, string> = {
  gpa: 'GPA',
  sanity: '理智',
  stamina: '體力',
  social: '存在感',
};

/** 觸發教授突襲小考的週次 */
export const QUIZ_WEEKS: ReadonlySet<number> = new Set([4, 8, 12, 16]);

/** 各小考週次對應的科目範圍 */
export const QUIZ_DOMAINS_BY_WEEK: Readonly<Record<number, readonly QuizDomain[]>> = {
  4: ['英語語音學 English Phonetics'],
  8: ['文學作品導讀 Introduction to Literature'],
  12: ['西洋文學概論 Introduction to Western Literature'],
  16: [
    '英語語音學 English Phonetics',
    '文學作品導讀 Introduction to Literature',
    '西洋文學概論 Introduction to Western Literature',
  ],
};

/** 音標轉寫題使用的 IPA 快速鍵符號 */
export const IPA_QUICK_SYMBOLS: readonly string[] = [
  '/',
  'ˈ',
  'ˌ',
  'ː',
  'ʃ',
  'ʒ',
  'θ',
  'ð',
  'ŋ',
  'tʃ',
  'dʒ',
  'ɪ',
  'ɛ',
  'æ',
  'ɑ',
  'ʌ',
  'ɔ',
  'ʊ',
  'ə',
  'ɝ',
  'ɚ',
  'i',
  'e',
  'a',
  'o',
  'u',
  'p',
  'b',
  't',
  'd',
  'k',
  'g',
  'f',
  'v',
  's',
  'm',
  'n',
  'l',
  'r',
  'w',
  'h',
];
