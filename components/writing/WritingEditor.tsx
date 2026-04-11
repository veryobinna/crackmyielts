"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import DOMPurify from "dompurify";
import Image from "next/image";
import { ScoringResponse } from "@/types/writing";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import FeedbackCard from "../FeedBackCard";

// Mock data for writing hints
const writingHints = {
  task1: [
    { type: "structure", text: "Start with an overview of the data/image" },
    {
      type: "vocabulary",
      text: "Use appropriate data reporting verbs (shows, indicates, demonstrates)",
    },
    {
      type: "grammar",
      text: "Use past tense for historical data, present tense for current trends",
    },
  ],
  task2: [
    { type: "structure", text: "Clear introduction with your position" },
    { type: "vocabulary", text: "Use precise vocabulary and clear linking words" },
    { type: "grammar", text: "Mix complex and simple sentences" },
  ],
};

interface WritingEditorProps {
  examType: string;
  taskType: string;
  submitPath?: string;
  demoMode?: boolean;
  topic: {
    title: string;
    difficulty: string;
    description: string;
    instructions?: string;
    imageUrl?: string;
  };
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
  const editorRef = useRef<HTMLTextAreaElement>(null);

  // Initialize timer based on task type
  useEffect(() => {
    const initialTime = taskType === "task1" ? 20 * 60 : 40 * 60; // 20 or 40 minutes in seconds
    setTimeRemaining(initialTime);
  }, [taskType]);

  // Countdown timer
  useEffect(() => {
    let timerId: NodeJS.Timeout;

    if (timeRemaining > 0 && !feedback) {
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
  }, [timeRemaining, feedback]);

  // Format time for display
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  // Memoized statistics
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

  const handleEditorChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEssay(e.target.value);
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage("");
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
          demoMode,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Failed to submit essay");
      }

      const data: ScoringResponse = await response.json();

      // Log the feedback data to help debug
      console.log("Feedback data:", data);

      setFeedback(data);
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

  // Utility function to determine color based on score
  const getScoreColor = (score: number) => {
    if (score >= 7) {
      return "bg-green-100 text-green-800";
    } else if (score >= 4) {
      return "bg-amber-100 text-amber-800";
    } else {
      return "bg-red-100 text-red-800";
    }
  };

