import { CheckCircle2, GraduationCap, LockKeyhole, Play } from "lucide-react";
import { useMemo, useState } from "react";
import { lessons } from "../data/lessons";

interface TheoryModuleProps {
  completedLessons: string[];
  onCompleteLesson: (lessonId: string, score: number, total: number) => void;
}

export function TheoryModule({ completedLessons, onCompleteLesson }: TheoryModuleProps) {
  const [selectedLessonId, setSelectedLessonId] = useState(lessons[0].id);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ lessonId: string; score: number; total: number } | null>(null);
  const [reportedLessons, setReportedLessons] = useState<string[]>([]);
  const lesson = useMemo(
    () => lessons.find((item) => item.id === selectedLessonId) ?? lessons[0],
    [selectedLessonId],
  );
  const isCompleted = completedLessons.includes(lesson.id);

  function selectLesson(lessonId: string) {
    setSelectedLessonId(lessonId);
    setAnswers({});
    setResult(null);
  }

  function submitQuiz() {
    const score = lesson.quiz.filter((question) => answers[question.id] === question.answer).length;
    const total = lesson.quiz.length;
    setResult({ lessonId: lesson.id, score, total });

    if (!reportedLessons.includes(lesson.id)) {
      onCompleteLesson(lesson.id, score, total);
      setReportedLessons((current) => [...current, lesson.id]);
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[300px_1fr]">
      <aside className="panel p-4">
        <p className="kicker">Moduł teorii</p>
        <h1 className="mt-2 text-2xl font-black text-white">Lekcje IPv4</h1>
        <div className="mt-4 grid gap-2">
          {lessons.map((item, index) => {
            const completed = completedLessons.includes(item.id);
            const active = item.id === lesson.id;
            return (
              <button
                key={item.id}
                className={`flex items-center gap-3 rounded-lg border px-3 py-3 text-left transition ${
                  active
                    ? "border-blue-300 bg-blue-500/15"
                    : "border-white/10 bg-navy-950/50 hover:border-blue-300/50"
                }`}
                type="button"
                onClick={() => selectLesson(item.id)}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black ${
                    completed ? "bg-green-500 text-white" : "bg-white/10 text-slate-300"
                  }`}
                >
                  {completed ? <CheckCircle2 size={17} /> : index + 1}
                </span>
                <span>
                  <span className="block font-semibold text-white">{item.shortTitle}</span>
                  <span className="text-xs text-slate-400">{completed ? "ukończona" : "do przerobienia"}</span>
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <article className="space-y-4">
        <section className="panel p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="kicker">Teoria</p>
              <h2 className="mt-2 text-3xl font-black text-white">{lesson.title}</h2>
            </div>
            <div
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${
                isCompleted ? "bg-green-500/15 text-green-300" : "bg-white/[0.07] text-slate-300"
              }`}
            >
              {isCompleted ? <CheckCircle2 size={18} /> : <LockKeyhole size={18} />}
              {isCompleted ? "Ukończona" : "Mini quiz odblokuje postęp"}
            </div>
          </div>

          <p className="mt-5 text-base leading-7 text-slate-300">{lesson.description}</p>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
            <div className="soft-panel p-4">
              <h3 className="flex items-center gap-2 font-bold text-white">
                <Play size={18} />
                Przykłady
              </h3>
              <ul className="mt-3 space-y-3 text-sm leading-6 text-slate-300">
                {lesson.examples.map((example) => (
                  <li key={example} className="rounded-lg bg-navy-950/50 p-3">
                    {example}
                  </li>
                ))}
              </ul>
            </div>
            <div className="soft-panel p-4">
              <h3 className="font-bold text-white">Grafika ASCII</h3>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-navy-950/80 p-4 text-xs leading-5 text-blue-100">
                {lesson.ascii.trim()}
              </pre>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-green-300/20 bg-green-500/10 p-4">
            <h3 className="font-bold text-green-100">Krótkie podsumowanie</h3>
            <ul className="mt-3 grid gap-2 text-sm text-slate-200">
              {lesson.summary.map((item) => (
                <li key={item} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 shrink-0 text-green-300" size={17} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="panel p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/15 text-blue-200">
              <GraduationCap size={21} />
            </div>
            <div>
              <p className="kicker">Mini quiz</p>
              <h3 className="text-xl font-black text-white">Sprawdź tę lekcję</h3>
            </div>
          </div>

          <div className="mt-5 grid gap-4">
            {lesson.quiz.map((question) => {
              const correct = result?.lessonId === lesson.id && answers[question.id] === question.answer;
              const wrong =
                result?.lessonId === lesson.id &&
                answers[question.id] !== undefined &&
                answers[question.id] !== question.answer;
              return (
                <div key={question.id} className="rounded-lg border border-white/10 bg-navy-950/50 p-4">
                  <p className="font-semibold text-white">{question.prompt}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {(question.options ?? []).map((option) => (
                      <button
                        key={option}
                        className={`rounded-lg border px-3 py-2 text-left text-sm font-semibold ${
                          answers[question.id] === option
                            ? "border-blue-300 bg-blue-500/20 text-white"
                            : "border-white/10 bg-white/[0.05] text-slate-300"
                        }`}
                        type="button"
                        onClick={() => setAnswers((current) => ({ ...current, [question.id]: option }))}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  {result?.lessonId === lesson.id && (
                    <div
                      className={`mt-3 rounded-lg p-3 text-sm ${
                        correct ? "bg-green-500/10 text-green-200" : "bg-red-500/10 text-red-200"
                      }`}
                    >
                      {correct ? "Dobrze." : wrong ? `Poprawnie: ${question.answer}.` : "Brak odpowiedzi."}{" "}
                      {question.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button className="btn-primary" type="button" onClick={submitQuiz}>
              <CheckCircle2 size={18} />
              Sprawdź mini quiz
            </button>
            {result?.lessonId === lesson.id && (
              <span className="text-sm text-slate-300">
                Wynik: {result.score}/{result.total}
              </span>
            )}
          </div>
        </section>
      </article>
    </div>
  );
}
