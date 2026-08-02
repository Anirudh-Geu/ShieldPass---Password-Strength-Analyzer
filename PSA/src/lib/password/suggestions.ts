import type { RuleResult } from "./types";

const ADJECTIVES = [
  "Silent",
  "Brave",
  "Cosmic",
  "Golden",
  "Swift",
  "Frozen",
  "Bright",
  "Hidden",
  "Mighty",
  "Clever",
];

const NOUNS = [
  "Falcon",
  "River",
  "Phoenix",
  "Mountain",
  "Cipher",
  "Storm",
  "Oracle",
  "Comet",
  "Tiger",
  "Nova",
];

const SYMBOLS = ["!", "@", "#", "$", "%", "&", "*"];

function hashSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function generateAlternatives(seed: string): string[] {
  const base = hashSeed(seed || "default");
  const alternatives: string[] = [];

  for (let i = 0; i < 2; i++) {
    const h = hashSeed(`${base}-${i}`);
    const adj = ADJECTIVES[h % ADJECTIVES.length];
    const noun = NOUNS[(h >> 3) % NOUNS.length];
    const num = 10 + ((h >> 6) % 90);
    const sym = SYMBOLS[(h >> 9) % SYMBOLS.length];
    alternatives.push(`${adj}-${noun}-${num}${sym}`);
  }

  return alternatives;
}

export function buildSuggestions(
  password: string,
  checks: RuleResult[],
  score: number
): string[] {
  if (score >= 70) {
    return ["Your password meets most security criteria. Consider saving it if you plan to reuse tracking."];
  }

  const suggestions: string[] = [];
  const failed = checks.filter((c) => !c.passed);

  for (const check of failed) {
    switch (check.id) {
      case "length":
        if (password.length < 12) {
          suggestions.push(`Add ${12 - password.length} more characters to reach a safer length of 12+`);
        }
        break;
      case "uppercase":
        suggestions.push("Include at least one uppercase letter");
        break;
      case "lowercase":
        suggestions.push("Include at least one lowercase letter");
        break;
      case "numbers":
        suggestions.push("Include at least one number");
        break;
      case "symbols":
        suggestions.push("Include at least one special symbol");
        break;
      case "not-common":
        suggestions.push("Avoid common passwords like 'password' or '123456'");
        break;
      case "no-patterns":
        suggestions.push("Avoid keyboard walks (qwerty), sequences (123), and repeated characters");
        break;
    }
  }

  if (suggestions.length === 0) {
    suggestions.push("Mix uppercase, lowercase, numbers, and symbols for a stronger password");
  }

  return suggestions;
}
