import type {
  MatchingQuestion,
  QuestionCategory,
  QuizQuestion,
  UserAnswer,
} from "../types";
import {
  binaryToDecimal,
  calculateSubnet,
  cidrToMaskString,
  decimalToBinary,
  generateSubnetTask,
} from "./ipv4";

export const QUESTION_POOL_SIZE = 520;

const cidrs = [16, 20, 24, 25, 26, 27, 28, 29, 30];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(items: T[]): T {
  return items[randomInt(0, items.length - 1)];
}

function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "");
}

function uniqueOptions(correct: string, options: string[]): string[] {
  const unique = Array.from(new Set([correct, ...options])).slice(0, 4);
  while (unique.length < 4) {
    unique.push(String(randomInt(1, 254)));
  }
  return shuffle(unique);
}

function categoryLabel(category: QuestionCategory): string {
  const labels: Record<QuestionCategory, string> = {
    ipv4: "IPv4",
    mask: "maski",
    cidr: "CIDR",
    network: "adres sieci",
    broadcast: "broadcast",
    hosts: "hosty",
    subnetting: "subnetting",
    binary: "system binarny",
  };
  return labels[category];
}

function makeMatchingQuestion(index: number): MatchingQuestion {
  const selected = shuffle([24, 25, 26, 27, 28, 29, 30]).slice(0, 4);
  const pairs = selected.map((cidr) => ({
    left: `/${cidr}`,
    right: cidrToMaskString(cidr),
  }));

  return {
    id: `q-${index}-matching`,
    type: "matching",
    category: "cidr",
    prompt: "Dopasuj zapis CIDR do maski podsieci.",
    pairs,
    options: shuffle(pairs.map((pair) => pair.right)),
    explanation:
      "CIDR mówi, ile jedynek ma maska. Na przykład /26 to 26 jedynek, czyli 255.255.255.192.",
  };
}

function makeBinaryMatchingQuestion(index: number): MatchingQuestion {
  const values = shuffle([0, 1, 2, 4, 8, 16, 32, 64, 128, 192, 224, 240, 248, 252, 254, 255]).slice(
    0,
    4,
  );
  const pairs = values.map((value) => ({
    left: decimalToBinary(value),
    right: String(value),
  }));

  return {
    id: `q-${index}-binary-match`,
    type: "matching",
    category: "binary",
    prompt: "Dopasuj zapis binarny oktetu do wartości dziesiętnej.",
    pairs,
    options: shuffle(pairs.map((pair) => pair.right)),
    explanation:
      "Wartości bitów w oktecie to 128, 64, 32, 16, 8, 4, 2 i 1. Sumujemy tylko te pozycje, na których stoi 1.",
  };
}

