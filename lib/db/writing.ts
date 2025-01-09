// lib/db/writing.ts

import { prisma } from '@/lib/prisma';
import type { ScoringResponse } from '@/types/writing';

/**
 * Creates a new writing submission in the database.
 */
export async function createWritingSubmission({
  userId,
  examType,
  taskType,
  essay,
  scoringResponse,
}: {
  userId: string;
  examType: string;
  taskType: string;
  essay: string;
  scoringResponse: ScoringResponse;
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
      htmlCorrections: scoringResponse.htmlCorrections, // New field added
    },
  });
}

/**
 * Retrieves all writing submissions for a specific user.
 */
export async function getUserWritingSubmissions(userId: string) {
  return prisma.writingSubmission.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

/**
 * Retrieves a single writing submission by its ID.
 */
export async function getWritingSubmission(id: string) {
  return prisma.writingSubmission.findUnique({
    where: {
      id,
    },
  });
}