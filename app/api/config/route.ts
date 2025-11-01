import { NextRequest, NextResponse } from 'next/server'

// In-memory config storage (in production, use a database)
let config = {
  autoRun: false,
  interval: '24',
  lastRun: null as string | null,
}

export async function GET() {
  return NextResponse.json(config)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    config = {
      ...config,
      ...body,
    }

    return NextResponse.json({
      success: true,
      config,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update config' },
      { status: 500 }
    )
  }
}
