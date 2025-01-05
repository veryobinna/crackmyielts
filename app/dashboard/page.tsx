'use client'

import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import Image from 'next/image'

export default function Dashboard() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">
          <Image
            src="/logo/crackmyielts-logo.png"
            alt="CrackMyIELTS Logo"
            width={150}
            height={40}
            className="h-10 w-auto"
          />
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    redirect('/auth/login')
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-text">
          Welcome, {session?.user?.name}!
        </h1>
        <p className="mt-2 text-text/70">
          Your IELTS preparation journey starts here.
        </p>
      </div>
    </div>
  )
}
