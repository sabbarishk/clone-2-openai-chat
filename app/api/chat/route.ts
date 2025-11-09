import OpenAI from 'openai'
import { NextResponse } from 'next/server'

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
})

export async function POST(request: Request) {
  try {
    // Get message and history from request
    const { message, history } = await request.json()

    // Build conversation messages for OpenAI
    const messages = [
      // Add previous messages if they exist
      ...(history || []).map((msg: any) => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      })),
      // Add current user message
      {
        role: 'user' as const,
        content: message
      }
    ]

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages,
      max_tokens: 500,
      temperature: 0.7,
    })

    // Extract response text
    const responseText = response.choices[0]?.message?.content || 'No response generated'

    // Return response
    return NextResponse.json({ response: responseText })

  } catch (error: any) {
    console.error('OpenAI API Error:', error)
    
    // Better error messages
    let errorMessage = 'Failed to get response from OpenAI'
    
    if (error.status === 401) {
      errorMessage = 'Invalid API key. Please check your OPENAI_API_KEY in .env.local'
    } else if (error.status === 429) {
      errorMessage = 'Rate limit exceeded. Please wait a moment and try again.'
    } else if (error.code === 'insufficient_quota') {
      errorMessage = 'API quota exceeded. Your free credits may be used up.'
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}
