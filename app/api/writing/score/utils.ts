/**
 * Extracts JSON from a string that may contain code fences.
 * Supports code fences with language identifiers (e.g., ```json) and without.
 *
 * @param aiText - The AI response text.
 * @returns The parsed JSON object.
 * @throws Error if no valid JSON is found.
 */

export function extractJsonFromResponse(aiText: string): Record<string, unknown> {
  // Log the AI response for debugging purposes
  console.log("AI Response:", aiText);

  // 1) Direct parse if entire response is valid JSON
  try {
    return JSON.parse(aiText);
  } catch (err) {
    console.log("Direct JSON parse failed:", err);
  }
  // 2.a)  Attempt to parse from triple backtick code blocks
  try {
    const data = aiText.replace(/```json\n?|```/g, "");
    //.replace(/```json\n?|```/g, ''); try this method if bug continues
    const parsedData = JSON.parse(data);
    console.log("replace method worked");
    if (parsedData) {
      return parsedData;
    }
  } catch (err) {
    console.log("replace method did not work", err);
  }

  // 2.b) Attempt to parse from triple backtick code blocks with json
  try {
    const codeBlockRegex = /```json\s*([\s\S]*?)\s*```/i;
    const match = aiText.match(codeBlockRegex);
    if (match && match[1]) {
      const cleanedJson = match[1].trim();
      return JSON.parse(cleanedJson);
    }
  } catch (err) {
    console.log("Code block parse failed:", err);
  }

  // 3) Attempt to parse from any code fence regardless of language
  try {
    const genericCodeBlockRegex = /```[\w]*\s*([\s\S]*?)\s*```/i;
    const match = aiText.match(genericCodeBlockRegex);
    if (match && match[1]) {
      const cleanedJson = match[1].trim();
      return JSON.parse(cleanedJson);
    }
  } catch (err) {
    console.log("Generic code block parse failed:", err);
  }

  // 4) Attempt to parse from any curly-brace block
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

  // 5) Final fallback: strip out all triple backticks and attempt to parse
  try {
    const stripped = aiText.replace(/```+/g, "").trim();
    return JSON.parse(stripped);
  } catch (err) {
    console.log("Fallback strip-backticks parse failed:", err);
  }

  // If nothing worked, throw an error
  console.error("No valid JSON found in AI response:", aiText);
  throw new Error("Failed to parse AI response");
}
