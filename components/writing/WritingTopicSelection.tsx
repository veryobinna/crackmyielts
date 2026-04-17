'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronRight, BookOpen, BarChart, Activity } from 'lucide-react'
import { TopicCategory, WritingTopic, getWritingTopics } from '@/services/writingService'

interface WritingTopicSelectionProps {
  examType: string
  taskType: string
  basePath?: string
}

export function WritingTopicSelection({
  examType,
  taskType,
  basePath = '/app/practice/writing',
}: WritingTopicSelectionProps) {
  const [categories, setCategories] = useState<TopicCategory[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Fetch topics when component mounts
  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const topics = await getWritingTopics(taskType as 'task1' | 'task2')
        setCategories(topics)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching topics:', error)
        setLoading(false)
      }
    }
    fetchTopics()
  }, [taskType])

  // Get the difficulty badge color
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'hard':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // Get the category icon component
  const CategoryIcon = ({ categoryId }: { categoryId: string }) => {
    switch (categoryId) {
      case 'graphs':
        return <BarChart className="w-5 h-5" />
      case 'processes':
        return <Activity className="w-5 h-5" />
      default:
        return <BookOpen className="w-5 h-5" />
    }
  }

  // Handle topic selection
  const handleTopicSelect = (topic: WritingTopic) => {
    router.push(`${basePath}/${examType}/${taskType}/editor?topicId=${topic.id}`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <div key={category.id} className="space-y-4">
            {/* Category Header */}
            <div
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => setSelectedCategory(
                selectedCategory === category.id ? null : category.id
              )}
            >
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <CategoryIcon categoryId={category.id} />
              </div>
              <div>
                <h3 className="font-semibold text-text">{category.name}</h3>
                <p className="text-sm text-text/70">{category.description}</p>
              </div>
            </div>

            {/* Topics List */}
            <div className={`space-y-3 transition-all duration-200 ${
              selectedCategory === category.id ? 'block' : 'hidden'
            }`}>
              {category.topics.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => handleTopicSelect(topic)}
                  className="w-full p-4 rounded-lg border border-gray-200 hover:border-primary/20 
                    bg-white hover:bg-primary/5 transition-all group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-text group-hover:text-primary">
                          {topic.title}
                        </h4>
                        {topic.tone && (
                          <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-800">
                            {topic.tone}
                          </span>
                        )}
                        <span className={`text-xs px-2 py-1 rounded-full ${getDifficultyColor(topic.difficulty)}`}>
                          {topic.difficulty}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-text/70">{topic.description}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-text/30 group-hover:text-primary transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
