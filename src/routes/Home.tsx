import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadProgress } from '../lib/storage';
import { getStreakStatus, isStreakBroken } from '../lib/streak';
import { getTodaysLesson } from '../data/curriculum';
import StreakCounter from '../components/StreakCounter';
import { Progress, Lesson } from '../types';
import './routes.css';

export default function Home() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [todaysLesson, setTodaysLesson] = useState<Lesson | null>(null);

  useEffect(() => {
    const p = loadProgress();
    setProgress(p);
    try {
      const lesson = getTodaysLesson(p.completedLessons);
      setTodaysLesson(lesson);
    } catch {
      setTodaysLesson(null);
    }
  }, []);

  const streakStatus = getStreakStatus(progress.streak);
  const streakBroken = isStreakBroken(progress.streak);
  const lessonCompleted = streakStatus === 'completed_today';

  return (
    <div>
      {/* Header */}
      <header className="home-header">
        <h1 className="home-title">
          Svenska <span>Chakra</span>
        </h1>
        <StreakCounter streak={progress.streak} compact />
      </header>

      {/* Streak broken warning */}
      {streakBroken && (
        <div className="streak-broken-banner" role="alert">
          <span className="streak-broken-icon">💔</span>
          <div className="streak-broken-text">
            <span className="streak-broken-title">Streak reset</span>
            You missed a day and your grace day was already used. Start a new streak today — every
            expert was once a beginner!
          </div>
        </div>
      )}

      {/* Today's Lesson Card */}
      <div className="page">
        <div className="lesson-card" aria-label="Today's lesson">
          <p className="lesson-card-tag">📅 Today's Lesson</p>
          {todaysLesson ? (
            <>
              <h2 className="lesson-card-title">{todaysLesson.title}</h2>
              <p className="lesson-card-meta">
                <span>📚 {todaysLesson.phraseIds.length} phrases</span>
                <span>🏷 {todaysLesson.categories.join(', ')}</span>
              </p>
              <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-md)' }}>
                {todaysLesson.description}
              </p>
              {lessonCompleted ? (
                <div className="lesson-complete-badge" role="status">
                  <span>✓</span> Completed today!
                </div>
              ) : (
                <Link
                  to="/lesson"
                  className="btn btn-primary btn-lg btn-full"
                  aria-label={`Start today's lesson: ${todaysLesson.title}`}
                >
                  ⚡ Start Lesson
                </Link>
              )}
            </>
          ) : (
            <>
              <h2 className="lesson-card-title">Daily Lesson</h2>
              <p className="lesson-card-meta">Loading today's content…</p>
              {!lessonCompleted && (
                <Link to="/lesson" className="btn btn-primary btn-lg btn-full">
                  ⚡ Start Lesson
                </Link>
              )}
            </>
          )}
        </div>

        {/* Quick Actions */}
        <section className="quick-actions" style={{ padding: 0, marginTop: 'var(--spacing-md)' }}>
          <div className="section-header" style={{ marginBottom: 'var(--spacing-sm)' }}>
            <span className="section-title">Quick Access</span>
          </div>
          <nav className="quick-actions-grid" aria-label="Quick navigation">
            <Link
              to="/phrases"
              className="quick-action-btn"
              aria-label="Browse phrases phrasebook"
            >
              <span className="quick-action-icon">📖</span>
              <span className="quick-action-label">Browse Phrases</span>
              <span className="quick-action-sub">Full phrasebook</span>
            </Link>

            <Link
              to="/contexts"
              className="quick-action-btn"
              aria-label="Practice context scenarios"
            >
              <span className="quick-action-icon">🎭</span>
              <span className="quick-action-label">Contexts</span>
              <span className="quick-action-sub">Scenario practice</span>
            </Link>

            <Link
              to="/conversation"
              className="quick-action-btn"
              aria-label="Talk with Chakra AI"
            >
              <span className="quick-action-icon">💬</span>
              <span className="quick-action-label">Talk with Chakra</span>
              <span className="quick-action-sub">Live AI practice</span>
            </Link>

            <Link
              to="/progress"
              className="quick-action-btn"
              aria-label="View my progress"
            >
              <span className="quick-action-icon">📊</span>
              <span className="quick-action-label">My Progress</span>
              <span className="quick-action-sub">Stats &amp; streak</span>
            </Link>
          </nav>
        </section>

        {/* Stats chips */}
        <section
          className="home-stats"
          style={{ padding: 0, marginTop: 'var(--spacing-md)' }}
          aria-label="Progress summary"
        >
          <div className="stat-chip">
            <span className="stat-chip-value">{progress.totalXP.toLocaleString()}</span>
            <span className="stat-chip-label">Total XP</span>
          </div>
          <div className="stat-chip">
            <span className="stat-chip-value">{progress.masteredPhrases.length}</span>
            <span className="stat-chip-label">Mastered</span>
          </div>
          <div className="stat-chip">
            <span className="stat-chip-value">{progress.completedLessons.length}</span>
            <span className="stat-chip-label">Lessons done</span>
          </div>
        </section>
      </div>
    </div>
  );
}
