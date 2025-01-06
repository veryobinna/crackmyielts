import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getServerSession } from 'next-auth'
import { createWritingSubmission } from '@/lib/db/writing'
import { authOptions } from '@/lib/auth'

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

// Prompt template for IELTS scoring
const SCORING_PROMPT = `You are an expert IELTS examiner. Analyze the following IELTS writing task and provide detailed feedback. Focus on specific words, phrases, and sentences that need improvement.

Task Type: {taskType}
Exam Type: {examType}

Essay:
{essay}

IMPORTANT: Return ONLY a JSON object with no markdown formatting, code blocks, or additional text. Follow these rules strictly:

1. In the correctedText field:
   - Maintain the exact same paragraph structure as the original essay
   - Make all necessary corrections to improve the writing
   - Separate paragraphs with double newlines (\n\n)

2. In the highlights array:
   - Only highlight specific words, phrases, or sentences that need improvement
   - Provide clear, actionable suggestions for each highlight
   - Use precise index and length values to target exact portions of text
   - Mark major grammar/structure issues as "major" severity
   - Mark minor improvements (style, word choice) as "minor" severity

Return the response in this exact format:
{
  "score": number,
  "correctedText": "string with corrections and preserved paragraph structure",
  "highlights": [
    {
      "index": number,
      "length": number,
      "severity": "minor" or "major",
      "suggestion": "Specific suggestion for improvement"
    }
  ],
  "feedback": {
    "grammar": "Detailed grammar feedback",
    "vocabulary": "Vocabulary usage feedback",
    "coherence": "Structure and coherence feedback",
    "overall": "Overall assessment"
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