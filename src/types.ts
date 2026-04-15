// src/types.ts
export type PhraseCategory =
  | 'greetings'
  | 'numbers'
  | 'time'
  | 'food'
  | 'directions'
  | 'shopping'
  | 'emergencies'
  | 'grammar';

export type ContextTag =
  | 'gaming'
  | 'dating'
  | 'directions'
  | 'restaurant'
  | 'shopping'
  | 'emergencies';

export type Phrase = {
  id: string;              // stable slug, e.g. "greet_hello_formal"
  sv: string;              // Swedish text
  en: string;              // English translation
  ipa?: string;            // IPA pronunciation, e.g. "/heːj/"
  audio?: string;          // optional audio URL; if absent use TTS
  category: PhraseCategory;
  context?: ContextTag[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  notes?: string;
  source: string;
  verified: boolean;
};

export type ContextScenario = {
  id: ContextTag;
  name: string;
  description: string;
  icon: string;            // emoji icon
  color: string;           // CSS color for tile background
  phrases: Phrase[];
};

export type LessonPhrase = {
  phraseId: string;
  order: number;
};

export type Lesson = {
  day: number;
  title: string;
  description: string;
  phraseIds: string[];
  categories: PhraseCategory[];
};

export type SRSCard = {
  phraseId: string;
  repetition: number;       // number of successful reviews
  easeFactor: number;       // EF, starts at 2.5
  interval: number;         // days until next review
  nextReview: number;       // Unix timestamp ms
  lastReviewed?: number;    // Unix timestamp ms
};

export type QuizResult = {
  phraseId: string;
  correct: boolean;
  timestamp: number;
  mode: 'flashcard' | 'fill_blank' | 'listen_type';
};

export type StreakState = {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null; // "YYYY-MM-DD" or null
  graceDaysUsed: number;            // resets Monday
  lastGraceDay: string | null;      // "YYYY-MM-DD"
  weekStartDate: string | null;     // "YYYY-MM-DD" of current week's Monday
};

export type Progress = {
  totalXP: number;
  masteredPhrases: string[];   // phrase IDs where user consistently correct
  srsCards: Record<string, SRSCard>;
  quizResults: QuizResult[];
  streak: StreakState;
  completedLessons: number[];  // day numbers
  favorites: string[];         // phrase IDs
  lastOpened: number;          // timestamp
  version: number;             // for migration
};

export type ToastMessage = {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info' | 'xp';
  duration?: number;
};

export type AppSettings = {
  darkMode: boolean;
  ttsVoice: string | null;     // SpeechSynthesisVoice.name or null for default
  ttsSpeed: number;            // 0.6 to 1.5
  showIPA: boolean;
  autoPlayAudio: boolean;
};
