import { Award, BarChart3, BookOpen, Clock, Target, Trophy } from "lucide-react";
import { badges } from "../data/badges";
import { lessons } from "../data/lessons";
import type { Badge, ProgressState } from "../types";
import {
  formatStudyTime,
  getAccuracy,
  getLearningProgress,
  getLevel,
  questionCategories,
} from "../lib/storage";
import { getCategoryLabel } from "../lib/questionBank";

interface StatisticsModuleProps {
  progress: ProgressState;
  earnedBadges: Badge[];
}

const badgeAccentClasses: Record<Badge["accent"], string> = {
  blue: "border-blue-300/20 bg-blue-500/10 text-blue-100",
  green: "border-green-300/20 bg-green-500/10 text-green-100",
  yellow: "border-yellow-300/20 bg-yellow-500/10 text-yellow-100",
  red: "border-red-300/20 bg-red-500/10 text-red-100",
};

export function StatisticsModule({ progress, earnedBadges }: StatisticsModuleProps) {
  const mistakeRows = questionCategories
    .map((category) => ({ category, count: progress.mistakes[category] }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
  const maxMistakes = Math.max(1, ...mistakeRows.map((item) => item.count));

  return (
    <div className="space-y-4">
      <section className="panel p-5 sm:p-7">
        <p className="kicker">Statystyki</p>
        <h1 className="mt-2 text-3xl font-black text-white">Twój postęp w IPv4</h1>
        <p className="mt-3 max-w-2xl text-slate-300">
          Tutaj widać poprawność, najczęstsze błędy, czas nauki, lekcje, egzaminy i osiągnięcia.
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <div className="panel p-4">
          <Target className="text-green-300" />
          <p className="mt-4 text-3xl font-black text-white">{getAccuracy(progress)}%</p>
          <p className="text-sm text-slate-400">Poprawność</p>
        </div>
        <div className="panel p-4">
          <BarChart3 className="text-blue-300" />
          <p className="mt-4 text-3xl font-black text-white">{getLearningProgress(progress)}%</p>
          <p className="text-sm text-slate-400">Postęp kursu</p>
        </div>
        <div className="panel p-4">
          <Trophy className="text-yellow-300" />
          <p className="mt-4 text-3xl font-black text-white">{getLevel(progress)}</p>
          <p className="text-sm text-slate-400">Poziom</p>
        </div>
        <div className="panel p-4">
          <BookOpen className="text-blue-300" />
          <p className="mt-4 text-3xl font-black text-white">
            {progress.completedLessons.length}/{lessons.length}
          </p>
          <p className="text-sm text-slate-400">Ukończone lekcje</p>
        </div>
        <div className="panel p-4">
          <Clock className="text-red-300" />
          <p className="mt-4 text-3xl font-black text-white">{formatStudyTime(progress.studySeconds)}</p>
          <p className="text-sm text-slate-400">Czas nauki</p>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <div className="panel p-5">
          <h2 className="text-xl font-black text-white">Najczęściej popełniane błędy</h2>
          {mistakeRows.length === 0 ? (
            <p className="mt-4 rounded-lg border border-white/10 bg-navy-950/50 p-4 text-sm text-slate-400">
              Jeszcze nie ma błędów. Rozwiąż kilka pytań, a aplikacja pokaże słabsze obszary.
            </p>
          ) : (
            <div className="mt-4 grid gap-3">
              {mistakeRows.map((item) => (
                <div key={item.category} className="rounded-lg border border-white/10 bg-navy-950/50 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-white">{getCategoryLabel(item.category)}</span>
                    <span className="text-sm text-red-200">{item.count} błędów</span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-white/10">
                    <div
                      className="h-2 rounded-full bg-red-400"
                      style={{ width: `${(item.count / maxMistakes) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel p-5">
          <h2 className="text-xl font-black text-white">Egzaminy próbne</h2>
          {progress.exams.length === 0 ? (
            <p className="mt-4 rounded-lg border border-white/10 bg-navy-950/50 p-4 text-sm text-slate-400">
              Po ukończeniu egzaminu zobaczysz tutaj ostatnie wyniki.
            </p>
          ) : (
            <div className="mt-4 grid gap-2">
              {progress.exams.map((exam) => (
                <div key={exam.date} className="rounded-lg border border-white/10 bg-navy-950/50 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-slate-400">
                      {new Date(exam.date).toLocaleDateString("pl-PL")}
                    </span>
                    <span className="font-black text-white">{exam.percent}%</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-300">
                    {exam.score}/{exam.total} poprawnych
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="panel p-5">
        <h2 className="flex items-center gap-2 text-xl font-black text-white">
          <Award className="text-yellow-300" />
          Osiągnięcia i odznaki
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {badges.map((badge) => {
            const earned = earnedBadges.some((item) => item.id === badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-lg border p-4 ${
                  earned ? badgeAccentClasses[badge.accent] : "border-white/10 bg-navy-950/50 text-slate-500"
                }`}
              >
                <p className="font-bold">{badge.title}</p>
                <p className="mt-1 text-sm">{badge.description}</p>
                <p className="mt-3 text-xs font-semibold">{earned ? "Zdobyta" : "Jeszcze zablokowana"}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
