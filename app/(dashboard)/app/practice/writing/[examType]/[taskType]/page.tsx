'use client'

import { WritingEditor } from '@/components/writing/WritingEditor'
import { WritingTopicSelection } from '@/components/writing/WritingTopicSelection'
import { useParams, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getWritingTask, getWritingTopics } from '@/services/writingService'

export default function WritingTask() {
  const params = useParams()
  const searchParams = useSearchParams()
  const { examType = '', taskType = '' } = params as { examType: string; taskType: string }
  const topicId = searchParams.get('topicId')
  const [topic, setTopic] = useState<any>(null)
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

  // Format the title to be more readable
  const formattedExamType = examType === 'academic' ? 'Academic' : 'General Training'
  const formattedTaskType = `Task ${taskType.replace('task', '')}`

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-text mb-8">
        {`${formattedExamType} Writing ${formattedTaskType}`}
      </h1>
      
      {topicId && topic ? (
        <WritingEditor examType={examType as string} taskType={taskType as string} topic={topic} />
      ) : (
        <WritingTopicSelection examType={examType as string} taskType={taskType as string} />
      )}
    </div>
  )
}
