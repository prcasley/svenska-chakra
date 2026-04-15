import React, { useState, useRef } from 'react';
import { Phrase } from '../types';
import { speak } from '../lib/tts';
import { loadSettings } from '../lib/storage';

type QuizMode = 'flashcard' | 'fill_blank' | 'listen_type';
type QuizResult = 'correct' | 'incorrect' | null;

interface Props {
  phrase: Phrase;
  mode: QuizMode;
  onResult: (phraseId: string, correct: boolean, quality: 0 | 1 | 2 | 3 | 4 | 5) => void;
  onNext: () => void;
}

export default function QuizCard({ phrase, mode, onResult, onNext }: Props) {
  const settings = loadSettings();
  const [revealed, setRevealed] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [result, setResult] = useState<QuizResult>(null);
  const [hasPlayed, setHasPlayed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function playAudio() {
    try {
      await speak(phrase.sv, { voiceName: settings.ttsVoice, speed: settings.ttsSpeed });
      setHasPlayed(true);
    } catch (err) {
      console.warn('TTS error:', err);
    }
  }

  function checkAnswer(userAnswer: string): boolean {
    // Normalize: lowercase, trim, remove extra spaces, accept Swedish characters
    const normalize = (s: string) => s.toLowerCase().trim()
      .replace(/\s+/g, ' ')
      .replace(/[.!?]/g, '');
    return normalize(userAnswer) === normalize(phrase.sv) ||
           normalize(userAnswer) === normalize(phrase.en);
  }

  function handleReveal() {
    setRevealed(true);
  }

  function handleGrade(quality: 0 | 1 | 2 | 3 | 4 | 5) {
    const correct = quality >= 3;
    setResult(correct ? 'correct' : 'incorrect');
    onResult(phrase.id, correct, quality);
  }

  function handleSubmit() {
    if (!userInput.trim()) return;
    const correct = checkAnswer(userInput);
    const quality: 0 | 1 | 2 | 3 | 4 | 5 = correct ? 5 : 1;
    setResult(correct ? 'correct' : 'incorrect');
    setRevealed(true);
    onResult(phrase.id, correct, quality);
  }

  if (mode === 'flashcard') {
    return (
      <div className="quiz-card">
        <div className="quiz-prompt">
          <p className="quiz-label">What does this mean?</p>
          <p className="quiz-sv" lang="sv">{phrase.sv}</p>
          {phrase.ipa && settings.showIPA && <p className="quiz-ipa">{phrase.ipa}</p>}
          <button className="btn btn-ghost" onClick={playAudio} aria-label="Play audio">🔊 Listen</button>
        </div>

        {!revealed ? (
          <button className="btn btn-primary quiz-reveal-btn" onClick={handleReveal}>
            Reveal Translation
          </button>
        ) : (
          <div className="quiz-answer-section">
            <p className="quiz-answer">{phrase.en}</p>
            {phrase.notes && <p className="quiz-notes">{phrase.notes}</p>}
            <p className="quiz-grade-prompt">How well did you know this?</p>
            <div className="quiz-grade-buttons">
              <button className="btn quiz-grade-btn quiz-grade-fail" onClick={() => handleGrade(0)}>
                <span>0</span><small>No idea</small>
              </button>
              <button className="btn quiz-grade-btn quiz-grade-hard" onClick={() => handleGrade(2)}>
                <span>2</span><small>Hard</small>
              </button>
              <button className="btn quiz-grade-btn quiz-grade-good" onClick={() => handleGrade(3)}>
                <span>3</span><small>Good</small>
              </button>
              <button className="btn quiz-grade-btn quiz-grade-easy" onClick={() => handleGrade(5)}>
                <span>5</span><small>Easy!</small>
              </button>
            </div>
            {result && (
              <button className="btn btn-primary" onClick={onNext} style={{ marginTop: '16px' }}>
                Next →
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  if (mode === 'fill_blank') {
    // Show English, user types Swedish
    return (
      <div className="quiz-card">
        <div className="quiz-prompt">
          <p className="quiz-label">Type the Swedish for:</p>
          <p className="quiz-en">{phrase.en}</p>
        </div>

        <input
          ref={inputRef}
          type="text"
          className={`input quiz-input ${result ? `quiz-input--${result}` : ''}`}
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !revealed && handleSubmit()}
          placeholder="Type in Swedish..."
          lang="sv"
          disabled={revealed}
          aria-label="Type Swedish translation"
        />

        {!revealed ? (
          <button className="btn btn-primary" onClick={handleSubmit} disabled={!userInput.trim()}>
            Check
          </button>
        ) : (
          <div className="quiz-feedback">
            <p className={result === 'correct' ? 'quiz-correct-text' : 'quiz-incorrect-text'}>
              {result === 'correct' ? '✓ Correct!' : `✗ Correct answer: ${phrase.sv}`}
            </p>
            <button className="btn btn-primary" onClick={onNext} style={{ marginTop: '12px' }}>
              Next →
            </button>
          </div>
        )}
      </div>
    );
  }

  // listen_type: play audio, user types Swedish
  return (
    <div className="quiz-card">
      <div className="quiz-prompt">
        <p className="quiz-label">Listen and type what you hear:</p>
        <button
          className={`btn btn-primary listen-btn ${hasPlayed ? 'listen-btn--played' : ''}`}
          onClick={playAudio}
          aria-label="Play Swedish audio"
        >
          {hasPlayed ? '🔊 Play again' : '🔊 Play'}
        </button>
      </div>

      <input
        ref={inputRef}
        type="text"
        className={`input quiz-input ${result ? `quiz-input--${result}` : ''}`}
        value={userInput}
        onChange={(e) => setUserInput(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && !revealed && hasPlayed && handleSubmit()}
        placeholder="Type what you heard..."
        lang="sv"
        disabled={revealed}
        aria-label="Type what you heard"
      />

      {!revealed ? (
        <button className="btn btn-primary" onClick={handleSubmit} disabled={!userInput.trim() || !hasPlayed}>
          Check
        </button>
      ) : (
        <div className="quiz-feedback">
          <p className={result === 'correct' ? 'quiz-correct-text' : 'quiz-incorrect-text'}>
            {result === 'correct' ? '✓ Correct!' : `✗ It was: ${phrase.sv}`}
          </p>
          {phrase.en && <p className="quiz-translation">({phrase.en})</p>}
          <button className="btn btn-primary" onClick={onNext} style={{ marginTop: '12px' }}>
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
