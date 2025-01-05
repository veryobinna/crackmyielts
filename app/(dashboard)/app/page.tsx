'use client'

import { useSession } from 'next-auth/react'
import Link from 'next/link'
import {
  PenTool,
  Headphones,
  MessageSquare,
  BookOpenText,
  Clock,
} from 'lucide-react'

const modules = [
  {
    name: 'Writing Practice',
    description: 'Practice your writing skills with AI-powered feedback',
    href: '/app/practice/writing',
    icon: PenTool,
    color: 'bg-blue-500',
  },
  {
    name: 'Reading Practice',
    description: 'Improve your reading comprehension and speed',
    href: '/app/practice/reading',
    icon: BookOpenText,
    color: 'bg-green-500',
  },
  {
    name: 'Listening Practice',
    description: 'Enhance your listening skills with diverse audio content',
    href: '/app/practice/listening',
    icon: Headphones,
    color: 'bg-purple-500',
  },
  {
    name: 'Speaking Practice',
    description: 'Practice speaking with AI-powered conversation partner',
    href: '/app/practice/speaking',
    icon: MessageSquare,
    color: 'bg-orange-500',
  },
]

export default function Dashboard() {
  const { data: session } = useSession()

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text">
          Welcome back, {session?.user?.name?.split(' ')[0]}!
        </h1>
        <p className="mt-2 text-text/70">
          Ready to continue your IELTS preparation journey?
        </p>
      </div>

      {/* Practice Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {modules.map((module) => (
          <Link
            key={module.name}
            href={module.href}
            className="group p-6 bg-white rounded-2xl shadow-sm border border-gray-200 hover:border-primary/20 hover:shadow-md transition-all"
          >
            <div className="flex items-start space-x-4">
              <div className={`p-3 rounded-xl ${module.color} text-white`}>
                <module.icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-text group-hover:text-primary transition-colors">
                  {module.name}
                </h3>
                <p className="mt-1 text-text/70">{module.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Exam Mode */}
      <div className="mb-8">
        <Link
          href="/app/exam-mode"
          className="group block p-6 bg-white rounded-2xl shadow-sm border border-gray-200 hover:border-primary/20 hover:shadow-md transition-all"
        >
          <div className="flex items-start space-x-4">
            <div className="p-3 rounded-xl bg-red-500 text-white">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-text group-hover:text-primary transition-colors">
                Exam Mode
              </h3>
              <p className="mt-1 text-text/70">
                Take a full IELTS practice test under timed conditions
              </p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}
