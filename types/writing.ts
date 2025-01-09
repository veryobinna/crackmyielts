

export interface WritingFeedback {
  grammar: string
  vocabulary: string
  coherence: string
  overall: string
}


export interface WritingSubmission {
  id: string
  userId: string
  examType: string
  taskType: string
  essay: string
  score: number
  feedback: WritingFeedback
  highlights: Highlight[]
  correctedText: string
  createdAt: Date
  updatedAt: Date
}

export interface BandScores {
  taskAchievement: number;
  coherenceAndCohesion: number;
  lexicalResource: number;
  grammaticalRange: number;
}

export interface Highlight {
  index: number;
  length: number;
  severity: 'critical' | 'major' | 'minor';
  type: 'grammar' | 'vocabulary' | 'style' | 'coherence' | 'repetition';
  original: string;
  suggestion: string;
}

export interface Feedback {
  grammar: string;
  vocabulary: string;
  coherence: string;
  taskResponse: string;
  overall: string;
  improvements: string[];
  bandScores: BandScores;
}

export interface ScoringResponse {
  score: number;
  correctedText: string;
  highlights: Highlight[];
  feedback: Feedback;
  htmlCorrections: string;
}