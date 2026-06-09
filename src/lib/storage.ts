import type { ProgressState, QuestionCategory } from "../types";

const STORAGE_KEY = "ipv4-trainer-progress-v1";

export const questionCategories: QuestionCategory[] = [
  "ipv4",
  "mask",
  "cidr",
  "network",
  "broadcast",
  "hosts",
  "subnetting",
  "binary",
];

function categoryMap(): Record<QuestionCategory, number> {
  return questionCategories.reduce(
    (acc, category) => ({ ...acc, [category]: 0 }),
    {} as Record<QuestionCategory, number>,
  );
}

export function createDefaultProgress(): ProgressState {
  return {
    xp: 0,
    solvedTasks: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    correctByCategory: categoryMap(),
    mistakes: categoryMap(),
    completedLessons: [],
    lessonScores: {},
    studySeconds: 0,
    binaryPoints: 0,
    streak: {
      current: 0,
      best: 0,
      lastStudyDate: null,
    },
    exams: [],
  };
}

function todayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function daysBetween(from: string, to: string): number {
  const fromDate = new Date(`${from}T00:00:00`);
  const toDate = new Date(`${to}T00:00:00`);
  return Math.round((toDate.getTime() - fromDate.getTime()) / 86_400_000);
}

export function touchStreak(progress: ProgressState): ProgressState {
  const today = todayKey();
  const lastDate = progress.streak.lastStudyDate;

  if (lastDate === today) {
    return progress;
  }

  const nextCurrent = lastDate && daysBetween(lastDate, today) === 1 ? progress.streak.current + 1 : 1;

  return {
    ...progress,
    streak: {
      current: nextCurrent,
      best: Math.max(progress.streak.best, nextCurrent),
      lastStudyDate: today,
    },
  };
}

export function loadProgress(): ProgressState {
  if (typeof window === "undefined") {
    return createDefaultProgress();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultProgress();
    }

    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const defaults = createDefaultProgress();
    return {
      ...defaults,
      ...parsed,
      correctByCategory: { ...defaults.correctByCategory, ...parsed.correctByCategory },
      mistakes: { ...defaults.mistakes, ...parsed.mistakes },
      streak: { ...defaults.streak, ...parsed.streak },
      exams: parsed.exams ?? [],
      lessonScores: parsed.lessonScores ?? {},
      completedLessons: parsed.completedLessons ?? [],
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: ProgressState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function addStudySeconds(progress: ProgressState, seconds: number): ProgressState {
  return touchStreak({
    ...progress,
    studySeconds: progress.studySeconds + seconds,
  });
}

export function recordAnswer(
  progress: ProgressState,
  correct: boolean,
  category: QuestionCategory,
  xpForCorrect = 10,
): ProgressState {
  const next = touchStreak(progress);

  return {
    ...next,
    xp: next.xp + (correct ? xpForCorrect : 2),
    solvedTasks: next.solvedTasks + 1,
    correctAnswers: next.correctAnswers + (correct ? 1 : 0),
    wrongAnswers: next.wrongAnswers + (correct ? 0 : 1),
    correctByCategory: {
      ...next.correctByCategory,
      [category]: next.correctByCategory[category] + (correct ? 1 : 0),
    },
    mistakes: {
      ...next.mistakes,
      [category]: next.mistakes[category] + (correct ? 0 : 1),
    },
  };
}

export function completeLesson(
  progress: ProgressState,
  lessonId: string,
  score: number,
  total: number,
): ProgressState {
  const next = touchStreak(progress);
  const wasCompleted = next.completedLessons.includes(lessonId);
  const bestScore = next.lessonScores[lessonId] ?? 0;
  const improved = score > bestScore;
  if (wasCompleted && !improved) {
    return next;
  }

  const xpBonus = wasCompleted ? score * 2 : 40 + score * 5;

  return {
    ...next,
    xp: next.xp + xpBonus,
    solvedTasks: next.solvedTasks + total,
    correctAnswers: next.correctAnswers + score,
    wrongAnswers: next.wrongAnswers + (total - score),
    completedLessons: wasCompleted ? next.completedLessons : [...next.completedLessons, lessonId],
    lessonScores: {
      ...next.lessonScores,
      [lessonId]: Math.max(next.lessonScores[lessonId] ?? 0, score),
    },
    mistakes: {
      ...next.mistakes,
      ipv4: next.mistakes.ipv4 + (total - score),
    },
  };
}

export function recordBinaryAnswer(progress: ProgressState, correct: boolean): ProgressState {
  const next = recordAnswer(progress, correct, "binary", correct ? 12 : 2);
  return {
    ...next,
    binaryPoints: next.binaryPoints + (correct ? 5 : 0),
  };
}

export function recordExam(
  progress: ProgressState,
  score: number,
  total: number,
  wrongCategories: QuestionCategory[],
): ProgressState {
  const next = touchStreak(progress);
  const mistakeAdds = wrongCategories.reduce(
    (acc, category) => ({ ...acc, [category]: acc[category] + 1 }),
    { ...next.mistakes },
  );
  const percent = Math.round((score / total) * 100);

  return {
    ...next,
    xp: next.xp + score * 8 + (percent >= 50 ? 80 : 20),
    solvedTasks: next.solvedTasks + total,
    correctAnswers: next.correctAnswers + score,
    wrongAnswers: next.wrongAnswers + (total - score),
    mistakes: mistakeAdds,
    exams: [
      {
        date: new Date().toISOString(),
        score,
        total,
        percent,
      },
      ...next.exams,
    ].slice(0, 10),
  };
}

export function getLevel(progress: ProgressState): number {
  return Math.floor(progress.xp / 250) + 1;
}

export function getXpForNextLevel(progress: ProgressState): number {
  return getLevel(progress) * 250 - progress.xp;
}

export function getAccuracy(progress: ProgressState): number {
  const total = progress.correctAnswers + progress.wrongAnswers;
  return total === 0 ? 0 : Math.round((progress.correctAnswers / total) * 100);
}

export function getLearningProgress(progress: ProgressState): number {
  const lessonPart = Math.min(progress.completedLessons.length / 8, 1) * 35;
  const answerPart = Math.min(progress.correctAnswers / 100, 1) * 35;
  const examPart = Math.min(progress.exams.length / 2, 1) * 20;
  const streakPart = Math.min(progress.streak.current / 7, 1) * 10;
  return Math.round(lessonPart + answerPart + examPart + streakPart);
}

export function formatStudyTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;
  if (hours === 0) {
    return `${Math.max(1, minutes)} min`;
  }
  return `${hours} h ${restMinutes} min`;
}
