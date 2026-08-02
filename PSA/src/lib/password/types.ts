export type StrengthLevel = "weak" | "fair" | "good" | "strong";

export type RuleResult = {
  id: string;
  label: string;
  passed: boolean;
  message: string;
  weight: number;
};

export type AnalysisResult = {
  score: number;
  strength: StrengthLevel;
  checks: RuleResult[];
  entropyBits: number;
  crackTimeEstimate: string;
  isCommon: boolean;
  hasRepeatingPattern: boolean;
  suggestions: string[];
  generatedAlternatives: string[];
};

export type PasswordHistoryEntry = {
  id: number;
  createdAt: string;
};

export type PasswordHistoryResponse = {
  count: number;
  entries: PasswordHistoryEntry[];
};

export type AnalyzeApiResponse = AnalysisResult & {
  isReused: boolean;
};
