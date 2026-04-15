import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getContext } from '../data/contexts/index';
import PhraseCard from '../components/PhraseCard';
import QuizCard from '../components/QuizCard';
import DispatchLaunch from '../components/DispatchLaunch';
import { recordReview } from '../lib/srs';
import { ContextTag, ContextScenario, Phrase } from '../types';
import { DispatchScenario } from '../lib/dispatch';
import './routes.css';

type Stage = 'flashcards' | 'fill_blank' | 'listen_type';

const CONTEXT_SCENARIO_MAP: Record<ContextTag, DispatchScenario> = {
  gaming: 'gaming',
  dating: 'ask_out',
  directions: 'directions',
  restaurant: 'food_order',
  shopping: 'cafe',
  emergencies: 'cafe',
};

const CONTEXT_CUSTOM_DESC: Partial<Record<ContextTag, string>> = {
  emergencies:
    'Help me practice emergency Swedish phrases — calling for help, describing medical situations, and dealing with urgent scenarios.',
  shopping:
    'Help me practice shopping Swedish — asking for prices, sizes, discounts, and making purchases.',
};

const STAGE_ORDER: Stage[] = ['flashcards', 'fill_blank', 'listen_type'];

const STAGE_LABELS: Record<Stage, string> = {
  flashcards: '1. Flashcards',
  fill_blank: '2. Fill-in-blank',
  listen_type: '3. Listen & Type',
};

