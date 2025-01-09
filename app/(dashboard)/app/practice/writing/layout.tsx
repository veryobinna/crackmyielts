'use client'

import { WritingProvider } from '@/context/WritingContext'

export default function WritingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <WritingProvider>{children}</WritingProvider>
}
