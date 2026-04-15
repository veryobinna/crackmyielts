const DRAFT_STORAGE_PREFIX = "cmi:draft";

export function getDraftStorageKey(
  examType: string,
  taskType: string,
  topicId: string
) {
  return `${DRAFT_STORAGE_PREFIX}:${examType}:${taskType}:${topicId}`;
}

export function loadDraft(storageKey: string) {
  if (typeof window === "undefined") {
    return "";
  }

  return window.localStorage.getItem(storageKey) || "";
}

export function saveDraft(storageKey: string, essay: string) {
  if (typeof window === "undefined") {
    return;
  }

  if (!essay.trim()) {
    window.localStorage.removeItem(storageKey);
    return;
  }

  window.localStorage.setItem(storageKey, essay);
}
