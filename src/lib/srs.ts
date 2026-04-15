import { SRSCard, Progress } from '../types';
import { loadProgress, saveProgress } from './storage';

const DEFAULT_EASE_FACTOR = 2.5;
const MIN_EASE_FACTOR = 1.3;

export function createCard(phraseId: string): SRSCard {
  return {
    phraseId,
    repetition: 0,
    easeFactor: DEFAULT_EASE_FACTOR,
    interval: 0,
    nextReview: Date.now(), // due immediately
    lastReviewed: undefined,
  };
}

// SM-2 algorithm core
// quality: 0 = complete blackout, 5 = perfect response
export function reviewCard(card: SRSCard, quality: 0 | 1 | 2 | 3 | 4 | 5): SRSCard {
  const pass = quality >= 3;

  let { repetition, easeFactor, interval } = card;

  if (pass) {
    if (repetition === 0) {
      interval = 1;
    } else if (repetition === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetition += 1;
  } else {
    // Failed: reset repetition, review again tomorrow
    repetition = 0;
    interval = 1;
  }

  // Update ease factor using SM-2 formula
  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  easeFactor = Math.max(MIN_EASE_FACTOR, easeFactor);

  const nextReview = Date.now() + interval * 24 * 60 * 60 * 1000;

  return {
    ...card,
    repetition,
    easeFactor,
    interval,
    nextReview,
    lastReviewed: Date.now(),
  };
}

// Get phrases due for review today
export function getDueCards(cards: Record<string, SRSCard>): SRSCard[] {
  const now = Date.now();
  return Object.values(cards)
    .filter(card => card.nextReview <= now)
    .sort((a, b) => a.nextReview - b.nextReview);
}

// Get or create an SRS card for a phrase
export function getOrCreateCard(phraseId: string): SRSCard {
  const progress = loadProgress();
  if (progress.srsCards[phraseId]) return progress.srsCards[phraseId];
  return createCard(phraseId);
}

// Record a review result and save
export function recordReview(phraseId: string, quality: 0 | 1 | 2 | 3 | 4 | 5): SRSCard {
  const progress = loadProgress();
  const existing = progress.srsCards[phraseId] ?? createCard(phraseId);
  const updated = reviewCard(existing, quality);

  const newProgress: Progress = {
    ...progress,
    srsCards: { ...progress.srsCards, [phraseId]: updated },
    quizResults: [
      ...progress.quizResults,
      {
        phraseId,
        correct: quality >= 3,
        timestamp: Date.now(),
        mode: 'flashcard',
      },
    ],
  };

  saveProgress(newProgress);
  return updated;
}

// Stats helpers
export function getAccuracyRate(results: Progress['quizResults'], windowMs = 7 * 24 * 60 * 60 * 1000): number {
  const since = Date.now() - windowMs;
  const recent = results.filter(r => r.timestamp >= since);
  if (recent.length === 0) return 0;
  const correct = recent.filter(r => r.correct).length;
  return correct / recent.length;
}

export function getMasteryLevel(card: SRSCard): 'new' | 'learning' | 'reviewing' | 'mastered' {
  if (card.repetition === 0) return 'new';
  if (card.interval < 7) return 'learning';
  if (card.interval < 21) return 'reviewing';
  return 'mastered';
}
