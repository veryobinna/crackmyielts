'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useWritingContext } from '@/context/WritingContext'
import { ScoringResponse, Highlight } from '@/types/writing'
import { Tooltip } from '@/components/ui/tooltip'

// Mock data for writing hints
const writingHints = {
  'task1': [
    { type: 'vocabulary', text: 'Consider using comparative terms like "significantly", "markedly", "slight increase"' },
    { type: 'structure', text: 'Remember to include an overview paragraph' },
    { type: 'phrases', text: 'Use "The graph shows/illustrates" to introduce your response' }
  ],
  'task2': [
    { type: 'vocabulary', text: 'Use academic vocabulary like "moreover", "however", "consequently"' },
    { type: 'structure', text: 'Include clear topic sentences for each paragraph' },
    { type: 'phrases', text: 'Support your arguments with specific examples' }
  ]
}

// Keywords to highlight (mock grammar check)
const keywordsToHighlight = [
  'however',
  'therefore',
  'moreover',
  'consequently',
  'furthermore',
  'nevertheless',
  'although',
  'despite'
]

interface WritingEditorProps {
  examType: string
  taskType: string
  topic: any
}

export function WritingEditor({ examType, taskType, topic }: WritingEditorProps) {
  const [essay, setEssay] = useState('')
  const [localTimeRemaining, setLocalTimeRemaining] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<ScoringResponse | null>(null)
  const [showCleanVersion, setShowCleanVersion] = useState(false)
  const writingContext = useWritingContext()
  const editorRef = useRef<HTMLTextAreaElement>(null)

  // Memoized statistics
  const stats = useMemo(() => {
    const words = essay.trim().split(/\s+/).filter(Boolean)
    return {
      wordCount: words.length,
      charCount: essay.length,
      // Mock grammar check - just count keywords
      academicPhrases: keywordsToHighlight.reduce((count, word) => 
        count + (essay.toLowerCase().match(new RegExp(word, 'g')) || []).length, 0
      )
    }
  }, [essay])

  useEffect(() => {
    if (writingContext) {
      writingContext.startTimer(taskType === 'task1' ? 20 : 40)
    } else {
      setLocalTimeRemaining(taskType === 'task1' ? 20 * 60 : 40 * 60)
    }
  }, [taskType, writingContext])

  useEffect(() => {
    if (!writingContext && localTimeRemaining > 0) {
      const interval = setInterval(() => {
        setLocalTimeRemaining((time) => time - 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [localTimeRemaining, writingContext])

  const handleEditorChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEssay(e.target.value)
  }

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true)
      
      const response = await fetch('/api/writing/score', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          essay,
          examType,
          taskType,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to score essay')
      }

      const data = await response.json()
      setFeedback(data)
    } catch (error) {
      console.error('Error submitting essay:', error)
      // Handle error (show toast notification, etc.)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Function to render text with highlights
  const renderHighlightedText = () => {
    if (!feedback || showCleanVersion) {
      return essay
    }

    let result = essay
    const sortedHighlights = [...feedback.highlights].sort((a, b) => b.index - a.index)

    for (const highlight of sortedHighlights) {
      const before = result.slice(0, highlight.index)
      const highlighted = result.slice(highlight.index, highlight.index + highlight.length)
      const after = result.slice(highlight.index + highlight.length)

      result = `${before}<span class="${
        highlight.severity === 'major' ? 'bg-red-200' : 'bg-yellow-200'
      }" data-suggestion="${highlight.suggestion}">${highlighted}</span>${after}`
    }

    return result
  }

  if (!topic) {
    return <div>Loading...</div>
  }

  const timeRemaining = writingContext ? writingContext.timeRemaining : localTimeRemaining
  const hints = writingHints[taskType as keyof typeof writingHints] || []

  return (
    <div className="space-y-6">
      {/* Timer Section */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="text-lg font-medium text-text">
          Time Remaining: {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
        </div>
      </div>

      {/* Topic Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-text">{topic.title}</h2>
          <span className={`text-sm px-3 py-1 rounded-full ${
            topic.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
            topic.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {topic.difficulty}
          </span>
        </div>
        <div className="prose max-w-none">
          <p className="text-text/80 mb-4">{topic.description}</p>
          {topic.instructions}
          {topic.imageUrl && (
            <div className="mt-4">
              <img src={topic.imageUrl} alt="Task visual" className="max-w-full h-auto rounded-lg" />
            </div>
          )}
        </div>
      </div>

      {/* Writing Section with Side Hints */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Editor Section */}
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          {feedback ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Your Score: {feedback.score}</h3>
                <button
                  onClick={() => setShowCleanVersion(!showCleanVersion)}
                  className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  {showCleanVersion ? 'Show Highlights' : 'View Clean Version'}
                </button>
              </div>
              
              <div
                className="w-full min-h-[calc(100vh-32rem)] p-4 border border-gray-200 rounded-lg overflow-y-auto prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{
                  __html: showCleanVersion ? feedback.correctedText : renderHighlightedText(),
                }}
              />

              <div className="mt-6 space-y-4">
                <h4 className="font-medium">Feedback</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h5 className="font-medium text-sm mb-2">Grammar</h5>
                    <p className="text-sm text-gray-600">{feedback.feedback.grammar}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h5 className="font-medium text-sm mb-2">Vocabulary</h5>
                    <p className="text-sm text-gray-600">{feedback.feedback.vocabulary}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h5 className="font-medium text-sm mb-2">Coherence</h5>
                    <p className="text-sm text-gray-600">{feedback.feedback.coherence}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h5 className="font-medium text-sm mb-2">Overall</h5>
                    <p className="text-sm text-gray-600">{feedback.feedback.overall}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <textarea
                ref={editorRef}
                value={essay}
                onChange={handleEditorChange}
                className="w-full min-h-[calc(100vh-24rem)] p-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none font-sans text-base leading-relaxed"
                placeholder="Start writing your response here..."
              />
              
              <div className="mt-4 flex items-center justify-between">
                <div className="flex gap-4 text-sm text-text/70">
                  <div>Words: {stats.wordCount}</div>
                  <div>Characters: {stats.charCount}</div>
                  <div>Academic Phrases Used: {stats.academicPhrases}</div>
                </div>
                
                <button
                  className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleSubmit}
                  disabled={isSubmitting || essay.trim().length === 0}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Hints Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 lg:h-[calc(100vh-24rem)] overflow-y-auto">
          <h3 className="text-lg font-medium text-text mb-4">Writing Hints</h3>
          <div className="space-y-3">
            {hints.map((hint, index) => (
              <div key={index} className="flex flex-col gap-2 p-3 rounded-lg bg-gray-50">
                <span className={`self-start px-2 py-1 rounded text-sm ${
                  hint.type === 'vocabulary' ? 'bg-blue-100 text-blue-800' :
                  hint.type === 'structure' ? 'bg-purple-100 text-purple-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {hint.type}
                </span>
                <p className="text-text/80 text-sm">{hint.text}</p>
              </div>
            ))}
          </div>

          {/* Additional Resources Section */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="text-md font-medium text-text mb-3">Quick Tips</h4>
            <ul className="space-y-2 text-sm text-text/80">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary"></span>
                Stay on topic and address all parts of the question
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary"></span>
                Use clear paragraph structure
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary"></span>
                Aim for 250+ words for Task 2
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="flex justify-end mt-6">
        <button
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          onClick={() => {/* Handle submission */}}
        >
          Submit
        </button>
      </div>
    </div>
  )
}
