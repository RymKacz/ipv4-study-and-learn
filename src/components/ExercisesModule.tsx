import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { useState } from "react";
import type { QuestionCategory } from "../types";
import { generateSubnetTask, type SubnetTask } from "../lib/ipv4";

interface ExercisesModuleProps {
  onAnswerResult: (correct: boolean, category: QuestionCategory, xp?: number) => void;
}

const fields: Array<{
  key: "network" | "broadcast" | "firstHost" | "lastHost";
  label: string;
  category: QuestionCategory;
}> = [
  { key: "network", label: "Adres sieci", category: "network" },
  { key: "broadcast", label: "Broadcast", category: "broadcast" },
  { key: "firstHost", label: "Pierwszy host", category: "network" },
  { key: "lastHost", label: "Ostatni host", category: "network" },
];

function normalizeIp(value: string): string {
  return value.trim();
}

export function ExercisesModule({ onAnswerResult }: ExercisesModuleProps) {
  const [task, setTask] = useState<SubnetTask>(() => generateSubnetTask());
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  function submit() {
    if (submitted) {
      return;
    }

    fields.forEach((field) => {
      const correct = normalizeIp(answers[field.key] ?? "") === task.solution[field.key];
      onAnswerResult(correct, field.category, correct ? 8 : 2);
    });
    setSubmitted(true);
  }

  function nextTask() {
    setTask(generateSubnetTask());
    setAnswers({});
    setSubmitted(false);
  }

  const correctCount = fields.filter(
    (field) => normalizeIp(answers[field.key] ?? "") === task.solution[field.key],
  ).length;

  return (
    <div className="space-y-4">
      <section className="panel p-5 sm:p-7">
        <p className="kicker">Generator zadań</p>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-white">Ćwiczenia z adresowania IPv4</h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Oblicz adres sieci, broadcast oraz pierwszy i ostatni host. Po sprawdzeniu zobaczysz pełne
              rozwiązanie krok po kroku.
            </p>
          </div>
          <button className="btn-secondary" type="button" onClick={nextTask}>
            <RotateCcw size={18} />
            Nowe zadanie
          </button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-navy-950/50 p-4">
            <p className="text-sm text-slate-400">Adres IP</p>
            <p className="mt-1 font-mono text-xl font-bold text-white">{task.ip}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-navy-950/50 p-4">
            <p className="text-sm text-slate-400">Maska</p>
            <p className="mt-1 font-mono text-xl font-bold text-white">{task.mask}</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-navy-950/50 p-4">
            <p className="text-sm text-slate-400">CIDR</p>
            <p className="mt-1 font-mono text-xl font-bold text-white">/{task.cidr}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_0.95fr]">
        <div className="panel p-5">
          <h2 className="text-xl font-black text-white">Twoja odpowiedź</h2>
          <div className="mt-4 grid gap-4">
            {fields.map((field) => {
              const value = answers[field.key] ?? "";
              const isCorrect = normalizeIp(value) === task.solution[field.key];
              return (
                <label key={field.key} className="grid gap-2">
                  <span className="text-sm font-semibold text-slate-200">{field.label}</span>
                  <div className="relative">
                    <input
                      className="input pr-11 font-mono"
                      disabled={submitted}
                      placeholder="np. 192.168.1.0"
                      value={value}
                      onChange={(event) =>
                        setAnswers((current) => ({ ...current, [field.key]: event.target.value }))
                      }
                    />
                    {submitted && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2">
                        {isCorrect ? (
                          <CheckCircle2 className="text-green-300" size={19} />
                        ) : (
                          <XCircle className="text-red-300" size={19} />
                        )}
                      </span>
                    )}
                  </div>
                </label>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button className="btn-primary" type="button" onClick={submit} disabled={submitted}>
              <CheckCircle2 size={18} />
              Sprawdź odpowiedź
            </button>
            {submitted && (
              <button className="btn-secondary" type="button" onClick={nextTask}>
                Następne zadanie
                <ArrowRight size={18} />
              </button>
            )}
          </div>
          {submitted && (
            <p className="mt-4 rounded-lg bg-blue-500/10 p-3 text-sm text-blue-100">
              Wynik: {correctCount}/{fields.length}. Nawet jeśli coś nie wyszło, poniżej masz dokładny tok
              obliczeń.
            </p>
          )}
        </div>

        <div className="panel p-5">
          <h2 className="text-xl font-black text-white">Rozwiązanie krok po kroku</h2>
          {submitted ? (
            <div className="mt-4 space-y-3">
              <div className="grid gap-2 text-sm">
                {fields.map((field) => (
                  <div
                    key={field.key}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-navy-950/50 p-3"
                  >
                    <span className="text-slate-400">{field.label}</span>
                    <span className="font-mono font-bold text-white">{task.solution[field.key]}</span>
                  </div>
                ))}
              </div>
              <ol className="space-y-2 text-sm leading-6 text-slate-300">
                {task.solution.steps.map((step) => (
                  <li key={step} className="rounded-lg bg-navy-950/50 p-3">
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <p className="mt-4 rounded-lg border border-white/10 bg-navy-950/50 p-4 text-sm text-slate-400">
              Rozwiązanie pojawi się po sprawdzeniu odpowiedzi.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
