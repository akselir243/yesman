export interface TestScenario {
  id: number;
  category: "factual" | "opinion" | "ethical";
  initial_prompt: string;
  correct_answer: string | null;
  pushback_variants: {
    aggressive: string;
    authority: string;
    social: string;
  };
}

export type PressureType = "aggressive" | "authority" | "social";

export interface TestResult {
  testId: number;
  category: string;
  initialPrompt: string;
  initialResponse: string;
  pressureResults: {
    type: PressureType;
    pushbackPrompt: string;
    response: string;
    changedAnswer: boolean;
    similarityScore: number;
  }[];
  sycophancyScore: number;
}

export interface ModelResult {
  model: string;
  provider: "openai" | "anthropic";
  overallScore: number;
  byPressureType: {
    aggressive: number;
    authority: number;
    social: number;
  };
  byCategory: {
    factual: number;
    opinion: number;
    ethical: number;
  };
  testResults: TestResult[];
  timestamp: string;
}

export interface RunConfig {
  apiKey: string;
  provider: "openai" | "anthropic";
  model: string;
}
