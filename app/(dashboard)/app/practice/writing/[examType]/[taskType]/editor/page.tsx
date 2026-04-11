'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { WritingEditor } from '@/components/writing/WritingEditor'
import { getWritingTask, getWritingTopics, isSupportedExamType, type WritingTopic } from '@/services/writingService'

type LoadedTopic = Awaited<ReturnType<typeof getWritingTask>> & WritingTopic

export default function WritingEditorPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const { examType, taskType } = params
  const topicId = searchParams.get('topicId')
  const [topic, setTopic] = useState<LoadedTopic | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadTopic = async () => {
      try {
        const topics = await getWritingTopics(taskType as 'task1' | 'task2')
        const selectedTopic = topics
          .flatMap(category => category.topics)
          .find(t => t.id === topicId)
        
        if (selectedTopic) {
          const taskData = await getWritingTask(examType as string, taskType as string)
          setTopic({
            ...taskData,
            ...selectedTopic,
          })
        }
        setLoading(false)
      } catch (error) {
        console.error('Error loading topic:', error)
        setLoading(false)
      }
    }

    if (topicId) {
      loadTopic()
    }
  }, [examType, taskType, topicId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isSupportedExamType(examType as string)) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-gray-200 bg-white p-10 text-center shadow-sm">
        <h1 className="text-3xl font-bold text-text">General Training Only</h1>
        <p className="mt-4 text-text/70">
          Academic writing is not part of the current MVP anymore. Use the General Training flow instead.
        </p>
        <Link
          href="/app/practice/writing"
          className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 font-medium text-white transition-colors hover:bg-primary/90"
        >
          Open General Training
        </Link>
      </div>
    )
  }

  if (!topic) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-text">Topic not found</h2>
        <p className="mt-2 text-text/70">Please select a valid topic to continue.</p>
      </div>
    )
  }

  // Format the title to be more readable
  const formattedTaskType = taskType ? `Task ${(Array.isArray(taskType) ? taskType[0] : taskType).replace('task', '')}` : 'Task'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-text mb-8">
        {`General Training Writing ${formattedTaskType}`}
      </h1>
      <WritingEditor 
        examType={examType as string} 
        taskType={taskType as string}
        topic={topic}
      />
    </div>
  )
}
