export type View =
  | "home"
  | "theory"
  | "exercises"
  | "quiz"
  | "exam"
  | "calculator"
  | "binary"
  | "stats";

export type QuestionCategory =
  | "ipv4"
  | "mask"
  | "cidr"
  | "network"
  | "broadcast"
  | "hosts"
  | "subnetting"
  | "binary";

export type QuestionType = "abcd" | "true_false" | "text" | "matching";

export interface MiniQuizQuestion {
  id: string;
  prompt: string;
  options?: string[];
  answer: string;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  examples: string[];
  ascii: string;
  summary: string[];
  quiz: MiniQuizQuestion[];
}

interface BaseQuestion {
  id: string;
  type: QuestionType;
  category: QuestionCategory;
  prompt: string;
  explanation: string;
}

export interface AbcdQuestion extends BaseQuestion {
  type: "abcd";
  options: string[];
  answer: string;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: "true_false";
  answer: boolean;
}

export interface TextQuestion extends BaseQuestion {
  type: "text";
  answer: string | string[];
  placeholder?: string;
}

export interface MatchingQuestion extends BaseQuestion {
  type: "matching";
  pairs: Array<{ left: string; right: string }>;
  options: string[];
}

export type QuizQuestion =
  | AbcdQuestion
  | TrueFalseQuestion
  | TextQuestion
  | MatchingQuestion;

export type UserAnswer = string | boolean | Record<string, string> | null;

export interface ExamResult {
  date: string;
  score: number;
  total: number;
  percent: number;
}

export interface ProgressState {
  xp: number;
  solvedTasks: number;
  correctAnswers: number;
  wrongAnswers: number;
  correctByCategory: Record<QuestionCategory, number>;
  mistakes: Record<QuestionCategory, number>;
  completedLessons: string[];
  lessonScores: Record<string, number>;
  studySeconds: number;
  binaryPoints: number;
  streak: {
    current: number;
    best: number;
    lastStudyDate: string | null;
  };
  exams: ExamResult[];
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  accent: "blue" | "green" | "yellow" | "red";
  isEarned: (progress: ProgressState) => boolean;
}
