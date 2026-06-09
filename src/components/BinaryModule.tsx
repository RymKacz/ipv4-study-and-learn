import { CheckCircle2, Hash, RotateCcw, XCircle } from "lucide-react";
import { useState } from "react";
import { generateBinaryTask, type BinaryTask } from "../lib/ipv4";

interface BinaryModuleProps {
  binaryPoints: number;
  onBinaryResult: (correct: boolean) => void;
}

function normalize(value: string): string {
  return value.trim().replace(/\s+/g, "");
}

export function BinaryModule({ binaryPoints, onBinaryResult }: BinaryModuleProps) {
  const [task, setTask] = useState<BinaryTask>(() => generateBinaryTask());
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [session, setSession] = useState({ correct: 0, total: 0 });
  const correct = normalize(answer) === normalize(task.answer);

  function submit() {
    if (submitted) {
      return;
    }
    onBinaryResult(correct);
    setSession((current) => ({
      correct: current.correct + (correct ? 1 : 0),
      total: current.total + 1,
    }));
    setSubmitted(true);
  }

  function nextTask() {
    setTask(generateBinaryTask());
    setAnswer("");
    setSubmitted(false);
  }

  return (
    <div className="space-y-4">
      <section className="panel p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="kicker">Nauka binarna</p>
            <h1 className="mt-2 text-3xl font-black text-white">Zamiana binarny ↔ dziesiętny</h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Ćwicz oktety używane w adresach IPv4. Za poprawne odpowiedzi zdobywasz punkty i XP.
            </p>
          </div>
          <div className="rounded-lg border border-green-300/20 bg-green-500/10 px-4 py-3">
            <p className="text-sm text-green-200">Punkty binarne</p>
            <p className="text-2xl font-black text-white">{binaryPoints}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <div className="panel p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-500/15 text-blue-200">
              <Hash size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-400">
                {task.mode === "dec-to-bin" ? "Dziesiętny na binarny" : "Binarny na dziesiętny"}
              </p>
              <h2 className="text-xl font-black text-white">{task.prompt}</h2>
            </div>
          </div>

          <label className="mt-6 grid gap-2">
            <span className="text-sm font-semibold text-slate-200">Odpowiedź</span>
            <input
              className="input font-mono"
              disabled={submitted}
              placeholder={task.mode === "dec-to-bin" ? "np. 11000000" : "np. 192"}
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  submit();
                }
              }}
            />
          </label>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button className="btn-primary" type="button" onClick={submit} disabled={submitted}>
              <CheckCircle2 size={18} />
              Sprawdź
            </button>
            <button className="btn-secondary" type="button" onClick={nextTask}>
              <RotateCcw size={18} />
              Nowe zadanie
            </button>
          </div>

          {submitted && (
            <div
              className={`mt-4 flex items-start gap-3 rounded-lg p-4 ${
                correct ? "bg-green-500/10 text-green-200" : "bg-red-500/10 text-red-200"
              }`}
            >
              {correct ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              <p>
                {correct ? "Poprawnie." : `Nie tym razem. Poprawna odpowiedź: ${task.answer}.`}
              </p>
            </div>
          )}
        </div>

        <div className="panel p-5">
          <h2 className="text-xl font-black text-white">Wyjaśnienie</h2>
          {submitted ? (
            <ol className="mt-4 space-y-2 text-sm leading-6 text-slate-300">
              {task.explanation.map((line) => (
                <li key={line} className="rounded-lg bg-navy-950/50 p-3">
                  {line}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 rounded-lg border border-white/10 bg-navy-950/50 p-4 text-sm text-slate-400">
              Po odpowiedzi zobaczysz sumowanie wag bitów lub zapis oktetu.
            </p>
          )}

          <div className="mt-4 rounded-lg border border-white/10 bg-navy-950/50 p-4">
            <p className="text-sm text-slate-400">Wynik sesji</p>
            <p className="mt-1 text-2xl font-black text-white">
              {session.correct}/{session.total}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
