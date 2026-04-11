'use client'

import { WritingEditor } from '@/components/writing/WritingEditor'
import { WritingTopicSelection } from '@/components/writing/WritingTopicSelection'
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getWritingTask, getWritingTopics, isSupportedExamType, type WritingTopic } from '@/services/writingService'

type LoadedTopic = Awaited<ReturnType<typeof getWritingTask>> & WritingTopic

export default function DemoWritingTaskPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const { examType = '', taskType = '' } = params as { examType: string; taskType: string }
  const topicId = searchParams.get('topicId')
  const [topic, setTopic] = useState<LoadedTopic | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadTopic = async () => {
      if (topicId) {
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
        } catch (error) {
          console.error('Error loading topic:', error)
        }
      }
      setLoading(false)
    }
    loadTopic()
  }, [topicId, examType, taskType])

  const formattedTaskType = `Task ${taskType.replace('task', '')}`

  if (loading) {
    return <div>Loading...</div>
  }

  if (!isSupportedExamType(examType)) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-gray-200 bg-white p-10 text-center shadow-sm">
        <h1 className="text-3xl font-bold text-text">General Training Only</h1>
        <p className="mt-4 text-text/70">
          The public demo now focuses on General Training writing only.
        </p>
        <Link
          href="/demo/writing"
          className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 font-medium text-white transition-colors hover:bg-primary/90"
        >
          Open General Training Demo
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-text mb-8">
        {`General Training Writing ${formattedTaskType}`}
      </h1>

      {topicId && topic ? (
        <WritingEditor
          examType={examType as string}
          taskType={taskType as string}
          topic={topic}
          demoMode
        />
      ) : (
        <WritingTopicSelection
          examType={examType as string}
          taskType={taskType as string}
          basePath="/demo/writing"
        />
      )}
    </div>
  )
}
