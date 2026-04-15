import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadProgress } from '../lib/storage';
import { recordLessonComplete, getStreakStatus } from '../lib/streak';
import { getTodaysLesson } from '../data/curriculum';
import { getPhraseById } from '../data/phrases/index';
import PhraseCard from '../components/PhraseCard';
import QuizCard from '../components/QuizCard';
import StreakCounter from '../components/StreakCounter';
import { useToast } from '../components/Toast';
import { recordReview } from '../lib/srs';
import { Phrase, Progress, Lesson } from '../types';
import './routes.css';

type Stage = 'intro' | 'flashcards' | 'quiz' | 'recap';

interface FlashcardState {
  phraseId: string;
  known: boolean | null; // null = not yet judged
}

export default function MandatoryLesson() {
  const navigate = useNavigate();
  const { showXP, showSuccess } = useToast();

  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [phrases, setPhrases] = useState<Phrase[]>([]);

  const [stage, setStage] = useState<Stage>('intro');
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardStates, setFlashcardStates] = useState<FlashcardState[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPhrases, setQuizPhrases] = useState<Phrase[]>([]);

  const [learnedCount, setLearnedCount] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);

  useEffect(() => {
    const p = loadProgress();

    // Already done today → redirect home
    const status = getStreakStatus(p.streak);
    if (status === 'completed_today') {
      navigate('/', { replace: true });
      return;
    }

    setProgress(p);

    try {
      const l = getTodaysLesson(p.completedLessons);
      setLesson(l);

      const resolved = l.phraseIds
        .map((id) => getPhraseById(id))
        .filter((ph): ph is Phrase => ph !== undefined);
      setPhrases(resolved);
      setFlashcardStates(resolved.map((ph) => ({ phraseId: ph.id, known: null })));
    } catch (err) {
      console.error('Failed to load lesson:', err);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ------------------------------------------------------------------ */
  /* Helpers                                                              */
  /* ------------------------------------------------------------------ */

  const stageProgress = (): number => {
    const map: Record<Stage, number> = { intro: 0, flashcards: 25, quiz: 60, recap: 100 };
    return map[stage];
  };

  const currentFlashcard = phrases[flashcardIndex] ?? null;

  const markFlashcard = useCallback(
    (known: boolean) => {
      setFlashcardStates((prev) =>
        prev.map((s, i) => (i === flashcardIndex ? { ...s, known } : s))
      );
      recordReview(phrases[flashcardIndex].id, known ? 4 : 1);

      if (flashcardIndex + 1 < phrases.length) {
        setFlashcardIndex((i) => i + 1);
      } else {
        // Move to quiz stage for unknown phrases
        const unknownPhrases = phrases.filter(
          (ph, i) => flashcardStates[i]?.known === false || (i === flashcardIndex && !known)
        );
        // Merge with current marking
        const allStates = flashcardStates.map((s, i) =>
          i === flashcardIndex ? { ...s, known } : s
        );
        const toQuiz = phrases.filter((ph, i) => allStates[i]?.known === false);
        setQuizPhrases(toQuiz);
        setLearnedCount(phrases.length - toQuiz.length);
        setStage(toQuiz.length > 0 ? 'quiz' : 'recap');
        setQuizIndex(0);

        if (toQuiz.length === 0) {
          completeLesson(phrases.length);
        }
      }
    },
    [flashcardIndex, flashcardStates, phrases] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const handleQuizResult = useCallback(
    (phraseId: string, correct: boolean, quality: 0 | 1 | 2 | 3 | 4 | 5) => {
      recordReview(phraseId, quality);
    },
    []
  );

  const handleQuizNext = useCallback(() => {
    if (quizIndex + 1 < quizPhrases.length) {
      setQuizIndex((i) => i + 1);
    } else {
      completeLesson(learnedCount);
    }
  }, [quizIndex, quizPhrases.length, learnedCount]); // eslint-disable-line react-hooks/exhaustive-deps

  const completeLesson = useCallback(
    (learned: number) => {
      const updatedProgress = recordLessonComplete();
      const xp = updatedProgress.totalXP - progress.totalXP;
      setProgress(updatedProgress);
      setLearnedCount(learned);
      setXpEarned(Math.max(xp, 10));
      setStage('recap');
      showXP(Math.max(xp, 10));
    },
    [progress.totalXP, showXP]
  );

  /* ------------------------------------------------------------------ */
  /* Render helpers                                                       */
  /* ------------------------------------------------------------------ */

  function renderIntro() {
    if (!lesson) {
      return (
        <div className="lesson-intro">
          <div className="lesson-intro-icon">📚</div>
          <h1 className="lesson-intro-title">Loading lesson…</h1>
        </div>
      );
    }
    return (
      <div className="lesson-intro">
        <div className="lesson-intro-icon">📚</div>
        <h1 className="lesson-intro-title">{lesson.title}</h1>
        <p className="lesson-intro-desc">{lesson.description}</p>
        <div className="lesson-intro-stats">
          <div className="lesson-intro-stat">
            <span className="lesson-intro-stat-value">{phrases.length}</span>
            <span className="lesson-intro-stat-label">Phrases</span>
          </div>
          <div className="lesson-intro-stat">
            <span className="lesson-intro-stat-value">
              {lesson.categories.length}
            </span>
            <span className="lesson-intro-stat-label">Categories</span>
          </div>
          <div className="lesson-intro-stat">
            <span className="lesson-intro-stat-value">~{Math.ceil(phrases.length * 0.5)}m</span>
            <span className="lesson-intro-stat-label">Est. time</span>
          </div>
        </div>
        <button
          className="btn btn-primary btn-lg btn-full"
          onClick={() => setStage('flashcards')}
          aria-label="Begin lesson flashcards"
        >
          Begin Lesson →
        </button>
      </div>
    );
  }

  function renderFlashcards() {
    if (!currentFlashcard) return null;
    return (
      <div className="flashcard-stage">
        <p className="flashcard-counter" aria-live="polite">
          {flashcardIndex + 1} / {phrases.length}
        </p>
        <PhraseCard
          phrase={currentFlashcard}
          showSource={false}
          onMasteryToggle={() => {}}
        />
        <div className="flashcard-actions">
          <button
            className="btn btn-secondary"
            onClick={() => markFlashcard(false)}
            aria-label="I need more practice with this phrase"
          >
            🔄 Need practice
          </button>
          <button
            className="btn btn-primary"
            onClick={() => markFlashcard(true)}
            aria-label="I know this phrase"
          >
            ✓ Got it!
          </button>
        </div>
      </div>
    );
  }

  function renderQuiz() {
    const currentPhrase = quizPhrases[quizIndex];
    if (!currentPhrase) return null;
    return (
      <div className="quiz-stage">
        <div className="quiz-stage-header">
          <p className="quiz-stage-title">Practice Time</p>
          <p className="quiz-stage-sub" aria-live="polite">
            {quizIndex + 1} / {quizPhrases.length} phrases to review
          </p>
        </div>
        <QuizCard
          key={currentPhrase.id}
          phrase={currentPhrase}
          mode="fill_blank"
          onResult={handleQuizResult}
          onNext={handleQuizNext}
        />
      </div>
    );
  }

  function renderRecap() {
    return (
      <div className="recap-stage">
        <div className="recap-icon">🏆</div>
        <h2 className="recap-title">Lesson Complete!</h2>
        <StreakCounter streak={progress.streak} />
        <div className="recap-stats">
          <div className="recap-stat">
            <span className="recap-stat-value">{learnedCount}</span>
            <span className="recap-stat-label">Learned</span>
          </div>
          <div className="recap-stat">
            <span className="recap-stat-value text-accent">+{xpEarned}</span>
            <span className="recap-stat-label">XP earned</span>
          </div>
          <div className="recap-stat">
            <span className="recap-stat-value">{progress.streak.currentStreak}</span>
            <span className="recap-stat-label">Day streak</span>
          </div>
        </div>
        <button
          className="btn btn-primary btn-lg btn-full"
          onClick={() => navigate('/')}
          aria-label="Return to home screen"
        >
          Done! 🎉
        </button>
      </div>
    );
  }

  const STAGE_LABELS: Record<Stage, string> = {
    intro: 'Overview',
    flashcards: 'Flashcards',
    quiz: 'Quiz',
    recap: 'Complete',
  };

  return (
    <div className="lesson-page">
      {/* Progress bar */}
      <div className="lesson-progress-bar" role="progressbar" aria-valuenow={stageProgress()} aria-valuemin={0} aria-valuemax={100}>
        <div className="lesson-progress-fill" style={{ width: `${stageProgress()}%` }} />
      </div>

      {/* Header */}
      <div className="lesson-header">
        {stage !== 'recap' && (
          <button
            className="lesson-back-btn"
            onClick={() => navigate('/')}
            aria-label="Exit lesson and return home"
          >
            ✕
          </button>
        )}
        <span className="lesson-stage-label">{STAGE_LABELS[stage]}</span>
        {stage !== 'intro' && stage !== 'recap' && (
          <StreakCounter streak={progress.streak} compact />
        )}
      </div>

      {/* Content */}
      <div className="lesson-content">
        {stage === 'intro' && renderIntro()}
        {stage === 'flashcards' && renderFlashcards()}
        {stage === 'quiz' && renderQuiz()}
        {stage === 'recap' && renderRecap()}
      </div>
    </div>
  );
}
