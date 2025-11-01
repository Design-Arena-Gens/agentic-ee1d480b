import { NextRequest, NextResponse } from 'next/server'
import { google } from 'googleapis'
import axios from 'axios'
import fs from 'fs'
import path from 'path'
import { promisify } from 'util'
import { pipeline } from 'stream'

const streamPipeline = promisify(pipeline)

export async function POST(request: NextRequest) {
  try {
    const { videoUrl, title, description } = await request.json()

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    )

    oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    })

    const youtube = google.youtube({ version: 'v3', auth: oauth2Client })

    // Download video to temp file
    const tempDir = '/tmp'
    const videoPath = path.join(tempDir, `video_${Date.now()}.mp4`)

    // Download the video
    const response = await axios({
      method: 'get',
      url: videoUrl,
      responseType: 'stream',
    })

    const writer = fs.createWriteStream(videoPath)
    await streamPipeline(response.data, writer)

    // Upload to YouTube
    const uploadResponse = await youtube.videos.insert({
      part: ['snippet', 'status'],
      requestBody: {
        snippet: {
          title: title || 'AI Generated Video',
          description:
            description ||
            'This video was automatically generated and uploaded by an AI automation system.',
          tags: ['AI', 'Generated', 'Automated', 'Trending'],
          categoryId: '22', // People & Blogs
        },
        status: {
          privacyStatus: 'public', // Can be 'private', 'unlisted', or 'public'
          selfDeclaredMadeForKids: false,
        },
      },
      media: {
        body: fs.createReadStream(videoPath),
      },
    })

    // Clean up temp file
    try {
      fs.unlinkSync(videoPath)
    } catch (e) {
      console.error('Failed to delete temp file:', e)
    }

    const videoId = uploadResponse.data.id
    const youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`

    return NextResponse.json({
      success: true,
      videoId,
      youtubeUrl,
      uploadedAt: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Error uploading to YouTube:', error)
    return NextResponse.json(
      {
        error: error.message || 'Failed to upload to YouTube',
        details: error.response?.data || 'Check your Google OAuth credentials',
      },
      { status: 500 }
    )
  }
}
