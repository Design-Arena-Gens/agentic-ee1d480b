import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

export async function POST(request: NextRequest) {
  try {
    const { prompt, title } = await request.json()

    // Try Veo3 API first, fallback to Sora, or use mock
    const veo3ApiKey = process.env.VEO3_API_KEY
    const soraApiKey = process.env.SORA_API_KEY

    let videoUrl: string
    let provider: string

    if (veo3ApiKey) {
      // Veo3 API integration (hypothetical endpoint)
      try {
        const response = await axios.post(
          'https://api.veo3.com/v1/generate',
          {
            prompt,
            duration: 30,
            resolution: '1920x1080',
            fps: 30,
          },
          {
            headers: {
              'Authorization': `Bearer ${veo3ApiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 300000, // 5 minutes
          }
        )

        videoUrl = response.data.video_url
        provider = 'Veo3'
      } catch (error) {
        console.error('Veo3 API error:', error)
        throw error
      }
    } else if (soraApiKey) {
      // Sora API integration (hypothetical endpoint)
      try {
        const response = await axios.post(
          'https://api.openai.com/v1/video/generations',
          {
            prompt,
            model: 'sora-1.0',
            duration: 30,
          },
          {
            headers: {
              'Authorization': `Bearer ${soraApiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 300000,
          }
        )

        videoUrl = response.data.url
        provider = 'Sora'
      } catch (error) {
        console.error('Sora API error:', error)
        throw error
      }
    } else {
      // Mock mode - return a placeholder
      console.warn('No video generation API configured. Using mock mode.')

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 3000))

      // Return a sample video URL (you can replace this with a real stock video)
      videoUrl = 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4'
      provider = 'Mock'
    }

    return NextResponse.json({
      success: true,
      videoUrl,
      provider,
      prompt: prompt.substring(0, 100) + '...',
      generatedAt: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Error generating video:', error)
    return NextResponse.json(
      {
        error: error.message || 'Failed to generate video',
        details: 'Make sure VEO3_API_KEY or SORA_API_KEY is configured',
      },
      { status: 500 }
    )
  }
}
