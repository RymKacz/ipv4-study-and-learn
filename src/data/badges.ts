import type { Badge } from "../types";

export const badges: Badge[] = [
  {
    id: "first-task",
    title: "Pierwsze zadanie",
    description: "Rozwiąż pierwsze zadanie lub pytanie.",
    accent: "blue",
    isEarned: (progress) => progress.solvedTasks >= 1,
  },
  {
    id: "ten-correct",
    title: "10 poprawnych",
    description: "Udziel 10 poprawnych odpowiedzi.",
    accent: "green",
    isEarned: (progress) => progress.correctAnswers >= 10,
  },
  {
    id: "hundred-correct",
    title: "100 poprawnych",
    description: "Udziel 100 poprawnych odpowiedzi.",
    accent: "yellow",
    isEarned: (progress) => progress.correctAnswers >= 100,
  },
  {
    id: "binary-starter",
    title: "Bit po bicie",
    description: "Zdobądź 50 punktów w module binarnym.",
    accent: "blue",
    isEarned: (progress) => progress.binaryPoints >= 50,
  },
  {
    id: "subnet-master",
    title: "Mistrz subnettingu",
    description: "Rozwiąż poprawnie 20 zadań z subnettingu.",
    accent: "green",
    isEarned: (progress) => progress.correctByCategory.subnetting >= 20,
  },
  {
    id: "exam-ready",
    title: "Gotowy na egzamin",
    description: "Zdaj próbny egzamin na minimum 50%.",
    accent: "yellow",
    isEarned: (progress) => progress.exams.some((exam) => exam.percent >= 50),
  },
  {
    id: "week-streak",
    title: "7 dni nauki",
    description: "Utrzymaj serię nauki przez 7 dni.",
    accent: "red",
    isEarned: (progress) => progress.streak.current >= 7 || progress.streak.best >= 7,
  },
];

export function getEarnedBadges(progress: Parameters<Badge["isEarned"]>[0]): Badge[] {
  return badges.filter((badge) => badge.isEarned(progress));
}
