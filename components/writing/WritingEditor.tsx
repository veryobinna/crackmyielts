'use client'

import { useState, useEffect } from 'react'
import { useWritingContext } from '@/context/WritingContext'
import { getWritingTask } from '@/services/writingService'

interface WritingEditorProps {
  examType: string
  taskType: string
  topic: any 
}

export function WritingEditor({ examType, taskType, topic }: WritingEditorProps) {
  const [essay, setEssay] = useState('')
  const [localTimeRemaining, setLocalTimeRemaining] = useState(0)
  const writingContext = useWritingContext()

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

  const handleEssayChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEssay(e.target.value)
  }

  if (!topic) {
    return <div>Loading...</div>
  }

  const timeRemaining = writingContext ? writingContext.timeRemaining : localTimeRemaining

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="text-lg font-medium text-text">
          Time Remaining: {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
        </div>
      </div>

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

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <textarea
          value={essay}
          onChange={handleEssayChange}
          placeholder="Start writing your response here..."
          className="w-full h-96 p-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
        />
        <div className="mt-2 text-sm text-text/70">
          Word count: {essay.trim().split(/\s+/).filter(Boolean).length}
        </div>
      </div>

      <div className="flex justify-end">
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
