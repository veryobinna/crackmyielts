export interface Highlight {
  index: number
  length: number
  severity: 'minor' | 'major'
  suggestion: string
}

export interface WritingFeedback {
  grammar: string
  vocabulary: string
  coherence: string
  overall: string
}

export interface ScoringResponse {
  score: number
  correctedText: string
  highlights: Highlight[]
  feedback: WritingFeedback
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
