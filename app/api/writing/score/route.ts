import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getServerSession } from 'next-auth'
import { createWritingSubmission } from '@/lib/db/writing'
import { authOptions } from '@/lib/auth'

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

// Prompt template for IELTS scoring
const SCORING_PROMPT = `You are an expert IELTS examiner. Analyze the following IELTS writing task and provide:
1. A score (0-9, can use .5 increments)
2. Detailed feedback with specific corrections
3. Identify grammar, vocabulary, and structural issues

Task Type: {taskType}
Exam Type: {examType}

Essay:
{essay}

IMPORTANT: Return ONLY a JSON object with no markdown formatting, code blocks, or additional text. The response should be a raw JSON object in this exact format:
{
  "score": number,
  "correctedText": "string with corrections",
  "highlights": [
    {
      "index": number,
      "length": number,
      "severity": "minor" or "major",
      "suggestion": "string"
    }
  ],
  "feedback": {
    "grammar": "string",
    "vocabulary": "string",
    "coherence": "string",
    "overall": "string"
  }
}`

// Helper function to extract JSON from potential markdown response
function extractJsonFromResponse(text: string): any {
  try {
    // First, try parsing the text directly as JSON
    return JSON.parse(text)
  } catch (e) {
    // If that fails, try to extract JSON from markdown
    try {
      // Look for JSON between code blocks
      const jsonMatch = text.match(/\`\`\`(?:json)?\s*(\{[\s\S]*\})\s*\`\`\`/)
      if (jsonMatch && jsonMatch[1]) {
        return JSON.parse(jsonMatch[1])
      }

      // Look for just a JSON object
      const objectMatch = text.match(/(\{[\s\S]*\})/)
      if (objectMatch && objectMatch[1]) {
        return JSON.parse(objectMatch[1])
      }

      throw new Error('No valid JSON found in response')
    } catch (e2) {
      console.error('Failed to parse response:', text)
      throw new Error('Failed to parse AI response')
    }
  }
}

export async function POST(req: Request) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { essay, examType, taskType } = await req.json()

    // Input validation
    if (!essay || !examType || !taskType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Generate prompt with actual values
    const prompt = SCORING_PROMPT
      .replace('{taskType}', taskType)
      .replace('{examType}', examType)
      .replace('{essay}', essay)

    // Get Gemini model
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' })

    // Generate response
    const result = await model.generateContent(prompt)
    const response = result.response
    const text = response.text()

    // Parse the JSON response
    const aiResponse = extractJsonFromResponse(text)

    // Validate the response structure
    if (!aiResponse.score || !aiResponse.correctedText || !Array.isArray(aiResponse.highlights) || !aiResponse.feedback) {
      console.error('Invalid AI response structure:', aiResponse)
      throw new Error('Invalid AI response structure')
    }

    // Store the submission in the database
    await createWritingSubmission({
      userId: session.user.id,
      examType,
      taskType,
      essay,
      scoringResponse: aiResponse,
    })

    // Return formatted response
    return NextResponse.json(aiResponse)
  } catch (error) {
    console.error('Error scoring essay:', error)
    return NextResponse.json(
      { error: 'Failed to score essay' },
      { status: 500 }
    )
  }
}
