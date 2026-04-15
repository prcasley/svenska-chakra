import React, { useState, useMemo, useCallback } from 'react';
import { allPhrases } from '../data/phrases/index';
import { loadProgress, saveProgress } from '../lib/storage';
import PhraseCard from '../components/PhraseCard';
import { PhraseCategory, Phrase } from '../types';
import './routes.css';

const CATEGORIES: { id: PhraseCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'greetings', label: 'Greetings' },
  { id: 'numbers', label: 'Numbers' },
  { id: 'time', label: 'Time' },
  { id: 'food', label: 'Food' },
  { id: 'directions', label: 'Directions' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'emergencies', label: 'Emergencies' },
  { id: 'grammar', label: 'Grammar' },
];

export default function Phrases() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<PhraseCategory | 'all'>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [maxDifficulty, setMaxDifficulty] = useState<number>(5);

  // Load progress to know favorites / mastered, and allow toggling mastery
  const [progress, setProgress] = useState(() => loadProgress());

  const handleMasteryToggle = useCallback(
    (phraseId: string, mastered: boolean) => {
      const current = loadProgress();
      let masteredPhrases: string[];
      if (mastered) {
        masteredPhrases = current.masteredPhrases.includes(phraseId)
          ? current.masteredPhrases
          : [...current.masteredPhrases, phraseId];
      } else {
        masteredPhrases = current.masteredPhrases.filter((id) => id !== phraseId);
      }
      const updated = { ...current, masteredPhrases };
      saveProgress(updated);
      setProgress(updated);
    },
    []
  );

  const filtered = useMemo<Phrase[]>(() => {
    const q = searchQuery.toLowerCase().trim();
    return allPhrases.filter((ph) => {
      if (activeCategory !== 'all' && ph.category !== activeCategory) return false;
      if (verifiedOnly && !ph.verified) return false;
      if (favoritesOnly && !progress.favorites.includes(ph.id)) return false;
      if (ph.difficulty > maxDifficulty) return false;
      if (q) {
        return (
          ph.sv.toLowerCase().includes(q) ||
          ph.en.toLowerCase().includes(q) ||
          (ph.tags ?? []).some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [searchQuery, activeCategory, verifiedOnly, favoritesOnly, maxDifficulty, progress.favorites]);

  return (
    <div className="phrases-page">
      {/* Page header */}
      <div className="page-header">
        <h1 className="page-title">Phrasebook</h1>
        <p className="page-subtitle">Swedish phrases from verified sources</p>
      </div>

      {/* Search */}
      <div className="phrases-search-bar">
        <div className="search-input-wrap">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            type="search"
            className="input"
            placeholder="Search Swedish or English…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search phrases"
          />
        </div>
      </div>

      {/* Category tabs */}
      <div className="category-tabs" role="tablist" aria-label="Filter by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            role="tab"
            aria-selected={activeCategory === cat.id}
            className={`category-tab ${activeCategory === cat.id ? 'category-tab--active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Filter toggles */}
      <div className="phrases-filters">
        <button
          className={`filter-toggle ${verifiedOnly ? 'filter-toggle--active' : ''}`}
          onClick={() => setVerifiedOnly((v) => !v)}
          aria-pressed={verifiedOnly}
          aria-label="Show verified phrases only"
        >
          ✓ Verified
        </button>
        <button
          className={`filter-toggle ${favoritesOnly ? 'filter-toggle--active' : ''}`}
          onClick={() => setFavoritesOnly((v) => !v)}
          aria-pressed={favoritesOnly}
          aria-label="Show favourited phrases only"
        >
          ★ Favorites
        </button>
        <div className="difficulty-filter">
          <label htmlFor="difficulty-slider">Difficulty ≤ {maxDifficulty}</label>
          <input
            id="difficulty-slider"
            type="range"
            min={1}
            max={5}
            step={1}
            value={maxDifficulty}
            onChange={(e) => setMaxDifficulty(Number(e.target.value))}
            aria-label={`Maximum difficulty: ${maxDifficulty}`}
          />
        </div>
      </div>

      {/* Count */}
      <p className="phrases-count" aria-live="polite">
        Showing {filtered.length} of {allPhrases.length} phrases
      </p>

      {/* List */}
      <div className="phrases-list" role="list">
        {filtered.length === 0 ? (
          <div className="no-results">
            <div style={{ fontSize: '40px', marginBottom: '8px' }}>🔍</div>
            No phrases match your filters.
          </div>
        ) : (
          filtered.map((phrase) => (
            <div key={phrase.id} role="listitem">
              <PhraseCard
                phrase={phrase}
                showSource
                onMasteryToggle={handleMasteryToggle}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
