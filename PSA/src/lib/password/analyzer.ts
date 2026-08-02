import type { AnalysisResult } from "./types";
import {
  calculateEntropy,
  calculateScore,
  estimateCrackTime,
  hasRepeatingPattern,
  isCommonPassword,
  runAllRules,
  scoreToStrength,
} from "./rules";
import { buildSuggestions, generateAlternatives } from "./suggestions";

export function analyzePassword(password: string): AnalysisResult {
  const checks = runAllRules(password);
  let score = calculateScore(checks);
  const entropyBits = calculateEntropy(password);
  const common = isCommonPassword(password);
  const repeating = hasRepeatingPattern(password);

  if (common) {
    score = Math.min(score, 35);
  }

  const suggestions = buildSuggestions(password, checks, score);
  const generatedAlternatives = score < 70 ? generateAlternatives(password) : [];

  return {
    score,
    strength: scoreToStrength(score),
    checks,
    entropyBits,
    crackTimeEstimate: estimateCrackTime(entropyBits),
    isCommon: common,
    hasRepeatingPattern: repeating,
    suggestions,
    generatedAlternatives,
  };
}
