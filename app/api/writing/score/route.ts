// app/api/writing/score/route.ts

import { NextResponse } from "next/server";
import { GoogleGenerativeAI, type GenerativeModel } from "@google/generative-ai";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import fs from "fs/promises"; // Import the fs/promises module
import path from "path"; // Import the path module for handling file paths
import { extractJsonFromResponse } from "./utils";
import type {
  FeedbackCategory,
  ScoringResponse,
  ScoringStreamEvent,
  WritingPromptContext,
} from "@/types/writing";

/**
 * Prompt templates for staged IELTS scoring.
 */
const CONTEXT_TEMPLATE = `You are evaluating an IELTS General Training writing response.

Task Type: {taskType}
Prompt title: {title}
Prompt category: {category}
Prompt description: {description}
Prompt instructions: {instructions}
Expected tone: {tone}
Prompt checklist:
{checklist}
Minimum word target: {minimumWords}
Essay word count: {wordCount}

Essay:
{essay}
`;

const ANALYSIS_PROMPT = `${CONTEXT_TEMPLATE}
Evaluate the response exactly as an IELTS examiner would.

You must assess all four IELTS Writing criteria:
- Task Response
- Coherence and Cohesion
- Lexical Resource
- Grammatical Range and Accuracy

When evaluating Task Response, judge the essay against the exact prompt and checklist.
When the expected tone is provided, judge whether the response maintains that tone appropriately.

Return valid JSON only:
{
  "score": number,
  "feedback": {
    "taskResponse": {
      "score": number,
      "comment": "string",
      "strengths": ["string"],
      "issues": ["string"]
    },
    "coherenceAndCohesion": {
      "score": number,
      "comment": "string",
      "strengths": ["string"],
      "issues": ["string"]
    },
    "lexicalResource": {
      "score": number,
      "comment": "string",
      "strengths": ["string"],
      "issues": ["string"]
    },
    "grammaticalRange": {
      "score": number,
      "comment": "string",
      "strengths": ["string"],
      "issues": ["string"]
    },
    "overall": {
      "score": number,
      "comment": "string"
    },
    "improvements": ["string"]
  }
}
`;

const REWRITE_PROMPT = `${CONTEXT_TEMPLATE}
Using the exact prompt and the criterion evaluations below, create the corrected output.

Task Response evaluation: {taskResponse}
Coherence and Cohesion evaluation: {coherence}
Lexical Resource evaluation: {lexical}
Grammatical Range and Accuracy evaluation: {grammar}
Overall evaluation: {overall}

Return valid JSON only:
{
  "correctedText": "string",
  "htmlCorrections": "string"
}

Rules:
- "correctedText" must be the corrected version of the essay as HTML paragraphs using <p> tags.
- Match the task type. For Task 1, preserve letter style and tone. For Task 2, preserve essay structure.
- Keep the corrected text at or above the minimum word target.
- "htmlCorrections" must be the original essay rendered as HTML paragraphs with inline correction spans when useful.
- Use these exact classes for inline corrections:
  <span class="error-text error-critical correction-group" data-tooltip="clear explanation">original text</span>
  <span class="correction-text correction-group" data-tooltip="clear explanation">suggested correction</span>
- For moderate issues, use "error-text error-major correction-group".
- For minor issues, use "error-text error-minor correction-group".
- Do not invent alternative class names such as "correction", "correction-add", or "correction-replace".
- Do not use markdown or code fences.
`;

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

interface CriterionResult extends FeedbackCategory {
  strengths: string[];
  issues: string[];
}

interface PromptContextTokens {
  title: string;
  category: string;
  description: string;
  instructions: string;
  tone: string;
  checklist: string;
  minimumWords: number;
  wordCount: number;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fallbackHtmlEssay(essay: string) {
  return essay
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("");
}

function normalizeHtmlCorrections(html: string) {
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

function getUserFacingScoringErrorMessage(error: unknown) {
  const status =
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof (error as { status?: unknown }).status === "number"
      ? ((error as { status: number }).status as number)
      : null;

  const message = error instanceof Error ? error.message : String(error);
  const isQuotaError =
    status === 429 || /quota exceeded|too many requests|rate limit/i.test(message);

  if (isQuotaError) {
    return "Quota limit exceeded for AI scoring. Please try again later.";
  }

  return error instanceof Error ? error.message : "Failed to process request";
}

function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function clampBandScore(value: unknown) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return 0;
  }

  return Math.max(0, Math.min(9, Math.round(value * 2) / 2));
}

function toStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeCriterionResult(data: Record<string, unknown>): CriterionResult {
  return {
    score: clampBandScore(data.score),
    comment:
      typeof data.comment === "string"
        ? data.comment
        : "The response needs a more precise review in this category.",
    strengths: toStringArray(data.strengths),
    issues: toStringArray(data.issues),
  };
}

function buildPromptContext(
  prompt: WritingPromptContext,
  essay: string,
  taskType: string
): PromptContextTokens {
  const minimumWords = prompt.wordLimit ?? (taskType === "task1" ? 150 : 250);

  return {
    title: prompt.title || "Selected prompt",
    category: prompt.category || "",
    description: prompt.description || "",
    instructions: prompt.instructions || "",
    tone: prompt.tone || "not specified",
    checklist:
      prompt.checklist?.length
        ? prompt.checklist.map((item) => `- ${item.label}`).join("\n")
        : "- Answer the question directly and develop your ideas clearly.",
    minimumWords,
    wordCount: countWords(essay),
  };
}

function replacePromptTokens(
  template: string,
  values: Record<string, string | number>
) {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template
  );
}

async function generateJson<T extends Record<string, unknown>>(
  model: GenerativeModel,
  prompt: string
) {
  const result = await model.generateContent(prompt);
  const text = await result.response.text();
  const data = extractJsonFromResponse(text) as T;

  return { data, rawText: text };
}

function normalizeOverallFeedback(
  data: Record<string, unknown>,
  fallbackScores: number[]
) {
  const average =
    fallbackScores.reduce((sum, score) => sum + score, 0) / fallbackScores.length;

  return {
    score: clampBandScore(
      typeof data.score === "number" ? data.score : average
    ),
    comment:
      typeof data.comment === "string"
        ? data.comment
        : "The response shows mixed control across the IELTS writing criteria.",
  };
}

function normalizeAnalysisResult(data: Record<string, unknown>) {
  const feedback =
    data.feedback && typeof data.feedback === "object"
      ? (data.feedback as Record<string, unknown>)
      : {};

  const taskResponse = normalizeCriterionResult(
    feedback.taskResponse && typeof feedback.taskResponse === "object"
      ? (feedback.taskResponse as Record<string, unknown>)
      : {}
  );
  const coherenceAndCohesion = normalizeCriterionResult(
    feedback.coherenceAndCohesion &&
      typeof feedback.coherenceAndCohesion === "object"
      ? (feedback.coherenceAndCohesion as Record<string, unknown>)
      : {}
  );
  const lexicalResource = normalizeCriterionResult(
    feedback.lexicalResource && typeof feedback.lexicalResource === "object"
      ? (feedback.lexicalResource as Record<string, unknown>)
      : {}
  );
  const grammaticalRange = normalizeCriterionResult(
    feedback.grammaticalRange && typeof feedback.grammaticalRange === "object"
      ? (feedback.grammaticalRange as Record<string, unknown>)
      : {}
  );

  const scores = [
    taskResponse.score,
    coherenceAndCohesion.score,
    lexicalResource.score,
    grammaticalRange.score,
  ];

  const overall = normalizeOverallFeedback(
    feedback.overall && typeof feedback.overall === "object"
      ? (feedback.overall as Record<string, unknown>)
      : {},
    scores
  );

  return {
    score: clampBandScore(
      typeof data.score === "number" ? data.score : overall.score
    ),
    feedback: {
      taskResponse,
      coherenceAndCohesion,
      lexicalResource,
      grammaticalRange,
      overall,
      improvements: uniqueImprovements(
        toStringArray(feedback.improvements),
        taskResponse.issues,
        coherenceAndCohesion.issues,
        lexicalResource.issues,
        grammaticalRange.issues
      ),
    },
  };
}

function uniqueImprovements(...groups: string[][]) {
  return Array.from(
    new Set(
      groups
        .flat()
        .map((item) => item.trim())
        .filter(Boolean)
    )
  ).slice(0, 6);
}

