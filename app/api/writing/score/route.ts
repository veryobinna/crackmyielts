import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getServerSession } from 'next-auth'
import { createWritingSubmission } from '@/lib/db/writing'
import { authOptions } from '@/lib/auth'

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

// Prompt template for IELTS scoring
const SCORING_PROMPT = `You are an expert IELTS examiner. Analyze the following IELTS writing task and provide detailed feedback. 

Task Type: {taskType}
Exam Type: {examType}

Essay:
{essay}

IMPORTANT: Return a JSON object with:
1. score: An IELTS band score (between 0-9)
2. correctedText: A high-scoring (Band 7.5+) version of the essay that:
   - Maintains the original ideas and arguments
   - Uses advanced vocabulary and complex structures
   - Follows proper IELTS format
   - Demonstrates academic writing style
3. highlights: An array of corrections for:
   - Grammar errors
   - Word choice improvements
   - Style suggestions
   - Repetitive words/phrases
   - Weak expressions
   - Missing transitions
   Each highlight should include:
   - index: Starting position in original text
   - length: Length of highlighted text
   - severity: "critical" (grammar/structure) | "major" (word choice/style) | "minor" (suggestions)
   - type: "grammar" | "vocabulary" | "style" | "coherence" | "repetition"
   - original: The original text
   - suggestion: Clear, specific improvement
4. feedback: Detailed feedback object with:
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

Format the response exactly as:
{
  "score": number,
  "correctedText": "string",
  "highlights": [
    {
      "index": number,
      "length": number,
      "severity": "critical" | "major" | "minor",
      "type": "grammar" | "vocabulary" | "style" | "coherence" | "repetition",
      "original": "string",
      "suggestion": "string"
    }
  ],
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
}`
// Helper function to extract JSON from potential markdown response
// Helper function to extract JSON from potential markdown response
function extractJsonFromResponse(text: string): any {
  try {
    // First, try parsing the text directly as JSON
    return JSON.parse(text);
  } catch (e) {
    console.log('Direct JSON parse failed:', e);
    // If that fails, try to extract JSON from markdown
    try {
      // Look for JSON between code blocks
      const jsonMatch = text.match(/```(?:json)?\s*({[\s\S]*})\s*```/);
      if (jsonMatch && jsonMatch[1]) {
        return JSON.parse(jsonMatch[1]);
      }

      // Look for just a JSON object
      const objectMatch = text.match(/({[\s\S]*})/);
      if (objectMatch && objectMatch[1]) {
        return JSON.parse(objectMatch[1]);
      }

      throw new Error('No valid JSON found in response');
    } catch (e2) {
      console.error('Failed to parse response:', e2, text);
      throw new Error('Failed to parse AI response');
    }
  }
}

export async function POST(req: Request) {
  try {
    // Get user session
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { essay, examType, taskType } = await req.json();

    // Input validation
    if (!essay || !examType || !taskType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Generate the prompt with the essay details
    const prompt = SCORING_PROMPT
      .replace('{taskType}', taskType)
      .replace('{examType}', examType)
      .replace('{essay}', essay);

    // Get response from Gemini
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = await response.text();

    console.log('Raw AI response:', text);

    // Parse the response
    const scoringResponse = extractJsonFromResponse(text);
    console.log('Parsed response:', scoringResponse);

    // Validate response structure
    if (!scoringResponse || !scoringResponse.score || !scoringResponse.correctedText || !Array.isArray(scoringResponse.highlights)) {
      console.error('Invalid response structure:', scoringResponse);
      throw new Error('Invalid response structure');
    }

    // Save submission to database
    await createWritingSubmission({
      userId: session.user.id,
      essay,
      examType,
      taskType,
      scoringResponse,
    });

    return NextResponse.json(scoringResponse);
  } catch (error) {
    console.error('Error scoring essay:', error);
    return NextResponse.json(
      { error: 'Failed to score essay' },
      { status: 500 }
    );
  }
}