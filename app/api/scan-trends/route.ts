import { NextResponse } from 'next/server'
import axios from 'axios'

export async function GET() {
  try {
    const youtubeApiKey = process.env.YOUTUBE_API_KEY

    if (!youtubeApiKey) {
      return NextResponse.json(
        { error: 'YouTube API key not configured' },
        { status: 500 }
      )
    }

    // Fetch trending videos from YouTube
    const response = await axios.get(
      'https://www.googleapis.com/youtube/v3/videos',
      {
        params: {
          part: 'snippet,statistics,contentDetails',
          chart: 'mostPopular',
          regionCode: 'US',
          maxResults: 10,
          key: youtubeApiKey,
        },
      }
    )

    const videos = response.data.items.map((item: any) => ({
      id: item.id,
      title: item.snippet.title,
      channelTitle: item.snippet.channelTitle,
      description: item.snippet.description,
      viewCount: parseInt(item.statistics.viewCount || '0'),
      likeCount: parseInt(item.statistics.likeCount || '0'),
      commentCount: parseInt(item.statistics.commentCount || '0'),
      publishedAt: item.snippet.publishedAt,
      duration: item.contentDetails.duration,
      thumbnails: item.snippet.thumbnails,
      tags: item.snippet.tags || [],
      categoryId: item.snippet.categoryId,
    }))

    // Sort by engagement (views + likes)
    videos.sort((a: any, b: any) => {
      const scoreA = a.viewCount + (a.likeCount * 10)
      const scoreB = b.viewCount + (b.likeCount * 10)
      return scoreB - scoreA
    })

    return NextResponse.json({
      success: true,
      videos: videos.slice(0, 5),
      scannedAt: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Error scanning trends:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to scan trends' },
      { status: 500 }
    )
  }
}
