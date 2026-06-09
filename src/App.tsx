import { useEffect, useMemo, useState } from "react";
import { getEarnedBadges } from "./data/badges";
import type { QuestionCategory, View } from "./types";
import { BinaryModule } from "./components/BinaryModule";
import { CalculatorModule } from "./components/CalculatorModule";
import { Dashboard } from "./components/Dashboard";
import { ExamModule } from "./components/ExamModule";
import { ExercisesModule } from "./components/ExercisesModule";
import { Layout } from "./components/Layout";
import { QuizModule } from "./components/QuizModule";
import { StatisticsModule } from "./components/StatisticsModule";
import { TheoryModule } from "./components/TheoryModule";
import {
  addStudySeconds,
  completeLesson,
  loadProgress,
  recordAnswer,
  recordBinaryAnswer,
  recordExam,
  saveProgress,
} from "./lib/storage";

function App() {
  const [activeView, setActiveView] = useState<View>("home");
  const [progress, setProgress] = useState(() => loadProgress());
  const earnedBadges = useMemo(() => getEarnedBadges(progress), [progress]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setProgress((current) => addStudySeconds(current, 30));
      }
    }, 30_000);

    return () => window.clearInterval(timer);
  }, []);

  function handleAnswerResult(correct: boolean, category: QuestionCategory, xp?: number) {
    setProgress((current) => recordAnswer(current, correct, category, xp));
  }

  function handleLessonComplete(lessonId: string, score: number, total: number) {
    setProgress((current) => completeLesson(current, lessonId, score, total));
  }

  function handleBinaryResult(correct: boolean) {
    setProgress((current) => recordBinaryAnswer(current, correct));
  }

  function handleExamFinish(score: number, total: number, wrongCategories: QuestionCategory[]) {
    setProgress((current) => recordExam(current, score, total, wrongCategories));
  }

  const currentScreen = (() => {
    if (activeView === "theory") {
      return (
        <TheoryModule
          completedLessons={progress.completedLessons}
          onCompleteLesson={handleLessonComplete}
        />
      );
    }

    if (activeView === "exercises") {
      return <ExercisesModule onAnswerResult={handleAnswerResult} />;
    }

    if (activeView === "quiz") {
      return <QuizModule onAnswerResult={handleAnswerResult} />;
    }

    if (activeView === "exam") {
      return <ExamModule onExamFinish={handleExamFinish} />;
    }

    if (activeView === "calculator") {
      return <CalculatorModule />;
    }

    if (activeView === "binary") {
      return <BinaryModule binaryPoints={progress.binaryPoints} onBinaryResult={handleBinaryResult} />;
    }

    if (activeView === "stats") {
      return <StatisticsModule earnedBadges={earnedBadges} progress={progress} />;
    }

    return <Dashboard earnedBadges={earnedBadges} progress={progress} onNavigate={setActiveView} />;
  })();

  return (
    <Layout
      activeView={activeView}
      earnedBadges={earnedBadges}
      progress={progress}
      onNavigate={setActiveView}
    >
      {currentScreen}
    </Layout>
  );
}

export default App;
