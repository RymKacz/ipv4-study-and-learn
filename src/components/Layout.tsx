import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BookOpen,
  Calculator,
  Flame,
  Hash,
  HelpCircle,
  Home,
  Medal,
  PenTool,
  Timer,
  Trophy,
} from "lucide-react";
import type { Badge, ProgressState, View } from "../types";
import { getLevel } from "../lib/storage";

interface LayoutProps {
  activeView: View;
  progress: ProgressState;
  earnedBadges: Badge[];
  onNavigate: (view: View) => void;
  children: React.ReactNode;
}

const navigation: Array<{ id: View; label: string; icon: LucideIcon }> = [
  { id: "home", label: "Start", icon: Home },
  { id: "theory", label: "Teoria", icon: BookOpen },
  { id: "exercises", label: "Ćwiczenia", icon: PenTool },
  { id: "quiz", label: "Quiz", icon: HelpCircle },
  { id: "exam", label: "Egzamin", icon: Timer },
  { id: "calculator", label: "Kalkulator", icon: Calculator },
  { id: "binary", label: "Binarne", icon: Hash },
  { id: "stats", label: "Statystyki", icon: BarChart3 },
];

export function Layout({
  activeView,
  progress,
  earnedBadges,
  onNavigate,
  children,
}: LayoutProps) {
  return (
    <div className="min-h-screen text-slate-100">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-4 px-4 py-4 lg:grid-cols-[260px_1fr] lg:px-6">
        <aside className="panel hidden p-4 lg:block">
          <button
            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left"
            type="button"
            onClick={() => onNavigate("home")}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-500 text-white">
              <Trophy size={22} />
            </div>
            <div>
              <p className="text-lg font-black text-white">IPv4 Trainer</p>
              <p className="text-xs text-slate-400">Technikum informatyczne</p>
            </div>
          </button>

          <nav className="mt-6 grid gap-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = item.id === activeView;
              return (
                <button
                  key={item.id}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold transition ${
                    active
                      ? "bg-blue-500 text-white"
                      : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
                  }`}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 rounded-lg border border-blue-300/20 bg-blue-500/10 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-100">Poziom</span>
              <span className="text-2xl font-black text-white">{getLevel(progress)}</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-white/10">
              <div
                className="h-2 rounded-full bg-blue-400"
                style={{ width: `${Math.min(100, (progress.xp % 250) / 2.5)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-400">{progress.xp} XP</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-lg border border-white/10 bg-navy-950/50 p-3">
              <Flame className="text-red-300" size={18} />
              <p className="mt-2 font-bold text-white">{progress.streak.current} dni</p>
              <p className="text-xs text-slate-400">streak</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-navy-950/50 p-3">
              <Medal className="text-yellow-300" size={18} />
              <p className="mt-2 font-bold text-white">{earnedBadges.length}</p>
              <p className="text-xs text-slate-400">odznaki</p>
            </div>
          </div>
        </aside>

        <main className="min-w-0">
          <header className="panel sticky top-3 z-20 mb-4 p-3 lg:hidden">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500">
                  <Trophy size={20} />
                </div>
                <div>
                  <p className="font-black text-white">IPv4 Trainer</p>
                  <p className="text-xs text-slate-400">Poziom {getLevel(progress)}</p>
                </div>
              </div>
              <div className="rounded-lg bg-white/[0.07] px-3 py-2 text-sm font-bold">
                {progress.xp} XP
              </div>
            </div>
            <nav className="flex gap-2 overflow-x-auto pb-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={`inline-flex min-w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${
                      activeView === item.id ? "bg-blue-500 text-white" : "bg-white/[0.06] text-slate-300"
                    }`}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                  >
                    <Icon size={16} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
