import { useCallback, useEffect, useState } from 'react';
import { MISSIONS } from '../data/missions';
import type { Mission, PlayerProgress } from '../types/sql';

const STORAGE_KEY = 'sql_quest_progress_v1';

const DEFAULT_PROGRESS: PlayerProgress = {
  xp: 0,
  streak: 0,
  bestStreak: 0,
  missions: {},
  completedQuizzes: [],
  unlockedAchievements: [],
};

function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      xp: parsed.xp ?? 0,
      streak: parsed.streak ?? 0,
      bestStreak: parsed.bestStreak ?? 0,
      missions: parsed.missions ?? {},
      completedQuizzes: parsed.completedQuizzes ?? [],
      unlockedAchievements: parsed.unlockedAchievements ?? [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function evaluateAchievements(progress: PlayerProgress): string[] {
  const unlocked = new Set(progress.unlockedAchievements);
  const completedIds = Object.entries(progress.missions)
    .filter(([, m]) => m.completed)
    .map(([id]) => id);

  if (completedIds.length >= 1) unlocked.add('first-blood');
  if (completedIds.length >= MISSIONS.length) unlocked.add('sql-legend');
  if (progress.bestStreak >= 5) unlocked.add('streak-5');
  if (progress.completedQuizzes.length >= 5) unlocked.add('quiz-scholar');

  const isWorldClear = (worldId: string) =>
    MISSIONS.filter((m) => m.worldId === worldId).every((m) => progress.missions[m.id]?.completed);

  if (isWorldClear('world-1')) unlocked.add('world-1-clear');
  if (isWorldClear('world-2')) unlocked.add('world-2-clear');
  if (isWorldClear('world-3')) unlocked.add('world-3-clear');
  if (isWorldClear('world-5')) unlocked.add('window-wizard');

  return Array.from(unlocked);
}

export function useProgress() {
  const [progress, setProgress] = useState<PlayerProgress>(loadProgress);
  const [recentToast, setRecentToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues
    }
  }, [progress]);

  const showToast = useCallback((msg: string) => {
    setRecentToast(msg);
    setTimeout(() => {
      setRecentToast((curr) => (curr === msg ? null : curr));
    }, 4200);
  }, []);

  const recordMissionSuccess = useCallback(
    (mission: Mission, sql: string, hintsUsed: number) => {
      const stars = hintsUsed === 0 ? 3 : hintsUsed === 1 ? 2 : 1;
      setProgress((prev) => {
        const alreadyDone = Boolean(prev.missions[mission.id]?.completed);
        const xpGain = alreadyDone ? 0 : mission.xpReward;
        const newStreak = prev.streak + 1;
        const next: PlayerProgress = {
          ...prev,
          xp: prev.xp + xpGain,
          streak: newStreak,
          bestStreak: Math.max(prev.bestStreak, newStreak),
          missions: {
            ...prev.missions,
            [mission.id]: {
              completed: true,
              stars: Math.max(prev.missions[mission.id]?.stars ?? 0, stars),
              bestSql: sql,
              hintsUsed,
              completedAt: new Date().toISOString(),
            },
          },
        };
        const updatedAchievements = evaluateAchievements(next);
        const newlyUnlocked = updatedAchievements.filter((a) => !prev.unlockedAchievements.includes(a));
        next.unlockedAchievements = updatedAchievements;

        if (newlyUnlocked.length > 0) {
          showToast(`🏆 ¡Logro desbloqueado! (+${xpGain} XP)`);
        } else if (xpGain > 0) {
          showToast(`✨ ¡Misión #${mission.number} completada! +${xpGain} XP (${'⭐'.repeat(stars)})`);
        }
        return next;
      });
    },
    [showToast]
  );

  const recordMissionFailure = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      streak: 0,
    }));
  }, []);

  const recordQuizSuccess = useCallback(
    (quizId: string, xpReward: number) => {
      setProgress((prev) => {
        if (prev.completedQuizzes.includes(quizId)) return prev;
        const newStreak = prev.streak + 1;
        const next: PlayerProgress = {
          ...prev,
          xp: prev.xp + xpReward,
          streak: newStreak,
          bestStreak: Math.max(prev.bestStreak, newStreak),
          completedQuizzes: [...prev.completedQuizzes, quizId],
        };
        const updatedAchievements = evaluateAchievements(next);
        next.unlockedAchievements = updatedAchievements;
        showToast(`🧠 ¡Respuesta correcta! +${xpReward} XP`);
        return next;
      });
    },
    [showToast]
  );

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Progreso reiniciado.');
  }, [showToast]);

  return {
    progress,
    recentToast,
    recordMissionSuccess,
    recordMissionFailure,
    recordQuizSuccess,
    resetProgress,
  };
}