  const sanitizedHtmlCorrections = useMemo(() => {
    if (!feedback?.htmlCorrections) return "";
    // **Unescape the escaped quotes**
    const unescapedHtml = feedback.htmlCorrections.replace(/\\"/g, '"');
    return DOMPurify.sanitize(unescapedHtml);
  }, [feedback]);

  const sanitizedCorrectedText = useMemo(() => {
    if (!feedback?.correctedText) return "";
    // **Unescape the escaped quotes**
    const unescapedHtml = feedback.correctedText.replace(/\\"/g, '"');
    return DOMPurify.sanitize(unescapedHtml);
  }, [feedback]);

  if (!topic) {
    return <div>Loading...</div>;
  }

  const hints = writingHints[taskType as keyof typeof writingHints] || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Topic and Timer Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Topic Section */}
        <div className="lg:col-span-3 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          {demoMode && (
            <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
              Demo mode is enabled. You can try the writing flow without signing in.
            </div>
          )}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-text">{topic.title}</h2>
            <div className="flex items-center gap-4">
              <span
                className={`text-sm px-3 py-1 rounded-full ${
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
          </div>
          <div className="prose max-w-none">
            <p className="text-text/80 mb-4">{topic.description}</p>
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
                  className="max-w-full h-auto rounded-lg"
                />
              </div>
            )}
          </div>
        </div>

        {/* Timer Section */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex flex-col items-center space-y-2">
              <h3 className="text-lg font-medium text-text">Time Remaining</h3>
              <div className="flex items-center gap-2">
                <div className="text-3xl font-bold text-primary">
                  {hideTimeDisplay ? "*****" : formatTime(timeRemaining)}
                </div>
                <button
                  onClick={() => setHideTimeDisplay(!hideTimeDisplay)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                  title={hideTimeDisplay ? "Show time" : "Hide time"}
                >
                  {hideTimeDisplay ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-5 h-5"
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
                      className="w-5 h-5"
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
                {taskType === "task1"
                  ? "Recommended: 20 minutes"
                  : "Recommended: 40 minutes"}
              </div>
            </div>
          </div>
      </div>

      {/* Writing Section with Side Hints */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 ">
        {/* Main Editor Section */}
        <div className="lg:col-span-3 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          {feedback ? (
            <div className="space-y-6">
              {/* Score and Toggle Button */}
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">
                  Your Score:{" "}
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${getScoreColor(
                      feedback.score
                    )}`}
                  >
                    {feedback.score}
                  </span>
                </h3>
                <button
                  onClick={() => setShowCleanVersion(!showCleanVersion)}
                  className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  {showCleanVersion
                    ? "Show Original Version"
                    : "Show Corrected Version"}
                </button>
              </div>

              {/* Corrected Text or Original Text */}
              <div className="w-full min-h-[calc(100vh-32rem)] p-4 border border-gray-200 rounded-lg overflow-visible prose prose-sm max-w-none">
                {showCleanVersion ? (
                  <div
                    dangerouslySetInnerHTML={{ __html: sanitizedCorrectedText }}
                  />
                ) : (
                  <>
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          className="w-5 h-5"
                        >
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span>
                          Hover over or tap the highlighted text to see
                          suggestions

                          {/* Responses are generated by AI and may be inaccurate */}
                        </span>
                      </div>
                    </div>
                    <div
                      dangerouslySetInnerHTML={{
                        __html: sanitizedHtmlCorrections,
                      }}
                    />
                  </>
                )}
              </div>

              {/* Detailed Feedback */}
              <div className="mt-6 space-y-4">
                <h4 className="font-medium">Feedback</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Grammatical Range Feedback */}
                  {feedback.feedback.grammaticalRange && (
                    <FeedbackCard
                      title="Grammatical Range"
                      score={feedback.feedback.grammaticalRange.score}
                      comment={feedback.feedback.grammaticalRange.comment}
                      getScoreColor={getScoreColor}
                    />
                  )}

                  {/* Lexical Resource Feedback */}
                  {feedback.feedback.lexicalResource && (
                    <FeedbackCard
                      title="Lexical Resource"
                      score={feedback.feedback.lexicalResource.score}
                      comment={feedback.feedback.lexicalResource.comment}
                      getScoreColor={getScoreColor}
                    />
                  )}

                  {/* Coherence and Cohesion Feedback */}
                  {feedback.feedback.coherenceAndCohesion && (
                    <FeedbackCard
                      title="Coherence and Cohesion"
                      score={feedback.feedback.coherenceAndCohesion.score}
                      comment={feedback.feedback.coherenceAndCohesion.comment}
                      getScoreColor={getScoreColor}
                    />
                  )}

                  {/* Task Response Feedback */}
                  {feedback.feedback.taskResponse && (
                    <FeedbackCard
                      title="Task Response"
                      score={feedback.feedback.taskResponse.score}
                      comment={feedback.feedback.taskResponse.comment}
                      getScoreColor={getScoreColor}
                    />
                  )}

                  {/* Overall Feedback */}
                  {feedback.feedback.overall && (
                    <FeedbackCard
                      title="Overall"
                      score={feedback.feedback.overall.score}
                      comment={feedback.feedback.overall.comment}
                      getScoreColor={getScoreColor}
                    />
                  )}

                  {/* Suggestions */}
                  {feedback.feedback.improvements.length > 0 && (
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h5 className="font-medium text-sm mb-2">Suggestions</h5>
                      <ul className="space-y-2">
                        {feedback.feedback.improvements.map(
                          (improvement, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-2 text-sm text-gray-600"
                            >
                              <span className="mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0"></span>
                              <span>{improvement}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              {errorMessage && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}
              <textarea
                ref={editorRef}
                value={essay}
                onChange={handleEditorChange}
                className="w-full min-h-[calc(100vh-24rem)] p-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none font-sans text-base leading-relaxed"
                placeholder="Start writing your response here..."
              />

              <div className="mt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-4 text-sm text-text/70">
                  <div>Words: {stats.wordCount}</div>
                  <div>Characters: {stats.charCount}</div>
                  <div>Advanced Phrases Used: {stats.advancedPhrases}</div>
                </div>

                <button
                  className="w-full md:w-auto px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleSubmit}
                  disabled={isSubmitting || essay.trim().length === 0}
                >
                  {isSubmitting ? "Submitting..." : "Submit"}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Side Sections */}
        <div className="space-y-6">
          {/* Writing Hints Section */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-medium text-text mb-4">
              Writing Hints
            </h3>
            <div className="space-y-3">
              {hints.map((hint, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-2 p-3 rounded-lg bg-gray-50"
                >
                  <span
                    className={`self-start px-2 py-1 rounded text-sm ${
                      hint.type === "vocabulary"
                        ? "bg-blue-100 text-blue-800"
                        : hint.type === "structure"
                        ? "bg-purple-100 text-purple-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {hint.type}
                  </span>
                  <p className="text-text/80 text-sm">{hint.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Tips Section */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h4 className="text-lg font-medium text-text mb-4">Quick Tips</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0"></span>
                <span className="text-sm text-text/80">
                  Stay on topic and address all parts of the question
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0"></span>
                <span className="text-sm text-text/80">
                  Use clear paragraph structure with topic sentences
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0"></span>
                <span className="text-sm text-text/80">
                  Aim for 250+ words for Task 2, 150+ for Task 1
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0"></span>
                <span className="text-sm text-text/80">
                  Use a mix of complex and simple sentences
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0"></span>
                <span className="text-sm text-text/80">
                  Include examples to support your arguments
                </span>
              </li>
            </ul>
          </div>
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
