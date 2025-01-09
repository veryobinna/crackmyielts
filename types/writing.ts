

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
  correctedText: string
  createdAt: Date
  updatedAt: Date
}


export interface Highlight {
  index: number;
  length: number;
  severity: 'critical' | 'major' | 'minor';
  type: 'grammar' | 'vocabulary' | 'style' | 'coherence' | 'repetition';
  original: string;
  suggestion: string;
}

export interface FeedbackCategory {
  score: number;
  comment: string;
}

export interface Feedback {
  grammaticalRange: FeedbackCategory;
  lexicalResource: FeedbackCategory;
  coherenceAndCohesion: FeedbackCategory;
  taskResponse: FeedbackCategory;
  overall: FeedbackCategory;
  improvements: string[];
}

export interface ScoringResponse {
  score: number;
  correctedText: string;
  feedback: Feedback;
  htmlCorrections: string;
}