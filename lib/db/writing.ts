import { prisma } from '@/lib/prisma'
import type { ScoringResponse } from '@/types/writing'

export async function createWritingSubmission({
  userId,
  examType,
  taskType,
  essay,
  scoringResponse,
}: {
  userId: string
  examType: string
  taskType: string
  essay: string
  scoringResponse: ScoringResponse
}) {
  return prisma.writingSubmission.create({
    data: {
      userId,
      examType,
      taskType,
      essay,
      score: scoringResponse.score,
      correctedText: scoringResponse.correctedText,
      highlights: scoringResponse.highlights,
      feedback: scoringResponse.feedback,
    },
  })
}

export async function getUserWritingSubmissions(userId: string) {
  return prisma.writingSubmission.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}

export async function getWritingSubmission(id: string) {
  return prisma.writingSubmission.findUnique({
    where: {
      id,
    },
  })
}
