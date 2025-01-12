// app/api/writing/score/route.ts

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getServerSession } from "next-auth";
import { createWritingSubmission } from "@/lib/db/writing";
import { authOptions } from "@/lib/auth";
import { streamText } from "ai";
import type { ScoringResponse } from "@/types/writing";
import fs from "fs/promises"; // Import the fs/promises module
import path from "path"; // Import the path module for handling file paths
import { extractJsonFromResponse } from "./utils";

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
2) Give a score between 0-9 for the score and in each category. 
    - Do not be too strict in scoring, but spare no details in the feedback. 
    - Include examples where you think the student could improve.
    - Round up the overall score so that .75 is rounded to the nearest whole number.

3) Provide your standard JSON response with fields (score, feedback).
4) Also include a new field "correctedText" in the JSON.
    - This "correctedText" is the corrected essay text that would score a band 8+ in the {examType} {taskType} and must be of at least 250 words. Very important.
    - Make sure "correctedText" is rendered as HTML, broken into paragraphs (<p> ... </p>) wrapped in <p> tags.
    - Use 4 paragraphs (introduction, first body paragraph, second body paragraph, conclusion).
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
    ).getGenerativeModel({ model: "gemini-2.0-flash-exp" });
    //"gemini-pro"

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

    // Save the raw AI response to a file
    try {
      // Define the directory where you want to save the responses
      const responsesDir = path.join(process.cwd(), "ai-responses");

      // Ensure the directory exists; if not, create it
      await fs.mkdir(responsesDir, { recursive: true });

      // Generate a unique filename using user ID and timestamp
      const timestamp = Date.now(); // Current timestamp in milliseconds
      const filename = `response-${session.user.id}-${timestamp}.json`;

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
