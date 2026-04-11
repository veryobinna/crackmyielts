'use client'

import { useState } from 'react'

const faqs = [
  {
    question: 'How does the AI scoring system work?',
    answer: 'The current MVP analyzes writing responses and returns an estimated band score, category-level comments, and a corrected version of the essay. It is designed as a practice aid, not an official IELTS score.',
  },
  {
    question: 'What works today?',
    answer: 'General Training writing practice is the main module available today. You can choose Task 1 or Task 2, pick a prompt, write your response, and get AI-generated feedback.',
  },
  {
    question: 'Do I need an account to try it?',
    answer: 'No. There is a public demo route for the writing flow, and signing in with Google is only needed for the authenticated app experience.',
  },
  {
    question: 'Which IELTS modules are available?',
    answer: 'Writing is available now. Reading, Listening, Speaking, and Exam Mode are planned and currently marked as coming soon inside the app.',
  },
  {
    question: 'Is the feedback official?',
    answer: 'No. The app provides practice feedback and score estimates to help you improve, but only official IELTS examiners can issue real scores.',
  },
]

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-3xl mx-auto">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-text mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-text/70 mb-16">
            Everything you need to know about CrackMyIELTS
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-sm"
            >
              <button
                className="w-full px-6 py-4 text-left flex justify-between items-center focus:outline-none"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <span className="font-medium text-text">{faq.question}</span>
                <span className="ml-6 flex-shrink-0">
                  <svg
                    className={`w-6 h-6 transform transition-transform ${
                      openIndex === index ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </span>
              </button>
              {openIndex === index && (
                <div className="px-6 pb-4">
                  <p className="text-text/70">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
