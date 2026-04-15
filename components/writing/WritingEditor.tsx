"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import DOMPurify from "dompurify";
import Image from "next/image";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import FeedbackCard from "../FeedBackCard";
import {
  type LetterTone,
  type PromptChecklistItem,
  type RecentWritingAttempt,
  type ScoringResponse,
  type ScoringStageEvent,
  type ScoringStreamEvent,
} from "@/types/writing";
import {
  getDraftStorageKey,
  loadDraft,
  saveDraft,
} from "@/lib/writingDraftStorage";
import {
  loadRecentAttempts,
  saveRecentAttempt,
} from "@/lib/writingHistory";
import { getWritingValidationWarnings } from "@/lib/writingValidation";

function normalizeCorrectionMarkup(html: string) {
  let normalized = html;

  normalized = normalized.replace(
    /class=(["'])correction-replace\1/g,
    'class="error-text error-major correction-group"'
  );
  normalized = normalized.replace(
    /class=(["'])correction-add\1/g,
    'class="correction-text correction-group"'
  );
  normalized = normalized.replace(
    /class=(["'])correction\1/g,
    'class="error-text error-major correction-group"'
  );

  normalized = normalized.replace(
    /<span([^>]*class="[^"]*error-text[^"]*"[^>]*)>/g,
    (match, attrs: string) => {
      if (/data-tooltip=/.test(attrs)) {
        return `<span${attrs}>`;
      }

      if (/error-critical/.test(attrs)) {
        return `<span${attrs} data-tooltip="High-impact issue affecting accuracy or meaning">`;
      }

      if (/error-minor/.test(attrs)) {
        return `<span${attrs} data-tooltip="Minor wording, grammar, or clarity issue">`;
      }

      return `<span${attrs} data-tooltip="Main wording, grammar, or tone issue to revise">`;
    }
  );

  normalized = normalized.replace(
    /<span([^>]*class="[^"]*correction-text[^"]*"[^>]*)>/g,
    (match, attrs: string) => {
      if (/data-tooltip=/.test(attrs)) {
        return `<span${attrs}>`;
      }

      return `<span${attrs} data-tooltip="Suggested revision">`;
    }
  );

  return normalized;
}

function getToneLabel(tone?: LetterTone) {
  if (tone === "semi-formal") {
    return "Semi-formal";
  }

  if (tone === "informal") {
    return "Informal";
  }

  return "Formal";
}

function getWritingHints(taskType: string, tone?: LetterTone) {
  if (taskType === "task1") {
    return [
      {
        type: "structure",
        text: "State the purpose of the letter clearly in the opening lines.",
      },
      {
        type: "tone",
        text: `Keep the letter ${getToneLabel(tone).toLowerCase()} from greeting to closing.`,
      },
      {
        type: "grammar",
        text: "Cover every bullet point with complete sentences and a clear request, explanation, or next step.",
      },
    ];
  }

  return [
    { type: "structure", text: "Open with a clear introduction and position." },
    {
      type: "vocabulary",
      text: "Use precise vocabulary and linking words that feel natural, not forced.",
    },
    {
      type: "grammar",
      text: "Develop each paragraph with a clear idea and a mix of sentence structures.",
    },
  ];
}

function getQuickTips(taskType: string, tone?: LetterTone) {
  if (taskType === "task1") {
    return [
      `Match the tone to the situation. This prompt is ${getToneLabel(tone).toLowerCase()}.`,
      "Make sure you cover every bullet point in the prompt.",
      "Use paragraph breaks for purpose, details, and request or next step.",
      "Keep the letter direct, polite, and easy to follow.",
      "Aim for 150+ words without repeating the same point.",
    ];
  }

  return [
    "Stay on topic and address all parts of the question.",
    "Use clear paragraph structure with topic sentences.",
    "Aim for 250+ words and develop each main idea with support.",
    "Use a mix of complex and simple sentences.",
    "Include relevant examples to strengthen your argument.",
  ];
}

function getHintTagClasses(type: string) {
  if (type === "tone") {
    return "bg-amber-100 text-amber-800";
  }

  if (type === "vocabulary") {
    return "bg-blue-100 text-blue-800";
  }

  if (type === "structure") {
    return "bg-purple-100 text-purple-800";
  }

  return "bg-green-100 text-green-800";
}

function formatAttemptTime(value: string) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`}
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

interface SectionProps {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  rightContent?: ReactNode;
}

function CollapsibleSection({
  title,
  open,
  onToggle,
  children,
  rightContent,
}: SectionProps) {
  return (
    <div className="rounded-lg border border-gray-200">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left"
      >
        <div className="flex items-center gap-3">
          <h4 className="font-medium text-text">{title}</h4>
          {rightContent}
        </div>
        <ChevronIcon open={open} />
      </button>
      {open && <div className="border-t border-gray-200 px-4 py-4">{children}</div>}
    </div>
  );
}

interface WritingEditorTopic {
  id: string;
  title: string;
  difficulty: string;
  description: string;
  category?: string;
  instructions?: string;
  imageUrl?: string;
  wordLimit?: number;
  timeLimit?: number;
  tone?: LetterTone;
  checklist?: PromptChecklistItem[];
}

interface WritingEditorProps {
  examType: string;
  taskType: string;
  submitPath?: string;
  demoMode?: boolean;
  topic: WritingEditorTopic;
}

export function WritingEditor({
  examType,
  taskType,
  submitPath = "/api/writing/score",
  demoMode = false,
  topic,
}: WritingEditorProps) {
  const [essay, setEssay] = useState("");
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<ScoringResponse | null>(null);
  const [showCleanVersion, setShowCleanVersion] = useState(false);
  const [hideTimeDisplay, setHideTimeDisplay] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [progressEvents, setProgressEvents] = useState<ScoringStageEvent[]>([]);
  const [isDraftReady, setIsDraftReady] = useState(false);
  const [recentAttempts, setRecentAttempts] = useState<RecentWritingAttempt[]>([]);
  const [expandedSections, setExpandedSections] = useState({
    corrections: true,
    feedback: true,
    suggestions: true,
  });
  const autosaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const minimumWords = topic.wordLimit ?? (taskType === "task1" ? 150 : 250);
  const recommendedMinutes = topic.timeLimit ?? (taskType === "task1" ? 20 : 40);
  const draftStorageKey = getDraftStorageKey(examType, taskType, topic.id);

  useEffect(() => {
    setFeedback(null);
    setProgressEvents([]);
    setErrorMessage("");
    setShowCleanVersion(false);
    setIsDraftReady(false);
    setEssay(loadDraft(draftStorageKey));
    setTimeRemaining(recommendedMinutes * 60);
    setRecentAttempts(loadRecentAttempts());
    setIsDraftReady(true);
  }, [draftStorageKey, recommendedMinutes]);

  useEffect(() => {
    let timerId: NodeJS.Timeout;

    if (timeRemaining > 0 && !feedback && !isSubmitting) {
      timerId = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerId);
            return 0;
          }

          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerId) {
        clearInterval(timerId);
      }
    };
  }, [feedback, isSubmitting, timeRemaining]);

  useEffect(() => {
    if (!isDraftReady) {
      return;
    }

    if (autosaveTimeoutRef.current) {
      clearTimeout(autosaveTimeoutRef.current);
    }

    autosaveTimeoutRef.current = setTimeout(() => {
      saveDraft(draftStorageKey, essay);
    }, 400);

    return () => {
      if (autosaveTimeoutRef.current) {
        clearTimeout(autosaveTimeoutRef.current);
      }
    };
  }, [draftStorageKey, essay, isDraftReady]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const stats = useMemo(() => {
    const words = essay.trim().split(/\s+/).filter(Boolean);
    const advancedPhrases = words.filter(
      (word) =>
        word.length > 5 ||
        /\b(however|therefore|moreover|furthermore|consequently)\b/i.test(word)
    ).length;

    return {
      wordCount: words.length,
      charCount: essay.length,
      advancedPhrases,
    };
  }, [essay]);

  const validationWarnings = useMemo(
    () =>
      getWritingValidationWarnings({
        essay,
        taskType,
        minimumWords,
        checklist: topic.checklist,
      }),
    [essay, minimumWords, taskType, topic.checklist]
  );

  const blockingWarning = validationWarnings.find(
    (warning) => warning.severity === "blocking"
  );

  const sanitizedHtmlCorrections = useMemo(() => {
    if (!feedback?.htmlCorrections) return "";
    const unescapedHtml = feedback.htmlCorrections.replace(/\\"/g, '"');
    return DOMPurify.sanitize(normalizeCorrectionMarkup(unescapedHtml));
  }, [feedback]);

  const sanitizedCorrectedText = useMemo(() => {
    if (!feedback?.correctedText) return "";
    const unescapedHtml = feedback.correctedText.replace(/\\"/g, '"');
    return DOMPurify.sanitize(unescapedHtml);
  }, [feedback]);

  const hints = useMemo(
    () => getWritingHints(taskType, topic.tone),
    [taskType, topic.tone]
  );
  const taskQuickTips = useMemo(
    () => getQuickTips(taskType, topic.tone),
    [taskType, topic.tone]
  );
  const isQuotaError = /quota limit exceeded/i.test(errorMessage);
  const showSideProgress = isSubmitting;
  const criteriaLabels = [
    "Task response",
    "Coherence and cohesion",
    "Lexical resource",
    "Grammatical range and accuracy",
  ];
  const submitDisabledReason =
    essay.trim().length === 0
      ? "Write your response first."
      : blockingWarning?.message;
  const isSubmitDisabled =
    isSubmitting || essay.trim().length === 0 || Boolean(blockingWarning);

  const handleEditorChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEssay(e.target.value);
  };

  const toggleSection = (key: keyof typeof expandedSections) => {
    setExpandedSections((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    if (blockingWarning) {
      setErrorMessage(blockingWarning.message);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    setProgressEvents([]);

    try {
      const response = await fetch(submitPath, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          essay,
          examType,
          taskType,
          prompt: {
            topicId: topic.id,
            title: topic.title,
            category: topic.category,
            description: topic.description,
            instructions: topic.instructions || "",
            wordLimit: minimumWords,
            timeLimit: recommendedMinutes,
            tone: topic.tone,
            checklist: topic.checklist,
          },
          demoMode,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Failed to submit essay");
      }

      if (!response.body) {
        throw new Error("No response body received from the server");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finalResult: ScoringResponse | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine) {
            continue;
          }

          const event = JSON.parse(trimmedLine) as ScoringStreamEvent;

          if (event.type === "stage") {
            setProgressEvents((previous) => [...previous, event]);
          } else if (event.type === "result") {
            finalResult = event.data;
          } else if (event.type === "error") {
            throw new Error(event.message);
          }
        }
      }

      if (buffer.trim()) {
        const event = JSON.parse(buffer.trim()) as ScoringStreamEvent;
        if (event.type === "result") {
          finalResult = event.data;
        } else if (event.type === "stage") {
          setProgressEvents((previous) => [...previous, event]);
        } else if (event.type === "error") {
          throw new Error(event.message);
        }
      }

      if (!finalResult) {
        throw new Error("Scoring finished without a final result");
      }

      setFeedback(finalResult);
      setRecentAttempts(
        saveRecentAttempt(topic.id, topic.title, taskType, finalResult)
      );
    } catch (error) {
      console.error("Error submitting essay:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "There was an error submitting your essay. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 7) {
      return "bg-green-100 text-green-800";
    } else if (score >= 4) {
      return "bg-amber-100 text-amber-800";
    } else {
      return "bg-red-100 text-red-800";
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-semibold text-text">{topic.title}</h2>
              {topic.tone && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-800">
                  {getToneLabel(topic.tone)}
                </span>
              )}
            </div>
            <span
              className={`rounded-full px-3 py-1 text-sm ${
                topic.difficulty === "easy"
                  ? "bg-green-100 text-green-800"
                  : topic.difficulty === "medium"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {topic.difficulty}
            </span>
          </div>
          <div className="prose max-w-none">
            <p className="mb-4 text-text/80">{topic.description}</p>
            {topic.instructions && (
              <div
                className="mb-4"
                dangerouslySetInnerHTML={{ __html: topic.instructions }}
              />
            )}
            {topic.imageUrl && (
              <div className="mt-4">
                <Image
                  src={topic.imageUrl}
                  alt="Task visual"
                  width={1200}
                  height={800}
                  className="h-auto max-w-full rounded-lg"
                />
              </div>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center space-y-2">
            <h3 className="text-lg font-medium text-text">Time Remaining</h3>
            <div className="flex items-center gap-2">
              <div className="text-3xl font-bold text-primary">
                {hideTimeDisplay ? "*****" : formatTime(timeRemaining)}
              </div>
              <button
                onClick={() => setHideTimeDisplay(!hideTimeDisplay)}
                className="rounded-full p-1 transition-colors hover:bg-gray-100"
                title={hideTimeDisplay ? "Show time" : "Hide time"}
              >
                {hideTimeDisplay ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="h-5 w-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="h-5 w-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                    />
                  </svg>
                )}
              </button>
            </div>
            <div className="text-sm text-text/60">
              Recommended: {recommendedMinutes} minutes
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm lg:col-span-3">
          {feedback && (
            <div className="mb-8 space-y-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <h3 className="text-xl font-semibold">
                  Latest Score:{" "}
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${getScoreColor(
                      feedback.score
                    )}`}
                  >
                    {feedback.score}
                  </span>
                </h3>
                <button
                  onClick={() => setShowCleanVersion(!showCleanVersion)}
                  className="rounded-lg bg-gray-100 px-4 py-2 text-sm transition-colors hover:bg-gray-200"
                >
                  {showCleanVersion
                    ? "Show highlighted version"
                    : "Show corrected version"}
                </button>
              </div>

              <CollapsibleSection
                title="Corrections"
                open={expandedSections.corrections}
                onToggle={() => toggleSection("corrections")}
                rightContent={
                  <span className="text-xs text-text/60">
                    {showCleanVersion ? "Corrected version" : "Highlighted version"}
                  </span>
                }
              >
                <div className="mb-4 flex flex-wrap gap-3 text-xs text-text/70">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm bg-red-200 ring-1 ring-red-500/40" />
                    <span>High-impact issue</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm bg-amber-200 ring-1 ring-amber-500/40" />
                    <span>Main issue to revise</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm bg-blue-200 ring-1 ring-blue-500/40" />
                    <span>Minor issue</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-600">Aa</span>
                    <span>Suggested wording</span>
                  </div>
                </div>
                <div className="writing-content prose min-h-[24rem] max-w-none overflow-visible rounded-lg border border-gray-200 p-4 prose-sm">
                  {showCleanVersion ? (
                    <div
                      dangerouslySetInnerHTML={{ __html: sanitizedCorrectedText }}
                    />
                  ) : (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: sanitizedHtmlCorrections,
                      }}
                    />
                  )}
                </div>
              </CollapsibleSection>

              <CollapsibleSection
                title="Criteria Feedback"
                open={expandedSections.feedback}
                onToggle={() => toggleSection("feedback")}
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {feedback.feedback.grammaticalRange && (
                    <FeedbackCard
                      title="Grammatical Range"
                      score={feedback.feedback.grammaticalRange.score}
                      comment={feedback.feedback.grammaticalRange.comment}
                      getScoreColor={getScoreColor}
                    />
                  )}

                  {feedback.feedback.lexicalResource && (
                    <FeedbackCard
                      title="Lexical Resource"
                      score={feedback.feedback.lexicalResource.score}
                      comment={feedback.feedback.lexicalResource.comment}
                      getScoreColor={getScoreColor}
                    />
                  )}

                  {feedback.feedback.coherenceAndCohesion && (
                    <FeedbackCard
                      title="Coherence and Cohesion"
                      score={feedback.feedback.coherenceAndCohesion.score}
                      comment={feedback.feedback.coherenceAndCohesion.comment}
                      getScoreColor={getScoreColor}
                    />
                  )}

                  {feedback.feedback.taskResponse && (
                    <FeedbackCard
                      title="Task Response"
                      score={feedback.feedback.taskResponse.score}
                      comment={feedback.feedback.taskResponse.comment}
                      getScoreColor={getScoreColor}
                    />
                  )}

                  {feedback.feedback.overall && (
                    <FeedbackCard
                      title="Overall"
                      score={feedback.feedback.overall.score}
                      comment={feedback.feedback.overall.comment}
                      getScoreColor={getScoreColor}
                    />
                  )}
                </div>
              </CollapsibleSection>

              {feedback.feedback.improvements.length > 0 && (
                <CollapsibleSection
                  title="Suggestions"
                  open={expandedSections.suggestions}
                  onToggle={() => toggleSection("suggestions")}
                  rightContent={
                    <span className="text-xs text-text/60">
                      {feedback.feedback.improvements.length} items
                    </span>
                  }
                >
                  <ul className="space-y-2">
                    {feedback.feedback.improvements.map((improvement, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-sm text-gray-600"
                      >
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"></span>
                        <span>{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </CollapsibleSection>
              )}
            </div>
          )}

          {errorMessage && (
            <div
              className={`mb-4 rounded-lg px-4 py-3 text-sm ${
                isQuotaError
                  ? "border border-amber-200 bg-amber-50 text-amber-800"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {errorMessage}
            </div>
          )}

          <textarea
            value={essay}
            onChange={handleEditorChange}
            className={`w-full rounded-lg border border-gray-200 p-4 font-sans text-base leading-relaxed focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary resize-none ${
              feedback ? "min-h-[20rem]" : "min-h-[calc(100vh-24rem)]"
            }`}
            placeholder="Start writing your response here..."
          />

          <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-2 text-sm text-text/70">
              <div className="flex flex-wrap gap-4">
                <div>Words: {stats.wordCount}</div>
                <div>Characters: {stats.charCount}</div>
                <div>Advanced Phrases Used: {stats.advancedPhrases}</div>
              </div>
            </div>

            <div
              data-tooltip={!isSubmitting ? submitDisabledReason : undefined}
              className={`inline-block w-full md:w-auto ${
                isSubmitDisabled ? "cursor-not-allowed" : ""
              }`}
            >
              <button
                className={`w-full rounded-lg bg-primary px-6 py-2 text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto ${
                  isSubmitDisabled ? "pointer-events-none" : ""
                }`}
                onClick={handleSubmit}
                disabled={isSubmitDisabled}
              >
                {isSubmitting
                  ? "Scoring..."
                  : feedback
                  ? "Revise and resubmit"
                  : "Submit"}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {showSideProgress ? (
            <>
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-medium text-text">
                    Scoring Progress
                  </h3>
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                </div>
                <p className="mt-2 text-sm text-text/70">
                  The evaluator is reviewing the prompt and applying the IELTS writing criteria.
                </p>
                <ul className="mt-4 space-y-3">
                  {progressEvents.map((event, index) => (
                    <li
                      key={`${event.step}-${index}`}
                      className="flex items-start gap-2"
                    >
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                      <span className="text-sm text-text/80">{event.message}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h4 className="mb-4 text-lg font-medium text-text">
                  IELTS Criteria
                </h4>
                <ul className="space-y-3">
                  {criteriaLabels.map((label) => (
                    <li key={label} className="flex items-center gap-3">
                      <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                      <span className="text-sm text-text/80">{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="text-lg font-medium text-text">Prompt Checklist</h3>
                  {topic.tone && (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-800">
                      {getToneLabel(topic.tone)}
                    </span>
                  )}
                </div>
                <ul className="space-y-3">
                  {(topic.checklist || []).map((item) => (
                    <li key={item.label} className="flex items-start gap-2">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"></span>
                      <span className="text-sm text-text/80">{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-lg font-medium text-text">
                  Writing Hints
                </h3>
                <div className="space-y-3">
                  {hints.map((hint, index) => (
                    <div
                      key={index}
                      className="flex flex-col gap-2 rounded-lg bg-gray-50 p-3"
                    >
                      <span
                        className={`self-start rounded px-2 py-1 text-sm ${getHintTagClasses(
                          hint.type
                        )}`}
                      >
                        {hint.type}
                      </span>
                      <p className="text-sm text-text/80">{hint.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h4 className="mb-4 text-lg font-medium text-text">Quick Tips</h4>
                <ul className="space-y-3">
                  {taskQuickTips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"></span>
                      <span className="text-sm text-text/80">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {recentAttempts.length > 0 && (
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h4 className="text-lg font-medium text-text">Recent Attempts</h4>
                    <span className="text-xs text-text/60">
                      {recentAttempts.length} saved locally
                    </span>
                  </div>
                  <ul className="space-y-3">
                    {recentAttempts.map((attempt) => (
                      <li
                        key={attempt.id}
                        className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-sm font-medium text-text">
                              {attempt.topicTitle}
                            </div>
                            <div className="mt-1 text-xs text-text/60">
                              {attempt.taskType.toUpperCase()} • {formatAttemptTime(attempt.createdAt)}
                            </div>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getScoreColor(
                              attempt.score
                            )}`}
                          >
                            {attempt.score}
                          </span>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-text/70">
                          <div>TR {attempt.criteria.taskResponse}</div>
                          <div>CC {attempt.criteria.coherenceAndCohesion}</div>
                          <div>LR {attempt.criteria.lexicalResource}</div>
                          <div>GR {attempt.criteria.grammaticalRange}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Tooltip
        id="correction-tooltip"
        style={{
          backgroundColor: "#1f2937",
          color: "#ffffff",
          padding: "0.75rem 1rem",
          borderRadius: "0.5rem",
          fontSize: "0.875rem",
          lineHeight: "1.25rem",
          zIndex: 9999,
          maxWidth: "20rem",
        }}
        place="top"
        delayShow={200}
        className="!z-50"
      />
    </div>
  );
}
