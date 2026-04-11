'use client'

import { WritingSelector } from '@/components/writing/WritingSelector'

export default function DemoWritingPracticePage() {
  return (
    <div className="py-8">
      <WritingSelector basePath="/demo/writing" />
    </div>
  )
}
