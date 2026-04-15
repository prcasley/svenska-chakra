import React from 'react';
import { StreakState } from '../types';
import { getStreakMilestone } from '../lib/streak';

interface Props {
  streak: StreakState;
  compact?: boolean;
}

export default function StreakCounter({ streak, compact = false }: Props) {
  const milestone = getStreakMilestone(streak.currentStreak);
  const hasMilestone = milestone !== null;

  if (compact) {
    return (
      <div
        className={`streak-compact ${hasMilestone ? 'streak-milestone' : ''}`}
        aria-label={`${streak.currentStreak} day streak`}
      >
        <span className="streak-fire">🔥</span>
        <span className="streak-number">{streak.currentStreak}</span>
      </div>
    );
  }

  return (
    <div className={`streak-full ${hasMilestone ? 'streak-milestone' : ''}`}>
      <div className="streak-fire-large" aria-hidden="true">🔥</div>
      <div className="streak-count">
        <span className="streak-number-large">{streak.currentStreak}</span>
        <span className="streak-label">day streak</span>
      </div>
      {hasMilestone && (
        <div className="streak-milestone-badge" role="alert">
          ⚡ {milestone}-day milestone!
        </div>
      )}
      <div className="streak-best">
        Best: {streak.longestStreak} days
      </div>
    </div>
  );
}
