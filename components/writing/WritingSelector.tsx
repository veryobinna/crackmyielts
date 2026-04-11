'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Mail,
  BookText,
  ArrowRight,
  Clock,
} from 'lucide-react'

const tasks = [
  {
    id: 'task1',
    title: 'Task 1',
    description: 'Write a formal, semi-formal, or informal letter based on the prompt',
    duration: '20 minutes',
    wordCount: '150+ words',
    icon: Mail,
  },
  {
    id: 'task2',
    title: 'Task 2',
    description: 'Write an essay responding to a point of view, argument, or problem',
    duration: '40 minutes',
    wordCount: '250+ words',
    icon: BookText,
  },
]

export function WritingSelector({
  basePath = '/app/practice/writing',
}: {
  basePath?: string
}) {
  const [selectedTask, setSelectedTask] = useState<string | null>(null)
  const router = useRouter()

  // Handle task selection and navigation
  const handleTaskSelect = (taskId: string) => {
    setSelectedTask(taskId)
    router.push(`${basePath}/general/${taskId}`)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Section */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-text">General Training Writing Practice</h1>
        <p className="text-text/70">
          This MVP is focused on General Training only. Choose a task to start practicing.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-start space-x-4">
          <div className="rounded-xl bg-primary p-3 text-white">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-text">General Training</h2>
            <p className="mt-1 text-sm text-text/70">
              Built for candidates preparing for work experience, training programs, or migration.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6 animate-fadeIn">
        <h2 className="text-2xl font-semibold text-text">Select Your Task</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tasks.map((task) => (
            <button
              key={task.id}
              onClick={() => handleTaskSelect(task.id)}
              className={`p-6 rounded-2xl border-2 transition-all duration-200 text-left
                ${
                  selectedTask === task.id
                    ? 'border-primary bg-primary/5 shadow-lg'
                    : 'border-gray-200 bg-white hover:border-primary/30 hover:shadow-md'
                }`}
            >
              <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-xl ${
                  selectedTask === task.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  <task.icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-text">{task.title}</h3>
                  <p className="mt-1 text-sm text-text/70">{task.description}</p>
                  <div className="mt-3 flex items-center space-x-4 text-sm text-text/60">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {task.duration}
                    </div>
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-1" />
                      {task.wordCount}
                    </div>
                  </div>
                </div>
                <ArrowRight className={`w-5 h-5 transition-colors ${
                  selectedTask === task.id ? 'text-primary' : 'text-gray-400'
                }`} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
