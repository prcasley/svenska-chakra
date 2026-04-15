import React, { useState } from 'react';
import { Phrase } from '../types';
import { speak } from '../lib/tts';
import { loadSettings, loadProgress, toggleFavorite } from '../lib/storage';
import { getSourceDisplay } from '../lib/sources';
import './PhraseCard.css';

interface Props {
  phrase: Phrase;
  showSource?: boolean;
  onMasteryToggle?: (phraseId: string, mastered: boolean) => void;
}

export default function PhraseCard({ phrase, showSource = true, onMasteryToggle }: Props) {
  const progress = loadProgress();
  const settings = loadSettings();
  const [isFavorited, setIsFavorited] = useState(progress.favorites.includes(phrase.id));
  const [isMastered, setIsMastered] = useState(progress.masteredPhrases.includes(phrase.id));
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  async function handlePlay(e: React.MouseEvent) {
    e.stopPropagation();
    if (isPlaying) return;
    setIsPlaying(true);
    try {
      await speak(phrase.sv, { voiceName: settings.ttsVoice, speed: settings.ttsSpeed });
    } catch (err) {
      console.warn('TTS failed:', err);
    } finally {
      setIsPlaying(false);
    }
  }

  function handleFavorite(e: React.MouseEvent) {
    e.stopPropagation();
    const added = toggleFavorite(phrase.id);
    setIsFavorited(added);
  }

  function handleMastery(e: React.MouseEvent) {
    e.stopPropagation();
    const newMastered = !isMastered;
    setIsMastered(newMastered);
    onMasteryToggle?.(phrase.id, newMastered);
  }

  const difficultyDots = Array.from({ length: 5 }, (_, i) => i < phrase.difficulty);

  return (
    <article
      className={`phrase-card ${isFlipped ? 'phrase-card--flipped' : ''}`}
      onClick={() => setIsFlipped(!isFlipped)}
      aria-label={`${phrase.sv}: ${phrase.en}`}
    >
      <div className="phrase-card-inner">
        <div className="phrase-card-front">
          <div className="phrase-card-header">
            <div className="phrase-difficulty" aria-label={`Difficulty ${phrase.difficulty} of 5`}>
              {difficultyDots.map((filled, i) => (
                <span key={i} className={`diff-dot ${filled ? 'diff-dot--filled' : ''}`} />
              ))}
            </div>
            <div className="phrase-actions">
              <button
                className={`phrase-btn ${isMastered ? 'phrase-btn--mastered' : ''}`}
                onClick={handleMastery}
                aria-label={isMastered ? 'Mark as unmastered' : 'Mark as mastered'}
                title="Toggle mastered"
              >
                {isMastered ? '✓' : '○'}
              </button>
              <button
                className={`phrase-btn ${isFavorited ? 'phrase-btn--favorited' : ''}`}
                onClick={handleFavorite}
                aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
              >
                {isFavorited ? '★' : '☆'}
              </button>
            </div>
          </div>

          <div className="phrase-sv" lang="sv">{phrase.sv}</div>

          <div className="phrase-card-footer">
            <div className="phrase-meta">
              {settings.showIPA && phrase.ipa && (
                <span className="phrase-ipa">{phrase.ipa}</span>
              )}
            </div>
            <button
              className={`play-btn ${isPlaying ? 'play-btn--playing' : ''}`}
              onClick={handlePlay}
              aria-label="Play Swedish pronunciation"
              disabled={isPlaying}
            >
              {isPlaying ? '▶' : '🔊'}
            </button>
          </div>

          <div className="phrase-tap-hint">tap to reveal</div>
        </div>

        <div className="phrase-card-back">
          <div className="phrase-en">{phrase.en}</div>
          {phrase.ipa && settings.showIPA && (
            <div className="phrase-ipa-back">{phrase.ipa}</div>
          )}
          {phrase.notes && (
            <div className="phrase-notes">{phrase.notes}</div>
          )}
          {showSource && (
            <div className="phrase-source-row">
              <span className={`badge ${phrase.verified ? 'badge-verified' : 'badge-unverified'}`}>
                {phrase.verified ? '✓ verified' : '⚠ unverified'}
              </span>
              <span className="badge badge-source">{getSourceDisplay(phrase.source)}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
