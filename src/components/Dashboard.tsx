import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  Flame,
  Hash,
  HelpCircle,
  PenTool,
  ShieldCheck,
  Timer,
  Trophy,
} from "lucide-react";
import type { Badge, ProgressState, View } from "../types";
import {
  formatStudyTime,
  getAccuracy,
  getLearningProgress,
  getLevel,
  getXpForNextLevel,
} from "../lib/storage";
import { ProgressRing } from "./ProgressRing";

interface DashboardProps {
  progress: ProgressState;
  earnedBadges: Badge[];
  onNavigate: (view: View) => void;
}

const actions: Array<{ view: View; title: string; description: string; icon: typeof BookOpen }> = [
  {
    view: "theory",
    title: "Nauka teorii",
    description: "8 lekcji od podstaw IPv4 do subnettingu.",
    icon: BookOpen,
  },
  {
    view: "exercises",
    title: "Ćwiczenia",
    description: "Losowe zadania z obliczaniem podsieci.",
    icon: PenTool,
  },
  {
    view: "quiz",
    title: "Quiz",
    description: "Pytania ABCD, prawda/fałsz, wpisywanie i dopasowania.",
    icon: HelpCircle,
  },
  {
    view: "exam",
    title: "Egzamin próbny",
    description: "40 pytań, limit 60 minut i lista błędów.",
    icon: Timer,
  },
  {
    view: "stats",
    title: "Statystyki",
    description: "Poprawność, błędy, czas nauki i ukończone lekcje.",
    icon: BarChart3,
  },
  {
    view: "calculator",
    title: "Kalkulator IPv4",
    description: "Szybkie obliczenia adresu sieci, broadcastu i hostów.",
    icon: Calculator,
  },
  {
    view: "binary",
    title: "Nauka binarna",
    description: "Zamiana dziesiętna i binarna z punktami.",
    icon: Hash,
  },
];

export function Dashboard({ progress, earnedBadges, onNavigate }: DashboardProps) {
  const learningProgress = getLearningProgress(progress);
  const level = getLevel(progress);

  return (
    <div className="space-y-4">
      <section className="panel overflow-hidden p-5 sm:p-7">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="kicker">Adresowanie IPv4 od podstaw</p>
            <h1 className="mt-3 max-w-3xl text-3xl font-black leading-tight text-white sm:text-5xl">
              Naucz się masek, CIDR i subnettingu krok po kroku.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
              Aplikacja prowadzi przez teorię, ćwiczenia, quizy i próbny egzamin zawodowy.
              Wszystkie postępy zapisują się w tej przeglądarce.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button className="btn-primary" type="button" onClick={() => onNavigate("theory")}>
                <BookOpen size={18} />
                Zacznij naukę
              </button>
              <button className="btn-secondary" type="button" onClick={() => onNavigate("exercises")}>
                <PenTool size={18} />
                Losowe zadanie
              </button>
            </div>
          </div>
          <div className="soft-panel p-5">
            <ProgressRing value={learningProgress} label="Twój kurs IPv4" />
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="panel p-4">
          <Trophy className="text-yellow-300" />
          <p className="mt-4 text-3xl font-black text-white">{level}</p>
          <p className="text-sm text-slate-400">Aktualny poziom</p>
          <p className="mt-2 text-xs text-blue-200">{getXpForNextLevel(progress)} XP do kolejnego</p>
        </div>
        <div className="panel p-4">
          <ShieldCheck className="text-green-300" />
          <p className="mt-4 text-3xl font-black text-white">{progress.solvedTasks}</p>
          <p className="text-sm text-slate-400">Rozwiązane zadania</p>
        </div>
        <div className="panel p-4">
          <BarChart3 className="text-blue-300" />
          <p className="mt-4 text-3xl font-black text-white">{getAccuracy(progress)}%</p>
          <p className="text-sm text-slate-400">Poprawność</p>
        </div>
        <div className="panel p-4">
          <Flame className="text-red-300" />
          <p className="mt-4 text-3xl font-black text-white">{progress.streak.current}</p>
          <p className="text-sm text-slate-400">Dni nauki z rzędu</p>
        </div>
      </section>

      <section className="grid gap-3 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-3 sm:grid-cols-2">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.view}
                className="panel group flex min-h-32 items-start gap-4 p-4 text-left transition hover:border-blue-300/50 hover:bg-blue-500/10"
                type="button"
                onClick={() => onNavigate(action.view)}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-200">
                  <Icon size={21} />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-2 font-bold text-white">
                    {action.title}
                    <ArrowRight className="transition group-hover:translate-x-1" size={16} />
                  </span>
                  <span className="mt-2 block text-sm leading-6 text-slate-400">{action.description}</span>
                </span>
              </button>
            );
          })}
        </div>

        <aside className="panel p-4">
          <p className="kicker">Odznaki</p>
          <h2 className="mt-2 text-xl font-black text-white">{earnedBadges.length} zdobytych</h2>
          <div className="mt-4 grid gap-2">
            {earnedBadges.length === 0 ? (
              <p className="rounded-lg border border-white/10 bg-navy-950/50 p-3 text-sm text-slate-400">
                Pierwsza odznaka pojawi się po rozwiązaniu zadania.
              </p>
            ) : (
              earnedBadges.slice(0, 5).map((badge) => (
                <div key={badge.id} className="rounded-lg border border-white/10 bg-navy-950/50 p-3">
                  <p className="font-semibold text-white">{badge.title}</p>
                  <p className="mt-1 text-xs text-slate-400">{badge.description}</p>
                </div>
              ))
            )}
          </div>
          <div className="mt-4 rounded-lg border border-white/10 bg-navy-950/50 p-3">
            <p className="text-sm text-slate-400">Czas nauki</p>
            <p className="mt-1 text-lg font-bold text-white">{formatStudyTime(progress.studySeconds)}</p>
          </div>
        </aside>
      </section>
    </div>
  );
}
