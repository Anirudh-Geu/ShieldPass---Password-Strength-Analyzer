import { readFileSync } from "fs";
import { join } from "path";
import type { RuleResult } from "./types";

const COMMON_PASSWORDS = new Set(
  readFileSync(join(process.cwd(), "src/data/common-passwords.txt"), "utf-8")
    .split("\n")
    .map((line) => line.trim().toLowerCase())
    .filter(Boolean)
);

const KEYBOARD_WALKS = [
  "qwerty",
  "qwertyuiop",
  "asdfgh",
  "asdfghjkl",
  "zxcvbn",
  "zxcvbnm",
  "1qaz2wsx",
  "qazwsx",
  "q1w2e3r4",
  "1234567890",
  "0987654321",
];

const SEQUENCES = [
  "abcdefghijklmnopqrstuvwxyz",
  "zyxwvutsrqponmlkjihgfedcba",
  "0123456789",
  "9876543210",
];

function hasRepeatingChars(password: string): boolean {
  return /(.)\1{2,}/.test(password);
}

function hasSequentialPattern(password: string): boolean {
  const lower = password.toLowerCase();
  for (const seq of SEQUENCES) {
    for (let i = 0; i <= seq.length - 3; i++) {
      const chunk = seq.slice(i, i + 3);
      if (lower.includes(chunk)) return true;
    }
  }
  return false;
}

function hasKeyboardWalk(password: string): boolean {
  const lower = password.toLowerCase();
  return KEYBOARD_WALKS.some((walk) => lower.includes(walk));
}

export function isCommonPassword(password: string): boolean {
  return COMMON_PASSWORDS.has(password.toLowerCase());
}

export function hasRepeatingPattern(password: string): boolean {
  if (!password) return false;
  return hasRepeatingChars(password) || hasSequentialPattern(password) || hasKeyboardWalk(password);
}

export function checkLength(password: string): RuleResult {
  const len = password.length;
  let passed = false;
  let message = "Use at least 8 characters";

  if (len >= 16) {
    passed = true;
    message = "Excellent length (16+ characters)";
  } else if (len >= 12) {
    passed = true;
    message = "Good length (12+ characters)";
  } else if (len >= 8) {
    passed = true;
    message = "Minimum length met (8+ characters)";
  } else if (len > 0) {
    message = `Too short — add ${8 - len} more character${8 - len === 1 ? "" : "s"}`;
  }

  return { id: "length", label: "Length", passed, message, weight: 25 };
}

export function checkUppercase(password: string): RuleResult {
  const passed = /[A-Z]/.test(password);
  return {
    id: "uppercase",
    label: "Uppercase",
    passed,
    message: passed ? "Contains uppercase letters" : "Add at least one uppercase letter (A–Z)",
    weight: 15,
  };
}

export function checkLowercase(password: string): RuleResult {
  const passed = /[a-z]/.test(password);
  return {
    id: "lowercase",
    label: "Lowercase",
    passed,
    message: passed ? "Contains lowercase letters" : "Add at least one lowercase letter (a–z)",
    weight: 15,
  };
}

export function checkNumbers(password: string): RuleResult {
  const passed = /\d/.test(password);
  return {
    id: "numbers",
    label: "Numbers",
    passed,
    message: passed ? "Contains numbers" : "Add at least one digit (0–9)",
    weight: 15,
  };
}

export function checkSymbols(password: string): RuleResult {
  const passed = /[^A-Za-z0-9]/.test(password);
  return {
    id: "symbols",
    label: "Symbols",
    passed,
    message: passed ? "Contains special characters" : "Add a symbol (!@#$%^&*...)",
    weight: 15,
  };
}

export function checkNotCommon(password: string): RuleResult {
  const passed = password.length > 0 && !isCommonPassword(password);
  return {
    id: "not-common",
    label: "Not a common password",
    passed,
    message: passed
      ? "Not found in common password lists"
      : "This password appears in common password databases",
    weight: 10,
  };
}

export function checkNoPatterns(password: string): RuleResult {
  const passed = password.length > 0 && !hasRepeatingPattern(password);
  return {
    id: "no-patterns",
    label: "No predictable patterns",
    passed,
    message: passed
      ? "Avoids keyboard walks and repeating sequences"
      : "Avoid sequences like 123, abc, qwerty, or repeated characters",
    weight: 5,
  };
}

export function runAllRules(password: string): RuleResult[] {
  return [
    checkLength(password),
    checkUppercase(password),
    checkLowercase(password),
    checkNumbers(password),
    checkSymbols(password),
    checkNotCommon(password),
    checkNoPatterns(password),
  ];
}

export function calculateScore(checks: RuleResult[]): number {
  return checks.reduce((total, check) => total + (check.passed ? check.weight : 0), 0);
}

export function getCharsetSize(password: string): number {
  let size = 0;
  if (/[a-z]/.test(password)) size += 26;
  if (/[A-Z]/.test(password)) size += 26;
  if (/\d/.test(password)) size += 10;
  if (/[^A-Za-z0-9]/.test(password)) size += 32;
  return size || 1;
}

export function calculateEntropy(password: string): number {
  if (!password) return 0;

  const charsetSize = getCharsetSize(password);
  let entropy = password.length * Math.log2(charsetSize);

  const uniqueChars = new Set(password).size;
  const repetitionPenalty = (password.length - uniqueChars) * 0.5;
  entropy -= repetitionPenalty;

  if (isCommonPassword(password)) {
    entropy -= 20;
  }

  if (hasRepeatingPattern(password)) {
    entropy -= 10;
  }

  return Math.max(0, Math.round(entropy * 10) / 10);
}

export function estimateCrackTime(entropyBits: number): string {
  if (entropyBits <= 0) return "Instant";

  const guessesPerSecond = 1_000_000_000;
  const combinations = Math.pow(2, entropyBits);
  const seconds = combinations / (2 * guessesPerSecond);

  if (seconds < 1) return "Less than a second";
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 31536000 * 1000) return `${Math.round(seconds / 31536000)} years`;
  if (seconds < 31536000 * 1_000_000) return `${Math.round(seconds / 31536000 / 1000)} thousand years`;
  return "Centuries or more";
}

export function scoreToStrength(score: number): "weak" | "fair" | "good" | "strong" {
  if (score >= 85) return "strong";
  if (score >= 65) return "good";
  if (score >= 40) return "fair";
  return "weak";
}
