import { NextRequest, NextResponse } from 'next/server'
import { google } from 'googleapis'

export async function POST(request: NextRequest) {
  try {
    const { youtubeUrl, videoId, prompt } = await request.json()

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

    const timestamp = new Date().toLocaleString()
    let content = `\n\n=== VIDEO GENERATION RESULT ===\n`
    content += `Generated at: ${timestamp}\n`
    content += `YouTube URL: ${youtubeUrl}\n`
    content += `Video ID: ${videoId}\n`
    content += `Prompt Used: ${prompt}\n`
    content += `Status: Successfully uploaded\n`
    content += `═══════════════════════════════\n`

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

    return NextResponse.json({
      success: true,
      docUrl: `https://docs.google.com/document/d/${docId}/edit`,
    })
  } catch (error: any) {
    console.error('Error updating doc results:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update doc' },
      { status: 500 }
    )
  }
}
