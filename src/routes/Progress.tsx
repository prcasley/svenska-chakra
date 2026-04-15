import React, { useMemo } from 'react';
import { loadProgress } from '../lib/storage';
import { allPhrases, getPhrasesByCategory } from '../data/phrases/index';
import { getAccuracyRate } from '../lib/srs';
import StreakCounter from '../components/StreakCounter';
import { PhraseCategory } from '../types';
import { getTodayLocal } from '../lib/streak';
import './routes.css';

const CATEGORIES: PhraseCategory[] = [
  'greetings',
  'numbers',
  'time',
  'food',
  'directions',
  'shopping',
  'emergencies',
  'grammar',
];

const CATEGORY_LABELS: Record<PhraseCategory, string> = {
  greetings: 'Greetings',
  numbers: 'Numbers',
  time: 'Time',
  food: 'Food',
  directions: 'Directions',
  shopping: 'Shopping',
  emergencies: 'Emergencies',
  grammar: 'Grammar',
};

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getXPLevel(totalXP: number): { level: number; xpIntoLevel: number; xpForNext: number } {
  const level = Math.floor(totalXP / 100) + 1;
  const xpIntoLevel = totalXP % 100;
  const xpForNext = 100;
  return { level, xpIntoLevel, xpForNext };
}

/** Returns the last 7 days as "YYYY-MM-DD" starting from today going back */
function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    days.push(`${y}-${m}-${dd}`);
  }
  return days;
}

/** Map completedLessons (day numbers) to a rough set of dates.
 *  Since we don't store exact completion dates, we reconstruct
 *  recent completions from quiz timestamps. */
function getCompletedDates(quizResults: { timestamp: number }[]): Set<string> {
  const dates = new Set<string>();
  quizResults.forEach((r) => {
    const d = new Date(r.timestamp);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    dates.add(key);
  });
  return dates;
}