function makeQuestion(index: number): QuizQuestion {
  const task = generateSubnetTask();
  const { solution } = task;
  const cidr = pick(cidrs);
  const hostBits = 32 - cidr;
  const hostCount = cidr <= 30 ? 2 ** hostBits - 2 : 0;
  const template = index % 12;

  if (template === 0) {
    return {
      id: `q-${index}-network`,
      type: "abcd",
      category: "network",
      prompt: `Jaki jest adres sieci dla IP ${task.ip} i maski ${task.mask} (/${task.cidr})?`,
      options: uniqueOptions(solution.network, [
        solution.broadcast,
        task.ip,
        calculateSubnet(task.ip, "/24").network,
        solution.firstHost,
      ]),
      answer: solution.network,
      explanation: `Adres sieci obliczamy przez IP AND maska. Dla tego zadania wynik to ${solution.network}.`,
    };
  }

  if (template === 1) {
    return {
      id: `q-${index}-broadcast`,
      type: "text",
      category: "broadcast",
      prompt: `Wpisz adres broadcast dla IP ${task.ip} i maski /${task.cidr}.`,
      placeholder: "np. 192.168.1.255",
      answer: solution.broadcast,
      explanation: `Broadcast otrzymujemy po ustawieniu wszystkich bitów hosta na 1. Wynik: ${solution.broadcast}.`,
    };
  }

  if (template === 2) {
    return {
      id: `q-${index}-hosts`,
      type: "abcd",
      category: "hosts",
      prompt: `Ile użytecznych hostów mieści podsieć /${cidr}?`,
      options: uniqueOptions(String(hostCount), [
        String(2 ** hostBits),
        String(Math.max(0, 2 ** hostBits - 1)),
        String(Math.max(0, 2 ** Math.max(hostBits - 1, 0) - 2)),
      ]),
      answer: String(hostCount),
      explanation: `IPv4 ma 32 bity. Dla /${cidr} zostaje ${hostBits} bitów hosta, więc 2^${hostBits} - 2 = ${hostCount}.`,
    };
  }

  if (template === 3) {
    const isTrue = Math.random() > 0.5;
    const shown = isTrue ? hostCount : hostCount + pick([1, 2, 4, 10]);
    return {
      id: `q-${index}-true-hosts`,
      type: "true_false",
      category: "hosts",
      prompt: `Sieć /${cidr} ma ${shown} użytecznych hostów.`,
      answer: isTrue,
      explanation: `Dla /${cidr}: bity hosta = ${hostBits}, więc 2^${hostBits} - 2 = ${hostCount}.`,
    };
  }

  if (template === 4) {
    const selectedCidr = pick([24, 25, 26, 27, 28, 29, 30]);
    const mask = cidrToMaskString(selectedCidr);
    return {
      id: `q-${index}-mask-to-cidr`,
      type: "abcd",
      category: "cidr",
      prompt: `Jaki zapis CIDR odpowiada masce ${mask}?`,
      options: uniqueOptions(`/${selectedCidr}`, [`/${selectedCidr - 1}`, `/${selectedCidr + 1}`, "/24"]),
      answer: `/${selectedCidr}`,
      explanation: `Maska ${mask} ma ${selectedCidr} jedynek w zapisie binarnym, więc jest to /${selectedCidr}.`,
    };
  }

  if (template === 5) {
    return makeMatchingQuestion(index);
  }

  if (template === 6) {
    const value = randomInt(0, 255);
    return {
      id: `q-${index}-dec-bin`,
      type: "text",
      category: "binary",
      prompt: `Zamień ${value} na 8-bitowy zapis binarny.`,
      placeholder: "np. 11000000",
      answer: decimalToBinary(value),
      explanation: `${value} zapisane na 8 bitach to ${decimalToBinary(value)}.`,
    };
  }

  if (template === 7) {
    return {
      id: `q-${index}-first-host`,
      type: "abcd",
      category: "network",
      prompt: `Jaki jest pierwszy host dla IP ${task.ip} i maski /${task.cidr}?`,
      options: uniqueOptions(solution.firstHost, [
        solution.network,
        solution.broadcast,
        solution.lastHost,
      ]),
      answer: solution.firstHost,
      explanation: `Pierwszy host to adres sieci + 1. Adres sieci to ${solution.network}, więc pierwszy host to ${solution.firstHost}.`,
    };
  }

  if (template === 8) {
    const base = pick([24, 25, 26]);
    const target = randomInt(base + 1, 30);
    const subnets = 2 ** (target - base);
    return {
      id: `q-${index}-subnet-count`,
      type: "abcd",
      category: "subnetting",
      prompt: `Ile podsieci /${target} można utworzyć z jednej sieci /${base}?`,
      options: uniqueOptions(String(subnets), [
        String(subnets / 2),
        String(subnets * 2),
        String(Math.max(1, subnets - 2)),
      ]),
      answer: String(subnets),
      explanation: `Różnica prefiksów to ${target} - ${base} = ${target - base}, więc liczba podsieci wynosi 2^${target - base} = ${subnets}.`,
    };
  }

  if (template === 9) {
    const value = randomInt(0, 255);
    const binary = decimalToBinary(value);
    return {
      id: `q-${index}-bin-dec`,
      type: "text",
      category: "binary",
      prompt: `Zamień ${binary} na liczbę dziesiętną.`,
      placeholder: "np. 192",
      answer: String(binaryToDecimal(binary)),
      explanation: `${binary} to ${value}, bo sumujemy wagi bitów ustawionych na 1.`,
    };
  }

  if (template === 10) {
    const blockCidr = pick([25, 26, 27, 28]);
    const interestingMaskOctet = Number(cidrToMaskString(blockCidr).split(".")[3]);
    const blockSize = 256 - interestingMaskOctet;
    return {
      id: `q-${index}-block-size`,
      type: "abcd",
      category: "subnetting",
      prompt: `Jaki jest rozmiar bloku dla podsieci /${blockCidr} w ostatnim oktecie?`,
      options: uniqueOptions(String(blockSize), [
        String(blockSize / 2),
        String(blockSize * 2),
        String(interestingMaskOctet),
      ]),
      answer: String(blockSize),
      explanation: `Maska /${blockCidr} ma w ostatnim oktecie ${interestingMaskOctet}. Rozmiar bloku to 256 - ${interestingMaskOctet} = ${blockSize}.`,
    };
  }

  return makeBinaryMatchingQuestion(index);
}

export function generateQuestionPool(count = QUESTION_POOL_SIZE): QuizQuestion[] {
  return Array.from({ length: count }, (_, index) => makeQuestion(index + 1));
}

export function checkQuestionAnswer(question: QuizQuestion, answer: UserAnswer): boolean {
  if (answer === null || answer === undefined) {
    return false;
  }

  if (question.type === "abcd") {
    return typeof answer === "string" && answer === question.answer;
  }

  if (question.type === "true_false") {
    return typeof answer === "boolean" && answer === question.answer;
  }

  if (question.type === "text") {
    if (typeof answer !== "string") {
      return false;
    }
    const accepted = Array.isArray(question.answer) ? question.answer : [question.answer];
    return accepted.some((item) => normalize(item) === normalize(answer));
  }

  if (question.type === "matching") {
    if (typeof answer !== "object" || Array.isArray(answer)) {
      return false;
    }
    return question.pairs.every((pair) => answer[pair.left] === pair.right);
  }

  return false;
}

export function getCorrectAnswerLabel(question: QuizQuestion): string {
  if (question.type === "true_false") {
    return question.answer ? "Prawda" : "Fałsz";
  }

  if (question.type === "matching") {
    return question.pairs.map((pair) => `${pair.left} -> ${pair.right}`).join(", ");
  }

  return Array.isArray(question.answer) ? question.answer[0] : question.answer;
}

export function getCategoryLabel(category: QuestionCategory): string {
  return categoryLabel(category);
}
