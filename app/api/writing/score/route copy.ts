import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getServerSession } from "next-auth";
import { createWritingSubmission } from "@/lib/db/writing";
import { authOptions } from "@/lib/auth";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

/**
 * Updated prompt: We request an additional "htmlCorrections" field.
 * This field should contain the original text in HTML paragraphs.
 * For each corrected item, we want something like:
 * <span class="original-text">child</span>
 * <span class="corrected-text">children</span>
 *
 * We also instruct it to embed relevant classes so we can show tooltips easily.
 */
// Modified SCORING_PROMPT template
const SCORING_PROMPT = `You are an expert IELTS examiner. Analyze the following IELTS writing task and provide detailed feedback. 

Task Type: {taskType}
Exam Type: {examType}

Essay:
{essay}

IMPORTANT: Return a JSON object with:
1. score: An IELTS band score (between 0-9)
2. htmlCorrections: A string containing the HTML-formatted essay with inline corrections. Each correction should:
   - Wrap original text in <span class="original-text">[text]</span>
   - Wrap suggested text in <span class="suggested-text">[text]</span>
   - Include explanation in data-tooltip attribute
   - Follow this format for corrections:
     <span class="correction-wrapper" data-tooltip="[explanation]">
       <span class="original-text">[original]</span>
       <span class="suggested-text">[suggestion]</span>
     </span>
   - Mark different types of corrections with additional classes:
     - grammar-error
     - vocabulary-improvement
     - style-suggestion
     - coherence-issue
     - weak-expression
3. feedback: Detailed feedback object with:
   - grammar: Analysis of grammatical structures
   - vocabulary: Assessment of word choice and academic vocabulary
   - coherence: Evaluation of paragraph organization and transitions
   - taskResponse: How well the task requirements were met
   - overall: Overall evaluation
   - improvements: Key areas for improvement
   - bandScores: Object with individual scores for:
     - taskAchievement
     - coherenceAndCohesion
     - lexicalResource
     - grammaticalRange

Example htmlCorrections format:
"<p>
  <span class="correction-wrapper grammar-error" data-tooltip="'Child' is singular but should be plural as it refers to multiple children">
    Many <span class="original-text">child</span>
    <span class="suggested-text">children</span>
  </span> are crossing the roads.
</p>"

Format the response exactly as:
{
  "score": number,
  "htmlCorrections": "string with HTML corrections",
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
  }
}`;

/**
 * Attempts to parse a given string as JSON.
 * We try multiple strategies to handle code fences & weird hidden chars.
 */
function extractJsonFromResponse(aiText: string): any {
  // 1) Direct parse if entire response is valid JSON
  try {
    return JSON.parse(aiText);
  } catch (err) {
    console.log("Direct JSON parse failed:", err);
  }

  // 2) Attempt to parse from triple backtick code blocks
  try {
    const codeBlockRegex = /```(?:json)?\s*({[\s\S]*?})\s*```/m;
    const match = aiText.match(codeBlockRegex);
    if (match && match[1]) {
      return JSON.parse(match[1]);
    }
  } catch (err) {
    console.log("Code block parse failed:", err);
  }

  // 3) Attempt to parse from any curly-brace block
  try {
    const curlyRegex = /({[\s\S]*})/m;
    const match = aiText.match(curlyRegex);
    if (match && match[1]) {
      return JSON.parse(match[1]);
    }
  } catch (err) {
    console.log("Curly brace parse failed:", err);
  }

  // 4) Final fallback: strip out all triple backticks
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

    const { essay, examType, taskType } = await req.json();
    if (!essay || !examType || !taskType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Construct prompt
    const prompt = SCORING_PROMPT.replace("{taskType}", taskType)
      .replace("{examType}", examType)
      .replace("{essay}", essay);

    // Call Gemini
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = await response.text();

    console.log("Raw AI response:", text);

    // Parse
    const scoringResponse = extractJsonFromResponse(text);
    console.log("Parsed AI response:", scoringResponse);

    // Validate core fields
    // We also check for "htmlCorrections" existence
    if (
      !scoringResponse ||
      typeof scoringResponse.score !== "number" ||
      typeof scoringResponse.correctedText !== "string" ||
      !Array.isArray(scoringResponse.highlights)
    ) {
      console.error("Invalid response structure:", scoringResponse);
      throw new Error("Invalid response structure");
    }

    // "htmlCorrections" is optional but desired
    // if it's missing or empty, you might want to log a warning or handle accordingly.
    if (!scoringResponse.htmlCorrections) {
      console.warn("Warning: AI did not return htmlCorrections.");
      scoringResponse.htmlCorrections = ""; // fallback
    }

    // Save
    await createWritingSubmission({
      userId: session.user.id,
      essay,
      examType,
      taskType,
      scoringResponse,
    });

    // Return everything, including the new "htmlCorrections" field
    return NextResponse.json(scoringResponse);
  } catch (error) {
    console.error("Error scoring essay:", error);
    return NextResponse.json(
      { error: "Failed to score essay" },
      { status: 500 }
    );
  }
}
