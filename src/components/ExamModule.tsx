import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Play, XCircle } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { QuestionCategory, QuizQuestion, UserAnswer } from "../types";
import {
  checkQuestionAnswer,
  generateQuestionPool,
  getCorrectAnswerLabel,
  getCategoryLabel,
} from "../lib/questionBank";
import { QuestionCard } from "./QuestionCard";

interface ExamModuleProps {
  onExamFinish: (score: number, total: number, wrongCategories: QuestionCategory[]) => void;
}

interface ReviewItem {
  question: QuizQuestion;
  answer: UserAnswer;
  correct: boolean;
}

function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

function gradeFromPercent(percent: number): string {
  if (percent >= 90) return "celujący";
  if (percent >= 80) return "bardzo dobry";
  if (percent >= 70) return "dobry";
  if (percent >= 60) return "dostateczny";
  if (percent >= 50) return "dopuszczający";
  return "do poprawy";
}

export function ExamModule({ onExamFinish }: ExamModuleProps) {
  const questionPool = useMemo(() => generateQuestionPool(560), []);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, UserAnswer>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(60 * 60);
  const [running, setRunning] = useState(false);
  const [review, setReview] = useState<ReviewItem[] | null>(null);

  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((question) => answers[question.id] !== undefined).length;

  const finishExam = useCallback(() => {
    if (!questions.length || review) {
      return;
    }

    const finalReview = questions.map((question) => {
      const answer = answers[question.id] ?? null;
      return {
        question,
        answer,
        correct: checkQuestionAnswer(question, answer),
      };
    });
    const score = finalReview.filter((item) => item.correct).length;
    const wrongCategories = finalReview
      .filter((item) => !item.correct)
      .map((item) => item.question.category);

    setReview(finalReview);
    setRunning(false);
    onExamFinish(score, questions.length, wrongCategories);
  }, [answers, onExamFinish, questions, review]);

  useEffect(() => {
    if (!running) {
      return;
    }

    const timer = window.setInterval(() => {
      setRemainingSeconds((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (running && remainingSeconds === 0) {
      finishExam();
    }
  }, [finishExam, remainingSeconds, running]);

  function startExam() {
    setQuestions(shuffle(questionPool).slice(0, 40));
    setAnswers({});
    setCurrentIndex(0);
    setRemainingSeconds(60 * 60);
    setReview(null);
    setRunning(true);
  }

  if (!running && !review) {
    return (
      <section className="panel p-5 sm:p-7">
        <p className="kicker">Egzamin próbny</p>
        <h1 className="mt-2 text-3xl font-black text-white">40 pytań w 60 minut</h1>
        <p className="mt-3 max-w-2xl text-slate-300">
          Tryb egzaminu miesza pytania z całej aplikacji. Po zakończeniu zobaczysz wynik procentowy,
          ocenę i listę błędów z wyjaśnieniami.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-navy-950/50 p-4">
            <p className="text-sm text-slate-400">Pytania</p>
            <p className="mt-1 text-3xl font-black text-white">40</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-navy-950/50 p-4">
            <p className="text-sm text-slate-400">Limit czasu</p>
            <p className="mt-1 text-3xl font-black text-white">60 min</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-navy-950/50 p-4">
            <p className="text-sm text-slate-400">Próg zaliczenia</p>
            <p className="mt-1 text-3xl font-black text-white">50%</p>
          </div>
        </div>
        <button className="btn-primary mt-6" type="button" onClick={startExam}>
          <Play size={18} />
          Rozpocznij egzamin
        </button>
      </section>
    );
  }

  if (review) {
    const score = review.filter((item) => item.correct).length;
    const percent = Math.round((score / review.length) * 100);
    const wrongItems = review.filter((item) => !item.correct);

    return (
      <div className="space-y-4">
        <section className="panel p-5 sm:p-7">
          <p className="kicker">Wynik egzaminu</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl font-black text-white">{percent}%</h1>
              <p className="mt-2 text-slate-300">
                Poprawne odpowiedzi: {score}/{review.length}. Ocena końcowa:{" "}
                <span className="font-bold text-blue-200">{gradeFromPercent(percent)}</span>.
              </p>
            </div>
            <button className="btn-primary" type="button" onClick={startExam}>
              Nowy egzamin
            </button>
          </div>
        </section>

        <section className="panel p-5">
          <h2 className="text-xl font-black text-white">Lista błędów</h2>
          {wrongItems.length === 0 ? (
            <p className="mt-4 rounded-lg bg-green-500/10 p-4 text-green-200">
              Wszystkie odpowiedzi są poprawne.
            </p>
          ) : (
            <div className="mt-4 grid gap-3">
              {wrongItems.map((item, index) => (
                <div key={item.question.id} className="rounded-lg border border-red-300/20 bg-red-500/10 p-4">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-red-200">
                    <XCircle size={18} />
                    Błąd {index + 1} · {getCategoryLabel(item.question.category)}
                  </div>
                  <p className="mt-2 font-semibold text-white">{item.question.prompt}</p>
                  <p className="mt-2 text-sm text-slate-300">
                    Poprawna odpowiedź:{" "}
                    <span className="font-mono text-green-200">{getCorrectAnswerLabel(item.question)}</span>
                  </p>
                  <p className="mt-2 text-sm text-slate-300">{item.question.explanation}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-500/15 text-blue-200">
              <Clock size={21} />
            </div>
            <div>
              <p className="text-sm text-slate-400">Pozostały czas</p>
              <p className="text-2xl font-black text-white">{formatTime(remainingSeconds)}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="rounded-lg bg-white/[0.07] px-3 py-2">
              Pytanie {currentIndex + 1}/40
            </span>
            <span className="rounded-lg bg-white/[0.07] px-3 py-2">Odpowiedzi {answeredCount}/40</span>
          </div>
        </div>
      </section>

      {currentQuestion && (
        <QuestionCard
          answer={answers[currentQuestion.id] ?? null}
          question={currentQuestion}
          onAnswerChange={(answer) => setAnswers((current) => ({ ...current, [currentQuestion.id]: answer }))}
        />
      )}

      <div className="flex flex-wrap justify-between gap-3">
        <button
          className="btn-secondary"
          disabled={currentIndex === 0}
          type="button"
          onClick={() => setCurrentIndex((current) => Math.max(0, current - 1))}
        >
          <ArrowLeft size={18} />
          Poprzednie
        </button>
        <div className="flex flex-wrap gap-3">
          {currentIndex < questions.length - 1 ? (
            <button
              className="btn-primary"
              type="button"
              onClick={() => setCurrentIndex((current) => Math.min(questions.length - 1, current + 1))}
            >
              Następne
              <ArrowRight size={18} />
            </button>
          ) : (
            <button className="btn-primary" type="button" onClick={finishExam}>
              <CheckCircle2 size={18} />
              Zakończ egzamin
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
