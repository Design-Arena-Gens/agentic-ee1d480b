import { NextRequest, NextResponse } from 'next/server'
import { google } from 'googleapis'

export async function POST(request: NextRequest) {
  try {
    const { videos } = await request.json()

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    )

    oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    })

    const docs = google.docs({ version: 'v1', auth: oauth2Client })
    const docId = process.env.GOOGLE_DOC_ID

    if (!docId) {
      return NextResponse.json(
        { error: 'Google Doc ID not configured' },
        { status: 500 }
      )
    }

    // Create content for the document
    const timestamp = new Date().toLocaleString()
    let content = `\n\n=== TRENDING VIDEO ANALYSIS ===\n`
    content += `Scanned at: ${timestamp}\n\n`

    videos.forEach((video: any, index: number) => {
      content += `${index + 1}. ${video.title}\n`
      content += `   Channel: ${video.channelTitle}\n`
      content += `   Views: ${video.viewCount.toLocaleString()}\n`
      content += `   Likes: ${video.likeCount.toLocaleString()}\n`
      content += `   Published: ${new Date(video.publishedAt).toLocaleDateString()}\n`
      content += `   Description: ${video.description.substring(0, 200)}...\n`
      content += `   Tags: ${video.tags.slice(0, 5).join(', ')}\n\n`
    })

    // Append to the document
    await docs.documents.batchUpdate({
      documentId: docId,
      requestBody: {
        requests: [
          {
            insertText: {
              location: {
                index: 1,
              },
              text: content,
            },
          },
        ],
      },
    })

    const docUrl = `https://docs.google.com/document/d/${docId}/edit`

    return NextResponse.json({
      success: true,
      docUrl,
      videosWritten: videos.length,
    })
  } catch (error: any) {
    console.error('Error writing to doc:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to write to Google Doc' },
      { status: 500 }
    )
  }
}
