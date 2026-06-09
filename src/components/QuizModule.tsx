import { ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import type { QuestionCategory, UserAnswer } from "../types";
import { checkQuestionAnswer, generateQuestionPool, QUESTION_POOL_SIZE } from "../lib/questionBank";
import { QuestionCard } from "./QuestionCard";

interface QuizModuleProps {
  onAnswerResult: (correct: boolean, category: QuestionCategory, xp?: number) => void;
}

export function QuizModule({ onAnswerResult }: QuizModuleProps) {
  const [poolSeed, setPoolSeed] = useState(1);
  const questions = useMemo(() => generateQuestionPool(QUESTION_POOL_SIZE), [poolSeed]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<UserAnswer>(null);
  const [submitted, setSubmitted] = useState(false);
  const [sessionScore, setSessionScore] = useState({ correct: 0, total: 0 });
  const question = questions[index];
  const isCorrect = submitted ? checkQuestionAnswer(question, answer) : false;

  function submit() {
    if (submitted) {
      return;
    }
    const correct = checkQuestionAnswer(question, answer);
    onAnswerResult(correct, question.category, correct ? 10 : 2);
    setSessionScore((current) => ({
      correct: current.correct + (correct ? 1 : 0),
      total: current.total + 1,
    }));
    setSubmitted(true);
  }

  function nextQuestion() {
    const nextIndex = index + 1;
    if (nextIndex >= questions.length) {
      setPoolSeed((current) => current + 1);
      setIndex(0);
    } else {
      setIndex(nextIndex);
    }
    setAnswer(null);
    setSubmitted(false);
  }

  function restartSession() {
    setPoolSeed((current) => current + 1);
    setIndex(0);
    setAnswer(null);
    setSubmitted(false);
    setSessionScore({ correct: 0, total: 0 });
  }

  return (
    <div className="space-y-4">
      <section className="panel p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="kicker">Quiz IPv4</p>
            <h1 className="mt-2 text-3xl font-black text-white">Losowe pytania egzaminacyjne</h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Generator tworzy pulę {QUESTION_POOL_SIZE}+ pytań z odpowiedziami ABCD, prawda/fałsz,
              wpisywaniem i dopasowywaniem.
            </p>
          </div>
          <button className="btn-secondary" type="button" onClick={restartSession}>
            <RotateCcw size={18} />
            Nowa sesja
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-navy-950/50 p-4">
            <p className="text-sm text-slate-400">Pytanie</p>
            <p className="mt-1 text-2xl font-black text-white">
              {index + 1}/{questions.length}
            </p>
          </div>
          <div className="rounded-lg border border-white/10 bg-navy-950/50 p-4">
            <p className="text-sm text-slate-400">Wynik sesji</p>
            <p className="mt-1 text-2xl font-black text-white">
              {sessionScore.correct}/{sessionScore.total}
            </p>
          </div>
          <div className="rounded-lg border border-white/10 bg-navy-950/50 p-4">
            <p className="text-sm text-slate-400">Typ pytania</p>
            <p className="mt-1 text-2xl font-black text-white">{question.type.replace("_", " ")}</p>
          </div>
        </div>
      </section>

      <QuestionCard
        answer={answer}
        isCorrect={isCorrect}
        locked={submitted}
        question={question}
        reveal={submitted}
        onAnswerChange={setAnswer}
      />

      <div className="flex flex-wrap gap-3">
        {!submitted ? (
          <button className="btn-primary" type="button" onClick={submit}>
            <CheckCircle2 size={18} />
            Sprawdź
          </button>
        ) : (
          <button className="btn-primary" type="button" onClick={nextQuestion}>
            Następne pytanie
            <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