async function saveAiResponse(
  userId: string,
  payload: Record<string, unknown>
) {
  try {
    const responsesDir = path.join(process.cwd(), "ai-responses");
    await fs.mkdir(responsesDir, { recursive: true });
    const filename = `response-${userId}-${Date.now()}.json`;
    const filePath = path.join(responsesDir, filename);
    await fs.writeFile(filePath, JSON.stringify(payload, null, 2), "utf8");
    console.log(`AI response saved to ${filePath}`);
  } catch (fileError) {
    console.error("Error saving AI response to file:", fileError);
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const {
      essay,
      examType,
      taskType,
      prompt,
      demoMode = false,
    } = await req.json();

    if (!essay || !examType || !taskType || !prompt) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!demoMode && !session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Missing Gemini API key" },
        { status: 500 }
      );
    }

    const promptContext = buildPromptContext(
      prompt as WritingPromptContext,
      essay,
      taskType as string
    );

    const model = new GoogleGenerativeAI(
      process.env.GEMINI_API_KEY
    ).getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.4,
        maxOutputTokens: 8192,
      },
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        const sendEvent = (event: ScoringStreamEvent) => {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        };

        void (async () => {
          try {
            sendEvent({
              type: "stage",
              step: "intake",
              message: "Preparing the response for IELTS evaluation",
            });

            const contextTokens = {
              taskType: String(taskType),
              title: promptContext.title,
              description: promptContext.description,
              instructions: promptContext.instructions || "",
              minimumWords: promptContext.minimumWords,
              wordCount: promptContext.wordCount,
              essay,
            };

            sendEvent({
              type: "stage",
              step: "task_response",
              message:
                "Reviewing task response, coherence, vocabulary, and grammar against the selected prompt",
            });
            const analysisResult = await generateJson<Record<string, unknown>>(
              model,
              replacePromptTokens(ANALYSIS_PROMPT, contextTokens)
            );
            const analysis = normalizeAnalysisResult(analysisResult.data);

            sendEvent({
              type: "stage",
              step: "score_synthesis",
              message: "Finalizing the band estimate across all IELTS criteria",
            });

            sendEvent({
              type: "stage",
              step: "rewrite_and_markup",
              message: "Preparing the corrected response and inline suggestions",
            });
            const rewritePrompt = replacePromptTokens(REWRITE_PROMPT, {
              ...contextTokens,
              taskResponse: JSON.stringify(analysis.feedback.taskResponse, null, 2),
              coherence: JSON.stringify(
                analysis.feedback.coherenceAndCohesion,
                null,
                2
              ),
              lexical: JSON.stringify(analysis.feedback.lexicalResource, null, 2),
              grammar: JSON.stringify(
                analysis.feedback.grammaticalRange,
                null,
                2
              ),
              overall: JSON.stringify(analysis.feedback.overall, null, 2),
            });
            const rewriteResult = await generateJson<Record<string, unknown>>(
              model,
              rewritePrompt
            );

            const finalResponse: ScoringResponse = {
              score: analysis.score,
              correctedText:
                typeof rewriteResult.data.correctedText === "string"
                  ? rewriteResult.data.correctedText
                  : fallbackHtmlEssay(essay),
              htmlCorrections:
                typeof rewriteResult.data.htmlCorrections === "string"
                  ? normalizeHtmlCorrections(rewriteResult.data.htmlCorrections)
                  : fallbackHtmlEssay(essay),
              feedback: {
                taskResponse: {
                  score: analysis.feedback.taskResponse.score,
                  comment: analysis.feedback.taskResponse.comment,
                },
                coherenceAndCohesion: {
                  score: analysis.feedback.coherenceAndCohesion.score,
                  comment: analysis.feedback.coherenceAndCohesion.comment,
                },
                lexicalResource: {
                  score: analysis.feedback.lexicalResource.score,
                  comment: analysis.feedback.lexicalResource.comment,
                },
                grammaticalRange: {
                  score: analysis.feedback.grammaticalRange.score,
                  comment: analysis.feedback.grammaticalRange.comment,
                },
                overall: analysis.feedback.overall,
                improvements: analysis.feedback.improvements,
              },
            };

            await saveAiResponse(session?.user?.id || "demo", {
              prompt,
              examType,
              taskType,
              stages: {
                analysis: {
                  raw: analysisResult.rawText,
                  parsed: analysis,
                },
                rewrite: {
                  raw: rewriteResult.rawText,
                  parsed: {
                    correctedText: finalResponse.correctedText,
                    htmlCorrections: finalResponse.htmlCorrections,
                  },
                },
              },
              final: finalResponse,
            });

            sendEvent({
              type: "result",
              data: finalResponse,
            });
          } catch (error) {
            console.error("Error processing streamed request:", error);
            sendEvent({
              type: "error",
              message: getUserFacingScoringErrorMessage(error),
            });
          } finally {
            controller.close();
          }
        })();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    console.error("Error processing request:", error);
    return NextResponse.json(
      { error: getUserFacingScoringErrorMessage(error) },
      { status: 500 }
    );
  }
}
