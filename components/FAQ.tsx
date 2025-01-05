'use client'

import { useState } from 'react'

const faqs = [
  {
    question: 'How does the AI scoring system work?',
    answer: 'Our AI scoring system analyzes your writing and speaking responses using advanced natural language processing. It evaluates your work based on official IELTS criteria including task achievement, coherence, vocabulary, and grammar.',
  },
  {
    question: 'Is IELTS Prep Pro suitable for both Academic and General Training?',
    answer: 'Yes! We offer comprehensive preparation materials and practice tests for both IELTS Academic and General Training modules. You can choose your test type when you sign up.',
  },
  {
    question: 'How accurate is the AI feedback compared to human examiners?',
    answer: 'Our AI system has been trained on thousands of IELTS responses and achieves a 95% correlation with human examiner scores. However, we recommend using it as a learning tool alongside other preparation methods.',
  },
  {
    question: 'Can I switch between subscription plans?',
    answer: 'Yes, you can upgrade or downgrade your subscription at any time. The change will take effect at the start of your next billing cycle.',
  },
  {
    question: 'Do you offer a score improvement guarantee?',
    answer: "Premium plan subscribers receive our score improvement guarantee. If you don't improve your score by at least 0.5 bands after completing our recommended study plan, we'll extend your subscription for free.",
  },
  {
    question: 'How long should I prepare for the IELTS exam?',
    answer: 'The preparation time varies depending on your current English level and target score. On average, students study for 2-3 months using our platform. Our adaptive system will help you create a personalized study schedule.',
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
            Everything you need to know about IELTS Prep Pro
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
