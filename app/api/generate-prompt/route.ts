import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

export async function POST(request: NextRequest) {
  try {
    const { videos } = await request.json()

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })

    // Analyze trending videos and generate a creative prompt
    const trendAnalysis = videos.map((v: any) => ({
      title: v.title,
      views: v.viewCount,
      tags: v.tags.slice(0, 5),
      description: v.description.substring(0, 150),
    }))

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a creative video content strategist. Based on trending YouTube videos,
          generate an engaging video concept and a detailed video generation prompt.
          The prompt should be optimized for AI video generation tools like Veo3 or Sora.
          Focus on visual descriptions, cinematography, mood, and style.`,
        },
        {
          role: 'user',
          content: `Analyze these trending videos and create a unique video concept:

${JSON.stringify(trendAnalysis, null, 2)}

Generate:
1. A catchy video title (max 100 chars)
2. A compelling description (max 500 chars)
3. A detailed video generation prompt (200-500 words) that includes:
   - Visual style and cinematography
   - Scene descriptions
   - Mood and atmosphere
   - Camera movements
   - Color palette
   - Duration suggestion (30-60 seconds)

Format as JSON with keys: title, description, prompt`,
        },
      ],
      temperature: 0.8,
      max_tokens: 1000,
    })

    const responseText = completion.choices[0].message.content || '{}'

    // Extract JSON from the response
    let parsedResponse
    try {
      // Try to find JSON in the response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        parsedResponse = JSON.parse(jsonMatch[0])
      } else {
        parsedResponse = JSON.parse(responseText)
      }
    } catch (e) {
      // Fallback parsing
      parsedResponse = {
        title: 'AI Generated Video',
        description: 'A creative video based on trending content',
        prompt: responseText,
      }
    }

    return NextResponse.json({
      success: true,
      title: parsedResponse.title,
      description: parsedResponse.description,
      prompt: parsedResponse.prompt,
      basedOnVideos: videos.length,
    })
  } catch (error: any) {
    console.error('Error generating prompt:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate prompt' },
      { status: 500 }
    )
  }
}
