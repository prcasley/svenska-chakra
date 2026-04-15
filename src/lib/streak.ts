import { StreakState, Progress } from '../types';
import { loadProgress, saveProgress } from './storage';

// Get current date string in user's local timezone as "YYYY-MM-DD"
export function getTodayLocal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayLocal(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Get the Monday of the current week (for grace day reset)
export function getCurrentWeekStart(): string {
  const d = new Date();
  const day = d.getDay(); // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day; // adjust to Monday
  d.setDate(d.getDate() + diff);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const dayStr = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${dayStr}`;
}

export type StreakStatus = 'completed_today' | 'due_today' | 'missed' | 'new';

export function getStreakStatus(streak: StreakState): StreakStatus {
  const today = getTodayLocal();
  const yesterday = getYesterdayLocal();

  if (streak.lastCompletedDate === today) return 'completed_today';
  if (streak.lastCompletedDate === null) return 'new';
  if (streak.lastCompletedDate === yesterday) return 'due_today';
  return 'missed'; // missed more than one day
}

// Grace day: 1 per week. If user misses a day, they can use their grace day.
// Grace resets every Monday.
export function canUseGraceDay(streak: StreakState): boolean {
  const currentWeekStart = getCurrentWeekStart();

  // If week has changed, grace resets
  if (streak.weekStartDate !== currentWeekStart) return true;

  // In current week, check if grace already used
  return streak.graceDaysUsed < 1;
}

// Called when user completes their daily lesson
export function recordLessonComplete(): Progress {
  const progress = loadProgress();
  const today = getTodayLocal();
  const yesterday = getYesterdayLocal();
  const weekStart = getCurrentWeekStart();

  let streak = { ...progress.streak };

  // Already completed today — no-op
  if (streak.lastCompletedDate === today) {
    return progress;
  }

  // Reset grace day count if new week
  if (streak.weekStartDate !== weekStart) {
    streak.graceDaysUsed = 0;
    streak.weekStartDate = weekStart;
  }

  if (streak.lastCompletedDate === yesterday) {
    // Consecutive day — extend streak
    streak.currentStreak += 1;
  } else if (streak.lastCompletedDate === null) {
    // First ever completion
    streak.currentStreak = 1;
  } else {
    // Missed — check grace day
    const status = getStreakStatus(streak);
    if (status === 'missed' && canUseGraceDay(streak)) {
      // Use grace day to preserve streak
      streak.graceDaysUsed += 1;
      streak.lastGraceDay = today;
      streak.currentStreak += 1;
    } else {
      // Streak broken, restart
      streak.currentStreak = 1;
    }
  }

  streak.lastCompletedDate = today;
  streak.longestStreak = Math.max(streak.longestStreak, streak.currentStreak);

  // Award XP: 10 base + 5 per streak day (capped at 50 bonus)
  const xpAward = 10 + Math.min(streak.currentStreak * 2, 50);

  const updated: Progress = {
    ...progress,
    streak,
    totalXP: progress.totalXP + xpAward,
    completedLessons: progress.completedLessons.includes(progress.completedLessons.length + 1)
      ? progress.completedLessons
      : [...progress.completedLessons, progress.completedLessons.length + 1],
    lastOpened: Date.now(),
  };

  saveProgress(updated);
  return updated;
}

// Returns true if streak is broken and no grace day available
export function isStreakBroken(streak: StreakState): boolean {
  const status = getStreakStatus(streak);
  if (status === 'missed') {
    return !canUseGraceDay(streak);
  }
  return false;
}

export function getStreakMilestone(streak: number): number | null {
  const milestones = [7, 30, 100, 365];
  return milestones.find(m => streak === m) ?? null;
}
