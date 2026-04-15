import type { RecentWritingAttempt, ScoringResponse } from "@/types/writing";

const HISTORY_STORAGE_KEY = "cmi:recent-writing-attempts";
const MAX_HISTORY_ITEMS = 6;

export function loadRecentAttempts(): RecentWritingAttempt[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const stored = window.localStorage.getItem(HISTORY_STORAGE_KEY);

    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored) as RecentWritingAttempt[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRecentAttempt(
  topicId: string,
  topicTitle: string,
  taskType: string,
  response: ScoringResponse
) {
  if (typeof window === "undefined") {
    return [];
  }

  const nextAttempt: RecentWritingAttempt = {
    id: `${topicId}-${Date.now()}`,
    topicId,
    topicTitle,
    taskType,
    score: response.score,
    createdAt: new Date().toISOString(),
    criteria: {
      taskResponse: response.feedback.taskResponse.score,
      coherenceAndCohesion: response.feedback.coherenceAndCohesion.score,
      lexicalResource: response.feedback.lexicalResource.score,
      grammaticalRange: response.feedback.grammaticalRange.score,
    },
  };

  const nextHistory = [nextAttempt, ...loadRecentAttempts()].slice(
    0,
    MAX_HISTORY_ITEMS
  );

  window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));

  return nextHistory;
}
