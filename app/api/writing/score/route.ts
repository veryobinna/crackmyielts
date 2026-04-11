// app/api/writing/score/route.ts

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import fs from "fs/promises"; // Import the fs/promises module
import path from "path"; // Import the path module for handling file paths
import { extractJsonFromResponse } from "./utils";

/**
 * Updated SCORING_PROMPT with clearer instructions to prevent code fences.
 */
const SCORING_PROMPT = `You are an expert IELTS examiner. Analyze the following IELTS writing task and provide detailed feedback.

Task Type: {taskType}
Exam Type: {examType}
Minimum word target: {minimumWords}

Essay:
{essay}

INSTRUCTIONS:

1) Identify ALL mistakes and improvements: grammar, vocabulary, transitions, spelling, repetition, etc.
2) Give a score between 0-9 for the score and in each category. 
    - Do not be too strict in scoring, but spare no details in the feedback. 
    - Include examples where you think the student could improve.
    - Round up the overall score so that .75 is rounded to the nearest whole number.

3) Provide your standard JSON response with fields (score, feedback).
4) Also include a new field "correctedText" in the JSON.
    - This "correctedText" is the corrected essay text that would score a band 8+ in the {examType} {taskType} and must be at least {minimumWords} words.
    - Make sure "correctedText" is rendered as HTML, broken into paragraphs (<p> ... </p>) wrapped in <p> tags.
    - Use an appropriate structure for the task type. For Task 2, use 4 paragraphs (introduction, first body paragraph, second body paragraph, conclusion).
    - Ensure you paraphrase the question and use appropriate topic sentences for other paragraphs.
    - Do not apply any formatting to the text (bold, italics, etc.).
5) Additionally, include a new field "htmlCorrections" in the JSON.
    - This "htmlCorrections" is the original essay rendered as HTML, broken into paragraphs (<p> ... </p>).
    - Every portion that needs correction should be marked with special spans using these classes:

        For critical errors (grammar, major mistakes):
        <span class="error-text error-critical correction-group" data-tooltip="explanation of the error">original text</span>
        <span class="correction-text correction-group" data-tooltip="explanation of the correction">suggested correction</span>

        For major issues (vocabulary, style):
        <span class="error-text error-major correction-group" data-tooltip="explanation of the error">original text</span>
        <span class="correction-text correction-group" data-tooltip="explanation of the correction">suggested correction</span>

        For minor improvements (style, suggestions):
        <span class="error-text error-minor correction-group" data-tooltip="explanation of the error">original text</span>
        <span class="correction-text correction-group" data-tooltip="explanation of the correction">suggested correction</span>



    - Make sure each paragraph is properly wrapped in <p> tags
    - Add appropriate spacing between paragraphs
    - Include data-tooltip attributes with clear explanations
    - Do not use markdown or code fences
    - Do not apply any formatting to the text (bold, italics, etc.)

Ensure you return a valid JSON object with these properties:

{
  "score": number,
  "correctedText": "string",
  "feedback": {
    "grammaticalRange": { "score": number, "comment": "string" },
    "lexicalResource": { "score": number, "comment": "string" },
    "coherenceAndCohesion": { "score": number, "comment": "string" },
    "taskResponse": { "score": number, "comment": "string" },
    "overall": { "score": number, "comment": "string" },
    "improvements": ["string"]
  },
  "htmlCorrections": "string (HTML with spans)"
}

Remember:
- Do NOT wrap JSON output in triple backticks or code fences.
- Escape any invalid JSON characters in "correctedText" and "htmlCorrections".
- Let new lines in "correctedText" and "htmlCorrections" be escape characters.
`;

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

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

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const { essay, examType, taskType, demoMode = false } = await req.json();

    if (!essay || !examType || !taskType) {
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

    const minimumWords = taskType === "task1" ? 150 : 250;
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

    const prompt = SCORING_PROMPT.replace("{taskType}", taskType)
      .replace("{examType}", examType)
      .replaceAll("{minimumWords}", String(minimumWords))
      .replace("{essay}", essay);

    const result = await model.generateContent(prompt);
    const text = await result.response.text();

    // Save the raw AI response to a file
    try {
      // Define the directory where you want to save the responses
      const responsesDir = path.join(process.cwd(), "ai-responses");

      // Ensure the directory exists; if not, create it
      await fs.mkdir(responsesDir, { recursive: true });

      // Generate a unique filename using user ID and timestamp
      const timestamp = Date.now(); // Current timestamp in milliseconds
      const filename = `response-${session?.user?.id || "demo"}-${timestamp}.json`;

      // Define the full file path
      const filePath = path.join(responsesDir, filename);

      // Write the AI response text to the file
      await fs.writeFile(filePath, text, "utf8");

      console.log(`AI response saved to ${filePath}`);
    } catch (fileError) {
      console.error("Error saving AI response to file:", fileError);
      // Optionally, you can choose to return an error or continue
      // For now, we'll continue processing
    }

    try {
      const data = extractJsonFromResponse(text);

      if (
        !data ||
        typeof data.score !== "number" ||
        typeof data.correctedText !== "string" ||
        typeof data.feedback !== "object"
      ) {
        console.error("Invalid response structure:", data);
        throw new Error("Invalid response structure");
      }

      if (!data.htmlCorrections || typeof data.htmlCorrections !== "string") {
        data.htmlCorrections = fallbackHtmlEssay(essay);
      }

      console.log("Response sent:", data);

      return NextResponse.json(data);
    } catch (error) {
      console.error("Failed to parse AI response:", error);
      return NextResponse.json(
        { error: "Invalid AI response format" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error processing request:", error);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}
