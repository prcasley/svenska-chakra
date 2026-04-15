import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getTodayLocal, getYesterdayLocal, getStreakStatus, canUseGraceDay, getStreakMilestone, getCurrentWeekStart } from '../src/lib/streak';
import { StreakState } from '../src/types';

// Helper to create a streak state
function makeStreak(overrides: Partial<StreakState> = {}): StreakState {
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastCompletedDate: null,
    graceDaysUsed: 0,
    lastGraceDay: null,
    weekStartDate: null,
    ...overrides,
  };
}

describe('streak - date helpers', () => {
  it('getTodayLocal returns YYYY-MM-DD format', () => {
    const today = getTodayLocal();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('getYesterdayLocal is one day before today', () => {
    const today = new Date(getTodayLocal());
    const yesterday = new Date(getYesterdayLocal());
    const diffDays = (today.getTime() - yesterday.getTime()) / (1000 * 60 * 60 * 24);
    expect(diffDays).toBe(1);
  });

  it('getCurrentWeekStart returns a Monday', () => {
    const weekStart = getCurrentWeekStart();
    // Parse as local date (not UTC) to avoid timezone offset shifting the day
    const [y, m, day] = weekStart.split('-').map(Number);
    const d = new Date(y, m - 1, day);
    expect(d.getDay()).toBe(1); // Monday is 1
  });
});

describe('streak - status', () => {
  it('returns new for fresh state', () => {
    const streak = makeStreak({ lastCompletedDate: null });
    expect(getStreakStatus(streak)).toBe('new');
  });

  it('returns completed_today if completed today', () => {
    const today = getTodayLocal();
    const streak = makeStreak({ lastCompletedDate: today, currentStreak: 5 });
    expect(getStreakStatus(streak)).toBe('completed_today');
  });

  it('returns due_today if completed yesterday', () => {
    const yesterday = getYesterdayLocal();
    const streak = makeStreak({ lastCompletedDate: yesterday, currentStreak: 5 });
    expect(getStreakStatus(streak)).toBe('due_today');
  });

  it('returns missed if last completed 3 days ago', () => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    const dateStr = threeDaysAgo.toISOString().split('T')[0];
    const streak = makeStreak({ lastCompletedDate: dateStr, currentStreak: 5 });
    expect(getStreakStatus(streak)).toBe('missed');
  });
});

describe('streak - grace day', () => {
  it('can use grace day when none used this week', () => {
    const weekStart = getCurrentWeekStart();
    const streak = makeStreak({ weekStartDate: weekStart, graceDaysUsed: 0 });
    expect(canUseGraceDay(streak)).toBe(true);
  });

  it('cannot use grace day when already used this week', () => {
    const weekStart = getCurrentWeekStart();
    const streak = makeStreak({ weekStartDate: weekStart, graceDaysUsed: 1 });
    expect(canUseGraceDay(streak)).toBe(false);
  });

  it('can use grace day again after new week starts', () => {
    // If weekStartDate is from a previous week, grace should reset
    const lastWeekStart = '2020-01-06'; // an old Monday
    const streak = makeStreak({ weekStartDate: lastWeekStart, graceDaysUsed: 1 });
    expect(canUseGraceDay(streak)).toBe(true);
  });
});

describe('streak - milestones', () => {
  it('returns milestone for 7 days', () => {
    expect(getStreakMilestone(7)).toBe(7);
  });

  it('returns milestone for 30 days', () => {
    expect(getStreakMilestone(30)).toBe(30);
  });

  it('returns null for non-milestone', () => {
    expect(getStreakMilestone(4)).toBeNull();
    expect(getStreakMilestone(15)).toBeNull();
  });
});
