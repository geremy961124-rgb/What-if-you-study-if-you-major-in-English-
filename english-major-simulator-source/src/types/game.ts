export type GamePhase =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'PRACTICE'
  | 'GAME_OVER'
  | 'CLASSROOM_3D';

export type StatKey = 'gpa' | 'sanity' | 'stamina' | 'social';

export interface PlayerStats {
  gpa: number;
  sanity: number;
  stamina: number;
  social: number;
}

export type StatDelta = Partial<Record<StatKey, number>>;

export type CharacterMood = 'normal' | 'stressed' | 'happy';

export type CharacterId =
  | 'freshman_creature'
  | 'shakespeare_ghost'
  | 'linguistics_prof'
  | 'translation_ta'
  | 'slacker_teammate'
  | 'coffee_spirit'
  | 'senior_mentor'
  | 'system_crash';

export type QuizDomain =
  | '西洋文學概論 Introduction to Western Literature'
  | '文學作品導讀 Introduction to Literature'
  | '英語語音學 English Phonetics';

export type CourseDomain = QuizDomain | '校園日常 Campus Life';

export interface ChoiceOption {
  id: string;
  label: string;
  shortHint?: string;
  effects: StatDelta;
  outcomeText: string;
  outcomeTag: string;
  addTrait?: string;
}

export interface GameEvent {
  id: string;
  weekRange: [number, number];
  domain: CourseDomain;
  speaker: string;
  character: CharacterId;
  title: string;
  prompt: string;
  englishQuote?: string;
  choices: ChoiceOption[];
}

export interface QuizOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export type QuizQuestionType = 'multiple_choice' | 'transcription' | 'fill_in_blank';

export interface QuizQuestion {
  id: string;
  domain: QuizDomain;
  questionType?: QuizQuestionType;
  character: CharacterId;
  professor: string;
  prompt: string;
  englishSnippet: string;
  options?: QuizOption[];
  acceptedAnswers?: string[];
  displayAnswer?: string;
  explanation: string;
  rewardEffects: StatDelta;
  penaltyEffects: StatDelta;
}

export interface EndingInfo {
  id: string;
  isVictory: boolean;
  badgeText: string;
  title: string;
  subtitle: string;
  description: string;
  freshmanAdvice: string;
  character: CharacterId;
}

export interface StatLogEntry {
  week: number;
  title: string;
  choiceLabel: string;
  delta: StatDelta;
}