export default function Progress() {
  const progress = useMemo(() => loadProgress(), []);
  const { level, xpIntoLevel, xpForNext } = getXPLevel(progress.totalXP);
  const accuracyRate = getAccuracyRate(progress.quizResults);
  const accuracyPct = Math.round(accuracyRate * 100);

  const last7Days = useMemo(() => getLast7Days(), []);
  const completedDates = useMemo(() => getCompletedDates(progress.quizResults), [progress.quizResults]);
  const today = getTodayLocal();

  const categoryStats = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const all = getPhrasesByCategory(cat);
      const mastered = all.filter((ph) => progress.masteredPhrases.includes(ph.id));
      return {
        cat,
        total: all.length,
        mastered: mastered.length,
        pct: all.length > 0 ? Math.round((mastered.length / all.length) * 100) : 0,
      };
    });
  }, [progress.masteredPhrases]);

  const totalReviews = progress.quizResults.length;
  const daysActive = useMemo(() => {
    const uniqueDays = new Set(
      progress.quizResults.map((r) => {
        const d = new Date(r.timestamp);
        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      })
    );
    return uniqueDays.size;
  }, [progress.quizResults]);

  // Determine if today's lesson is done (streak status)
  const todayDone =
    progress.streak.lastCompletedDate === today ||
    completedDates.has(today);

  return (
    <div className="progress-page">
      <div className="page-header">
        <h1 className="page-title">My Progress</h1>
        <p className="page-subtitle">Track your Swedish journey</p>
      </div>

      <div className="progress-sections">

        {/* ── Streak ─────────────────────────────────────────────── */}
        <div className="progress-card">
          <p className="progress-card-title">🔥 Streak</p>
          <StreakCounter streak={progress.streak} />
          {progress.streak.graceDaysUsed > 0 && (
            <p
              style={{
                fontSize: '13px',
                color: 'var(--color-warning)',
                textAlign: 'center',
                marginTop: 'var(--spacing-sm)',
              }}
            >
              ⚠️ Grace day used this week
            </p>
          )}
        </div>

        {/* ── XP & Level ─────────────────────────────────────────── */}
        <div className="progress-card">
          <p className="progress-card-title">⚡ XP &amp; Level</p>
          <div className="xp-level-row">
            <span className="xp-level-label">Level {level}</span>
            <span className="xp-total-label">{progress.totalXP.toLocaleString()} total XP</span>
          </div>
          <div className="xp-bar-wrap">
            <div
              className="xp-bar-fill"
              style={{ width: `${(xpIntoLevel / xpForNext) * 100}%` }}
              role="progressbar"
              aria-valuenow={xpIntoLevel}
              aria-valuemin={0}
              aria-valuemax={xpForNext}
              aria-label={`${xpIntoLevel} of ${xpForNext} XP to next level`}
            />
          </div>
          <div className="xp-bar-sub">
            <span>{xpIntoLevel} XP</span>
            <span>{xpForNext - xpIntoLevel} XP to Level {level + 1}</span>
          </div>
        </div>

        {/* ── Quiz Accuracy ──────────────────────────────────────── */}
        <div className="progress-card">
          <p className="progress-card-title">🎯 7-Day Accuracy</p>
          <div className="accuracy-display">
            <span
              className="accuracy-pct"
              style={{
                color:
                  accuracyPct >= 70
                    ? 'var(--color-success)'
                    : accuracyPct >= 40
                    ? 'var(--color-warning)'
                    : 'var(--color-error)',
              }}
            >
              {accuracyPct}%
            </span>
            <div>
              <p className="accuracy-sub">
                {totalReviews === 0
                  ? 'No quizzes taken yet'
                  : `Based on ${
                      progress.quizResults.filter(
                        (r) => r.timestamp >= Date.now() - 7 * 24 * 60 * 60 * 1000
                      ).length
                    } recent answers`}
              </p>
            </div>
          </div>
        </div>

        {/* ── Daily Activity ─────────────────────────────────────── */}
        <div className="progress-card">
          <p className="progress-card-title">📅 Last 7 Days</p>
          <div className="daily-activity-row" role="list" aria-label="Daily activity for the last 7 days">
            {last7Days.map((dateStr, i) => {
              const done = completedDates.has(dateStr);
              const isToday = dateStr === today;
              const dayOfWeek = new Date(dateStr).getDay(); // 0=Sun
              const label = DAY_LABELS[(dayOfWeek + 6) % 7]; // Mon=0
              return (
                <div
                  key={dateStr}
                  className="day-pip"
                  role="listitem"
                  aria-label={`${label}: ${done ? 'completed' : isToday ? 'today' : 'not completed'}`}
                >
                  <div
                    className={`day-pip-dot ${done ? 'day-pip-dot--done' : ''} ${
                      isToday && !done ? 'day-pip-dot--today' : ''
                    }`}
                  />
                  <span className="day-pip-label">{label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Category Progress ──────────────────────────────────── */}
        <div className="progress-card">
          <p className="progress-card-title">📚 Category Progress</p>
          <div className="category-progress-list">
            {categoryStats.map(({ cat, total, mastered, pct }) => (
              <div key={cat} className="category-progress-item">
                <div className="category-progress-row">
                  <span className="category-progress-name">{CATEGORY_LABELS[cat]}</span>
                  <span className="category-progress-count">
                    {mastered}/{total}
                  </span>
                </div>
                <div
                  className="category-bar-wrap"
                  role="progressbar"
                  aria-valuenow={mastered}
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-label={`${CATEGORY_LABELS[cat]}: ${mastered} of ${total} mastered`}
                >
                  <div className="category-bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Overall Stats ──────────────────────────────────────── */}
        <div className="progress-card">
          <p className="progress-card-title">📈 Statistics</p>
          <div className="stats-grid">
            <div className="stat-box">
              <span className="stat-box-value">{progress.masteredPhrases.length}</span>
              <span className="stat-box-label">Phrases mastered</span>
            </div>
            <div className="stat-box">
              <span className="stat-box-value">{totalReviews}</span>
              <span className="stat-box-label">Total reviews</span>
            </div>
            <div className="stat-box">
              <span className="stat-box-value">{daysActive}</span>
              <span className="stat-box-label">Days active</span>
            </div>
            <div className="stat-box">
              <span className="stat-box-value">{progress.favorites.length}</span>
              <span className="stat-box-label">Favourites</span>
            </div>
            <div className="stat-box">
              <span className="stat-box-value">{progress.completedLessons.length}</span>
              <span className="stat-box-label">Lessons done</span>
            </div>
            <div className="stat-box">
              <span className="stat-box-value">{progress.streak.longestStreak}</span>
              <span className="stat-box-label">Best streak</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
