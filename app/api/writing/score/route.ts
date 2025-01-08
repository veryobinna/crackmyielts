// app/api/writing/score/route.ts

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getServerSession } from "next-auth";
import { createWritingSubmission } from "@/lib/db/writing";
import { authOptions } from "@/lib/auth";
import { streamText } from "ai";
import type { ScoringResponse } from "@/types/writing";

/**
 * Updated SCORING_PROMPT with clearer instructions to prevent code fences.
 */
const SCORING_PROMPT = `You are an expert IELTS examiner. Analyze the following IELTS writing task and provide detailed feedback.

Task Type: {taskType}
Exam Type: {examType}

Essay:
{essay}

INSTRUCTIONS:

1) Identify ALL mistakes and improvements: grammar, vocabulary, transitions, spelling, repetition, etc.
2) Provide your standard JSON response with fields (score, correctedText, feedback) just as before.
3) Additionally, include a new field "htmlCorrections" in the JSON.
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

Ensure you return a valid JSON object with these properties:

{
  "score": number,
  "correctedText": "string",
  "feedback": {
    "grammar": "string",
    "vocabulary": "string",
    "coherence": "string",
    "taskResponse": "string",
    "overall": "string",
    "improvements": ["string"],
    "bandScores": {
      "taskAchievement": number,
      "coherenceAndCohesion": number,
      "lexicalResource": number,
      "grammaticalRange": number
    }
  },
  "htmlCorrections": "string (HTML with spans)"
}

Remember:
- The "correctedText" must still be at least 250 words, have exactly 4 paragraphs, and represent a Band 7+ version.
- The "htmlCorrections" must show all errors and corrections marked with spans. The spans must be wrapped in appropriate containers.
- The "htmlCorrections" must be valid HTML.
- Do not add to the "htmlCorrections" anything other than the corrections. And it must be marked with spans.
- Do not remove any part of the original text from the "htmlCorrections".
- The aim of the "htmlCorrections" is to provide a clear and easy-to-read version of the essay with corrections marked.
- Do NOT wrap JSON output in triple backticks or code fences.

CRITICAL:
- - Do NOT wrap JSON output in triple backticks or code fences.

`;

const SUGGESTION_PROMPT = `You are an expert IELTS writing tutor. Help the student improve their writing in real-time.
Current task: {taskType}
Current text: {text}

Provide brief, immediate suggestions for:
1. Word choice improvements
2. Grammar corrections
3. Linking devices that could be used
4. Ideas to develop
5. Structure improvements

Keep suggestions concise and actionable. Focus on what would help right now.`;

/**
 * Enhanced JSON extraction function with improved regex patterns.
 */
function extractJsonFromResponse(aiText: string): any {
  // Log the AI response for debugging purposes
  console.log("AI Response:", aiText);

  // 1) Direct parse if entire response is valid JSON
  try {
    return JSON.parse(aiText);
  } catch (err) {
    console.log("Direct JSON parse failed:", err);
  }

  // 2) Attempt to parse from triple backtick code blocks with json
  try {
    const codeBlockRegex = /```json\s*([\s\S]*?)\s*```/m;
    const match = aiText.match(codeBlockRegex);
    if (match && match[1]) {
      const cleanedJson = match[1].trim();
      return JSON.parse(cleanedJson);
    }
  } catch (err) {
    console.log("Code block parse failed:", err);
  }

  // 3) Attempt to parse from any curly-brace block
  try {
    const curlyRegex = /({[\s\S]*})/m;
    const match = aiText.match(curlyRegex);
    if (match && match[1]) {
      const cleanedJson = match[1].trim();
      return JSON.parse(cleanedJson);
    }
  } catch (err) {
    console.log("Curly brace parse failed:", err);
  }

  // 4) Final fallback: strip out all triple backticks and attempt to parse
  try {
    const stripped = aiText.replace(/```+/g, "").trim();
    return JSON.parse(stripped);
  } catch (err) {
    console.log("Fallback strip-backticks parse failed:", err);
  }

  // If nothing worked, throw
  console.error("No valid JSON found in AI response:", aiText);
  throw new Error("Failed to parse AI response");
}

export async function POST(req: Request) {
  try {
    // NextAuth session
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { essay, examType, taskType, mode = "score" } = await req.json();

    // Input validation
    if (!essay || !examType || !taskType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const model = new GoogleGenerativeAI(
      process.env.GEMINI_API_KEY!
    ).getGenerativeModel({ model: "gemini-pro" });

    // For live suggestions, use streaming response
    if (mode === "suggest") {
      const prompt = SUGGESTION_PROMPT.replace("{taskType}", taskType).replace(
        "{text}",
        essay
      );

      const response = await model.generateContent(prompt);
      const stream = response.stream();
      return streamText(stream);
    }

    // For final scoring, use regular response
    const prompt = SCORING_PROMPT.replace("{taskType}", taskType)
      .replace("{examType}", examType)
      .replace("{essay}", essay);

    const result = await model.generateContent(prompt);
    const text = await result.response.text();

    try {
      const data = extractJsonFromResponse(text);

      // Validate core fields
      if (
        !data ||
        typeof data.score !== "number" ||
        typeof data.correctedText !== "string" ||
        typeof data.feedback !== "object"
      ) {
        console.error("Invalid response structure:", data);
        throw new Error("Invalid response structure");
      }

      // "htmlCorrections" is optional but desired
      if (!data.htmlCorrections) {
        console.warn("Warning: AI did not return htmlCorrections.");
        data.htmlCorrections = ""; // fallback
      }

      // Save submission
      // await createWritingSubmission({
      //   userId: session.user.id,
      //   essay,
      //   examType,
      //   taskType,
      //   scoringResponse: data,
      // });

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