export default function ContextRunner() {
  const { contextId } = useParams<{ contextId: string }>();
  const navigate = useNavigate();

  const [context, setContext] = useState<ContextScenario | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [stage, setStage] = useState<Stage>('flashcards');

  // Flashcard state
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [unknownPhraseIds, setUnknownPhraseIds] = useState<Set<string>>(new Set());

  // Quiz phrase queue
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPhrases, setQuizPhrases] = useState<Phrase[]>([]);

  // Listen & type subset
  const [listenIndex, setListenIndex] = useState(0);
  const [listenPhrases, setListenPhrases] = useState<Phrase[]>([]);

  useEffect(() => {
    if (!contextId) {
      setNotFound(true);
      return;
    }
    const ctx = getContext(contextId as ContextTag);
    if (!ctx) {
      setNotFound(true);
      return;
    }
    setContext(ctx);
  }, [contextId]);

  /* ------------------------------------------------------------------ */
  /* Flashcard navigation                                                 */
  /* ------------------------------------------------------------------ */

  const markFlashcard = useCallback(
    (phraseId: string, known: boolean) => {
      recordReview(phraseId, known ? 4 : 1);

      if (!known) {
        setUnknownPhraseIds((prev) => new Set(prev).add(phraseId));
      }

      if (!context) return;

      if (flashcardIndex + 1 < context.phrases.length) {
        setFlashcardIndex((i) => i + 1);
      } else {
        // Build quiz queue from unknown phrases
        const unknown = context.phrases.filter(
          (ph) => !known || unknownPhraseIds.has(ph.id) || ph.id === phraseId
        );
        // If nothing unknown, use all phrases (min 3)
        const toQuiz = unknown.length > 0 ? unknown : context.phrases.slice(0, Math.min(3, context.phrases.length));
        setQuizPhrases(toQuiz);
        setQuizIndex(0);

        // Listen queue: harder phrases up to 5
        const listenQueue = context.phrases
          .filter((ph) => ph.difficulty >= 2)
          .slice(0, 5);
        setListenPhrases(listenQueue.length > 0 ? listenQueue : context.phrases.slice(0, 3));
        setListenIndex(0);

        setStage('fill_blank');
      }
    },
    [context, flashcardIndex, unknownPhraseIds]
  );

  const handleFillBlankResult = useCallback(
    (phraseId: string, correct: boolean, quality: 0 | 1 | 2 | 3 | 4 | 5) => {
      recordReview(phraseId, quality);
    },
    []
  );

  const handleFillBlankNext = useCallback(() => {
    if (quizIndex + 1 < quizPhrases.length) {
      setQuizIndex((i) => i + 1);
    } else {
      setStage('listen_type');
    }
  }, [quizIndex, quizPhrases.length]);

  const handleListenResult = useCallback(
    (phraseId: string, correct: boolean, quality: 0 | 1 | 2 | 3 | 4 | 5) => {
      recordReview(phraseId, quality);
    },
    []
  );

  const handleListenNext = useCallback(() => {
    if (listenIndex + 1 < listenPhrases.length) {
      setListenIndex((i) => i + 1);
    }
    // End of listen stage — user can use dispatch or go back
  }, [listenIndex, listenPhrases.length]);

  /* ------------------------------------------------------------------ */
  /* Stage navigation                                                     */
  /* ------------------------------------------------------------------ */

  function goToStage(s: Stage) {
    if (!context) return;
    setStage(s);
    setFlashcardIndex(0);
    setQuizIndex(0);
    setListenIndex(0);
    setUnknownPhraseIds(new Set());

    if (s === 'fill_blank') {
      setQuizPhrases(context.phrases.slice(0, Math.min(5, context.phrases.length)));
    }
    if (s === 'listen_type') {
      const listenQueue = context.phrases
        .filter((ph) => ph.difficulty >= 2)
        .slice(0, 5);
      setListenPhrases(listenQueue.length > 0 ? listenQueue : context.phrases.slice(0, 3));
    }
  }

  /* ------------------------------------------------------------------ */
  /* Render                                                               */
  /* ------------------------------------------------------------------ */

  if (notFound) {
    return (
      <div className="page">
        <div className="empty-state">
          <div className="empty-state-icon">🗺️</div>
          <h2 className="empty-state-title">Context not found</h2>
          <p className="empty-state-text">That scenario doesn't exist yet.</p>
          <button className="btn btn-primary mt-md" onClick={() => navigate('/contexts')}>
            ← Back to Contexts
          </button>
        </div>
      </div>
    );
  }

  if (!context) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
      </div>
    );
  }

  const dispatchScenario = CONTEXT_SCENARIO_MAP[context.id];
  const customDesc = CONTEXT_CUSTOM_DESC[context.id];

  const progressPct = {
    flashcards: 0,
    fill_blank: 33,
    listen_type: 66,
  }[stage];

  return (
    <div className="context-runner">
      {/* Progress bar */}
      <div className="lesson-progress-bar" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
        <div className="lesson-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Header */}
      <div className="context-runner-header">
        <button
          className="lesson-back-btn"
          onClick={() => navigate('/contexts')}
          aria-label="Back to contexts list"
        >
          ←
        </button>
        <div className="context-runner-title-block">
          <div className="context-runner-title">
            {context.icon} {context.name}
          </div>
          <div className="context-runner-subtitle">{context.description}</div>
        </div>
      </div>

      {/* Stage tabs */}
      <div style={{ padding: '0 var(--spacing-md)', maxWidth: '600px', margin: '0 auto' }}>
        <div className="stage-tabs" role="tablist" aria-label="Practice stages">
          {STAGE_ORDER.map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={stage === s}
              className={`stage-tab ${stage === s ? 'stage-tab--active' : ''}`}
              onClick={() => goToStage(s)}
              aria-label={STAGE_LABELS[s]}
            >
              {STAGE_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="context-runner-content">

        {/* ── Stage 1: Flashcards ───────────────────────────────── */}
        {stage === 'flashcards' && (
          <>
            <p className="flashcard-counter" aria-live="polite">
              {Math.min(flashcardIndex + 1, context.phrases.length)} / {context.phrases.length}
            </p>
            {context.phrases[flashcardIndex] ? (
              <>
                <PhraseCard
                  phrase={context.phrases[flashcardIndex]}
                  showSource={false}
                  onMasteryToggle={() => {}}
                />
                <div className="flashcard-actions">
                  <button
                    className="btn btn-secondary"
                    onClick={() => markFlashcard(context.phrases[flashcardIndex].id, false)}
                    aria-label="I need more practice with this phrase"
                  >
                    🔄 Need practice
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={() => markFlashcard(context.phrases[flashcardIndex].id, true)}
                    aria-label="I know this phrase"
                  >
                    ✓ Got it!
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">✓</div>
                <p className="empty-state-title">All reviewed!</p>
                <button
                  className="btn btn-primary mt-md"
                  onClick={() => goToStage('fill_blank')}
                >
                  Continue to Quiz →
                </button>
              </div>
            )}

            <div className="context-practice-divider">Or practice with Chakra now</div>
            <DispatchLaunch
              scenario={dispatchScenario}
              customDescription={customDesc}
              phraseCategories={context.phrases.map((p) => p.category)}
              label={`Practice ${context.name} with Chakra`}
            />
          </>
        )}

        {/* ── Stage 2: Fill-in-blank ────────────────────────────── */}
        {stage === 'fill_blank' && (
          <>
            <div className="quiz-stage-header">
              <p className="quiz-stage-title">Fill in the Blank</p>
              <p className="quiz-stage-sub" aria-live="polite">
                {quizIndex + 1} / {quizPhrases.length}
              </p>
            </div>
            {quizPhrases[quizIndex] ? (
              <QuizCard
                key={`fb-${quizPhrases[quizIndex].id}-${quizIndex}`}
                phrase={quizPhrases[quizIndex]}
                mode="fill_blank"
                onResult={handleFillBlankResult}
                onNext={handleFillBlankNext}
              />
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">✓</div>
                <p className="empty-state-title">Quiz complete!</p>
                <button
                  className="btn btn-primary mt-md"
                  onClick={() => goToStage('listen_type')}
                >
                  Continue to Listen &amp; Type →
                </button>
              </div>
            )}

            <div className="context-practice-divider">Or practice with Chakra now</div>
            <DispatchLaunch
              scenario={dispatchScenario}
              customDescription={customDesc}
              phraseCategories={context.phrases.map((p) => p.category)}
              label={`Practice ${context.name} with Chakra`}
            />
          </>
        )}

        {/* ── Stage 3: Listen & Type ────────────────────────────── */}
        {stage === 'listen_type' && (
          <>
            <div className="quiz-stage-header">
              <p className="quiz-stage-title">Listen &amp; Type</p>
              <p className="quiz-stage-sub" aria-live="polite">
                {Math.min(listenIndex + 1, listenPhrases.length)} / {listenPhrases.length}
              </p>
            </div>
            {listenPhrases[listenIndex] ? (
              <QuizCard
                key={`lt-${listenPhrases[listenIndex].id}-${listenIndex}`}
                phrase={listenPhrases[listenIndex]}
                mode="listen_type"
                onResult={handleListenResult}
                onNext={handleListenNext}
              />
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">🎉</div>
                <p className="empty-state-title">Practice complete!</p>
                <p className="empty-state-text">
                  Great work with {context.name} phrases.
                </p>
              </div>
            )}

            <div className="context-practice-divider">Take it live with Chakra</div>
            <DispatchLaunch
              scenario={dispatchScenario}
              customDescription={customDesc}
              phraseCategories={context.phrases.map((p) => p.category)}
              label={`Chat in ${context.name} with Chakra`}
              difficulty="intermediate"
            />
          </>
        )}
      </div>
    </div>
  );
}
