export interface GrammarIssue {
  original: string;
  suggestion: string;
  reason: string;
}

export interface DetailedSuggestion {
  section: string;
  suggestion: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface AnalysisResult {
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  missingKeywords: string[];
  grammarIssues: GrammarIssue[];
  detailedSuggestions: DetailedSuggestion[];
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR',
}