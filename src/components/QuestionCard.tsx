import { CheckCircle2, XCircle } from "lucide-react";
import type { QuizQuestion, UserAnswer } from "../types";
import { getCorrectAnswerLabel } from "../lib/questionBank";

interface QuestionCardProps {
  question: QuizQuestion;
  answer: UserAnswer;
  onAnswerChange: (answer: UserAnswer) => void;
  locked?: boolean;
  reveal?: boolean;
  isCorrect?: boolean;
}

function matchingAnswer(answer: UserAnswer): Record<string, string> {
  return answer && typeof answer === "object" && !Array.isArray(answer) ? answer : {};
}

export function QuestionCard({
  question,
  answer,
  onAnswerChange,
  locked = false,
  reveal = false,
  isCorrect,
}: QuestionCardProps) {
  return (
    <section className="panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="kicker">{question.type.replace("_", " ")}</p>
          <h3 className="mt-2 text-lg font-bold text-white">{question.prompt}</h3>
        </div>
        {reveal && (
          <div
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${
              isCorrect ? "bg-green-500/15 text-green-300" : "bg-red-500/15 text-red-300"
            }`}
          >
            {isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            {isCorrect ? "Poprawnie" : "Do poprawy"}
          </div>
        )}
      </div>

      <div className="mt-5">
        {question.type === "abcd" && (
          <div className="grid gap-3 sm:grid-cols-2">
            {question.options.map((option) => {
              const selected = answer === option;
              return (
                <button
                  key={option}
                  className={`rounded-lg border px-4 py-3 text-left text-sm font-semibold transition ${
                    selected
                      ? "border-blue-300 bg-blue-500/20 text-white"
                      : "border-white/10 bg-navy-950/50 text-slate-200 hover:border-blue-300/60"
                  }`}
                  disabled={locked}
                  type="button"
                  onClick={() => onAnswerChange(option)}
                >
                  {option}
                </button>
              );
            })}
          </div>
        )}

        {question.type === "true_false" && (
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: "Prawda", value: true },
              { label: "Fałsz", value: false },
            ].map((option) => (
              <button
                key={option.label}
                className={`rounded-lg border px-4 py-3 text-left text-sm font-semibold transition ${
                  answer === option.value
                    ? "border-blue-300 bg-blue-500/20 text-white"
                    : "border-white/10 bg-navy-950/50 text-slate-200 hover:border-blue-300/60"
                }`}
                disabled={locked}
                type="button"
                onClick={() => onAnswerChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        {question.type === "text" && (
          <input
            className="input"
            disabled={locked}
            placeholder={question.placeholder ?? "Wpisz odpowiedź"}
            value={typeof answer === "string" ? answer : ""}
            onChange={(event) => onAnswerChange(event.target.value)}
          />
        )}

        {question.type === "matching" && (
          <div className="grid gap-3">
            {question.pairs.map((pair) => {
              const current = matchingAnswer(answer);
              return (
                <label
                  key={pair.left}
                  className="grid gap-2 rounded-lg border border-white/10 bg-navy-950/50 p-3 sm:grid-cols-[1fr_1.4fr] sm:items-center"
                >
                  <span className="font-mono text-sm text-blue-100">{pair.left}</span>
                  <select
                    className="input"
                    disabled={locked}
                    value={current[pair.left] ?? ""}
                    onChange={(event) =>
                      onAnswerChange({
                        ...current,
                        [pair.left]: event.target.value,
                      })
                    }
                  >
                    <option value="">Wybierz dopasowanie</option>
                    {question.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {reveal && (
        <div className="mt-5 rounded-lg border border-white/10 bg-navy-950/60 p-4 text-sm text-slate-300">
          <p>
            <span className="font-semibold text-slate-100">Poprawna odpowiedź:</span>{" "}
            {getCorrectAnswerLabel(question)}
          </p>
          <p className="mt-2">{question.explanation}</p>
        </div>
      )}
    </section>
  );
}
