'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ChartBar,
  PenTool,
  Mail,
  BookText,
  ArrowRight,
  Clock,
} from 'lucide-react'
import Image from 'next/image'

// Define the exam types and their associated tasks
const examTypes = [
  {
    id: 'academic',
    title: 'Academic',
    description: 'For university entrance and professional registration',
    icon: ChartBar,
    tasks: [
      {
        id: 'task1',
        title: 'Task 1',
        description: 'Describe visual information (graphs, tables, charts, or diagrams)',
        duration: '20 minutes',
        wordCount: '150+ words',
        icon: ChartBar,
      },
      {
        id: 'task2',
        title: 'Task 2',
        description: 'Write an essay responding to a point of view, argument or problem',
        duration: '40 minutes',
        wordCount: '250+ words',
        icon: PenTool,
      },
    ],
  },
  {
    id: 'general',
    title: 'General Training',
    description: 'For work experience, training programs, or migration',
    icon: Mail,
    tasks: [
      {
        id: 'task1',
        title: 'Task 1',
        description: 'Write a letter requesting information or explaining a situation',
        duration: '20 minutes',
        wordCount: '150+ words',
        icon: Mail,
      },
      {
        id: 'task2',
        title: 'Task 2',
        description: 'Write an essay responding to a point of view, argument or problem',
        duration: '40 minutes',
        wordCount: '250+ words',
        icon: BookText,
      },
    ],
  },
]

export function WritingSelector() {
  // State for tracking selected exam type and task
  const [selectedExam, setSelectedExam] = useState<string | null>(null)
  const [selectedTask, setSelectedTask] = useState<string | null>(null)
  const router = useRouter()

  // Get the currently selected exam type object
  const currentExam = examTypes.find((exam) => exam.id === selectedExam)

  // Handle exam type selection
  const handleExamSelect = (examId: string) => {
    setSelectedExam(examId)
    setSelectedTask(null) // Reset task selection when exam type changes
  }

  // Handle task selection and navigation
  const handleTaskSelect = (taskId: string) => {
    setSelectedTask(taskId)
    router.push(`/app/practice/writing/${selectedExam}/${taskId}`)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Section */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-text">IELTS Writing Practice</h1>
        <p className="text-text/70">
          Choose your exam type and task to start practicing
        </p>
      </div>

      {/* Exam Type Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {examTypes.map((exam) => (
          <button
            key={exam.id}
            onClick={() => handleExamSelect(exam.id)}
            className={`p-6 rounded-2xl border-2 transition-all duration-200 text-left
              ${
                selectedExam === exam.id
                  ? 'border-primary bg-primary/5 shadow-lg'
                  : 'border-gray-200 bg-white hover:border-primary/30 hover:shadow-md'
              }`}
          >
            <div className="flex items-start space-x-4">
              <div className={`p-3 rounded-xl ${
                selectedExam === exam.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'
              }`}>
                <exam.icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-text">{exam.title}</h3>
                <p className="mt-1 text-sm text-text/70">{exam.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Task Selection - Only shown when an exam type is selected */}
      {selectedExam && (
        <div className="space-y-6 animate-fadeIn">
          <h2 className="text-2xl font-semibold text-text">Select Your Task</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {currentExam?.tasks.map((task) => (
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
                        <PenTool className="w-4 h-4 mr-1" />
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
      )}
    </div>
  )
}
