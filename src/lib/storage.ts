import { Progress, AppSettings, StreakState } from '../types';

const STORAGE_VERSION = 1;
const KEYS = {
  PROGRESS: 'sv_progress',
  SETTINGS: 'sv_settings',
  VERSION: 'sv_version',
} as const;

const DEFAULT_STREAK: StreakState = {
  currentStreak: 0,
  longestStreak: 0,
  lastCompletedDate: null,
  graceDaysUsed: 0,
  lastGraceDay: null,
  weekStartDate: null,
};

const DEFAULT_PROGRESS: Progress = {
  totalXP: 0,
  masteredPhrases: [],
  srsCards: {},
  quizResults: [],
  streak: DEFAULT_STREAK,
  completedLessons: [],
  favorites: [],
  lastOpened: Date.now(),
  version: STORAGE_VERSION,
};

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: true,
  ttsVoice: null,
  ttsSpeed: 1.0,
  showIPA: true,
  autoPlayAudio: false,
};

function migrate(data: any, _fromVersion: number): Progress {
  // Future migrations go here. For v1 → v2, etc.
  return { ...DEFAULT_PROGRESS, ...data, version: STORAGE_VERSION };
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEYS.PROGRESS);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Progress;
    if (parsed.version !== STORAGE_VERSION) {
      return migrate(parsed, parsed.version ?? 0);
    }
    // Deep merge with defaults to handle new fields added in future
    return { ...DEFAULT_PROGRESS, ...parsed, streak: { ...DEFAULT_STREAK, ...parsed.streak } };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(KEYS.PROGRESS, JSON.stringify({ ...progress, version: STORAGE_VERSION }));
  } catch (e) {
    console.error('Failed to save progress:', e);
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export function exportData(): string {
  const progress = loadProgress();
  const settings = loadSettings();
  return JSON.stringify({ progress, settings, exportedAt: new Date().toISOString() }, null, 2);
}

export function importData(json: string): { success: boolean; error?: string } {
  try {
    const data = JSON.parse(json);
    if (!data.progress) return { success: false, error: 'Invalid format: missing progress field' };
    const migrated = migrate(data.progress, data.progress.version ?? 0);
    saveProgress(migrated);
    if (data.settings) saveSettings({ ...DEFAULT_SETTINGS, ...data.settings });
    return { success: true };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

export function resetProgress(): void {
  localStorage.removeItem(KEYS.PROGRESS);
}

export function toggleFavorite(phraseId: string): boolean {
  const progress = loadProgress();
  const idx = progress.favorites.indexOf(phraseId);
  if (idx === -1) {
    progress.favorites = [...progress.favorites, phraseId];
    saveProgress(progress);
    return true; // added
  } else {
    progress.favorites = progress.favorites.filter(id => id !== phraseId);
    saveProgress(progress);
    return false; // removed
  }
}

export function markMastered(phraseId: string): void {
  const progress = loadProgress();
  if (!progress.masteredPhrases.includes(phraseId)) {
    progress.masteredPhrases = [...progress.masteredPhrases, phraseId];
    saveProgress(progress);
  }
}

export function addXP(amount: number): number {
  const progress = loadProgress();
  progress.totalXP += amount;
  saveProgress(progress);
  return progress.totalXP;
}
