# AI Video Automation Agent

An intelligent automation system that scans trending videos, generates AI video prompts, creates videos, and uploads them to YouTube automatically.

## Features

- **Trend Scanning**: Automatically scans YouTube for trending videos
- **Google Docs Integration**: Logs trending video data to Google Docs
- **AI Prompt Generation**: Uses GPT-4 to create creative video prompts based on trends
- **Video Generation**: Integrates with Veo3 or Sora AI video generation APIs
- **YouTube Upload**: Automatically uploads generated videos to YouTube
- **Activity Logging**: Real-time logs and status updates
- **Auto-run Scheduler**: Configure automatic pipeline execution

## Setup Instructions

### 1. Google Cloud Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the following APIs:
   - YouTube Data API v3
   - Google Docs API
4. Create OAuth 2.0 credentials
5. Download the credentials JSON file

### 2. Environment Variables

Configure these in Vercel dashboard:

- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET
- GOOGLE_REDIRECT_URI
- GOOGLE_REFRESH_TOKEN
- GOOGLE_DOC_ID
- OPENAI_API_KEY
- YOUTUBE_API_KEY
- VEO3_API_KEY or SORA_API_KEY

## Development

```bash
npm install
npm run dev
```

## Deployment

```bash
vercel deploy --prod
```

## License

MIT
