'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface WritingContextType {
  timeRemaining: number
  startTimer: (minutes: number) => void
  pauseTimer: () => void
  resetTimer: () => void
}

const WritingContext = createContext<WritingContextType | undefined>(undefined)

export function WritingProvider({ children }: { children: ReactNode }) {
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout

    if (isActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((time) => time - 1)
      }, 1000)
    } else if (timeRemaining === 0) {
      setIsActive(false)
    }

    return () => {
      if (interval) {
        clearInterval(interval)
      }
    }
  }, [isActive, timeRemaining])

  const startTimer = (minutes: number) => {
    setTimeRemaining(minutes * 60)
    setIsActive(true)
  }

  const pauseTimer = () => {
    setIsActive(false)
  }

  const resetTimer = () => {
    setTimeRemaining(0)
    setIsActive(false)
  }

  return (
    <WritingContext.Provider
      value={{
        timeRemaining,
        startTimer,
        pauseTimer,
        resetTimer,
      }}
    >
      {children}
    </WritingContext.Provider>
  )
}

export function useWritingContext() {
  const context = useContext(WritingContext)
  if (context === undefined) {
    throw new Error('useWritingContext must be used within a WritingProvider')
  }
  return context
}
