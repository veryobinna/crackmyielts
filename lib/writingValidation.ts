import type { PromptChecklistItem } from "@/types/writing";

export interface WritingValidationWarning {
  code: string;
  message: string;
  severity: "warning" | "blocking";
}

interface WritingValidationInput {
  essay: string;
  taskType: string;
  minimumWords: number;
  checklist?: PromptChecklistItem[];
}

function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function hasParagraphBreaks(text: string) {
  return /\n\s*\n/.test(text.trim());
}

function getMissingChecklistItems(
  essay: string,
  checklist: PromptChecklistItem[] = []
) {
  const lowerEssay = essay.toLowerCase();

  return checklist.filter((item) => {
    if (!item.keywords?.length) {
      return false;
    }

    return !item.keywords.some((keyword) =>
      lowerEssay.includes(keyword.toLowerCase())
    );
  });
}

export function getWritingValidationWarnings({
  essay,
  taskType,
  minimumWords,
  checklist = [],
}: WritingValidationInput): WritingValidationWarning[] {
  const warnings: WritingValidationWarning[] = [];
  const wordCount = countWords(essay);

  if (wordCount === 0) {
    return warnings;
  }

  const minimumScorableWords = taskType === "task1" ? 40 : 80;

  if (wordCount < minimumScorableWords) {
    warnings.push({
      code: "too-short",
      severity: "blocking",
      message:
        taskType === "task1"
          ? "Write at least 40 words."
          : "Write at least 80 words.",
    });
  } else if (wordCount < minimumWords) {
    warnings.push({
      code: "under-word-limit",
      severity: "warning",
      message: `This draft is below the recommended ${minimumWords}-word target.`,
    });
  }

  if (wordCount >= 80 && !hasParagraphBreaks(essay)) {
    warnings.push({
      code: "no-paragraphs",
      severity: "warning",
      message:
        "Add paragraph breaks so your ideas are easier to follow and score better for coherence.",
    });
  }

  if (taskType === "task1" && wordCount >= 60) {
    const missingItems = getMissingChecklistItems(essay, checklist).slice(0, 2);

    if (missingItems.length > 0) {
      warnings.push({
        code: "missing-task-points",
        severity: "warning",
        message: `This draft may not fully cover the prompt yet: ${missingItems
          .map((item) => item.label)
          .join("; ")}.`,
      });
    }
  }

  return warnings;
}
