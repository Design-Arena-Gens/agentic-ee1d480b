'use client'

import { useState } from 'react'
import styles from './page.module.css'

export default function Home() {
  const [status, setStatus] = useState<string>('')
  const [isRunning, setIsRunning] = useState(false)
  const [logs, setLogs] = useState<string[]>([])
  const [config, setConfig] = useState({
    autoRun: false,
    interval: '24'
  })

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString()
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev].slice(0, 50))
  }

  const runPipeline = async () => {
    setIsRunning(true)
    setStatus('Starting pipeline...')
    addLog('Pipeline started')

    try {
      // Step 1: Scan trending videos
      setStatus('Scanning trending videos...')
      addLog('Fetching trending video data from YouTube')
      const trendsResponse = await fetch('/api/scan-trends')
      const trendsData = await trendsResponse.json()

      if (!trendsResponse.ok) {
        throw new Error(trendsData.error || 'Failed to scan trends')
      }

      addLog(`Found ${trendsData.videos?.length || 0} trending videos`)

      // Step 2: Write to Google Doc
      setStatus('Writing to Google Doc...')
      addLog('Saving trending video data to Google Doc')
      const docResponse = await fetch('/api/write-to-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videos: trendsData.videos })
      })
      const docData = await docResponse.json()

      if (!docResponse.ok) {
        throw new Error(docData.error || 'Failed to write to doc')
      }

      addLog(`Google Doc updated: ${docData.docUrl}`)

      // Step 3: Generate prompt
      setStatus('Generating AI prompt...')
      addLog('Creating video generation prompt based on trends')
      const promptResponse = await fetch('/api/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videos: trendsData.videos })
      })
      const promptData = await promptResponse.json()

      if (!promptResponse.ok) {
        throw new Error(promptData.error || 'Failed to generate prompt')
      }

      addLog(`Prompt generated: "${promptData.prompt.substring(0, 100)}..."`)

      // Step 4: Generate video
      setStatus('Generating video with AI...')
      addLog('Sending prompt to video generation API')
      const videoResponse = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptData.prompt, title: promptData.title })
      })
      const videoData = await videoResponse.json()

      if (!videoResponse.ok) {
        throw new Error(videoData.error || 'Failed to generate video')
      }

      addLog(`Video generated: ${videoData.videoUrl}`)

      // Step 5: Upload to YouTube
      setStatus('Uploading to YouTube...')
      addLog('Uploading video to YouTube channel')
      const uploadResponse = await fetch('/api/upload-youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoUrl: videoData.videoUrl,
          title: promptData.title,
          description: promptData.description
        })
      })
      const uploadData = await uploadResponse.json()

      if (!uploadResponse.ok) {
        throw new Error(uploadData.error || 'Failed to upload to YouTube')
      }

      addLog(`Video uploaded to YouTube: ${uploadData.youtubeUrl}`)

      // Step 6: Update doc with results
      setStatus('Updating Google Doc with results...')
      addLog('Recording upload results in Google Doc')
      await fetch('/api/update-doc-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          youtubeUrl: uploadData.youtubeUrl,
          videoId: uploadData.videoId,
          prompt: promptData.prompt
        })
      })

      addLog('Pipeline completed successfully!')
      setStatus('Pipeline completed successfully!')
    } catch (error: any) {
      const errorMessage = error.message || 'Unknown error occurred'
      setStatus(`Error: ${errorMessage}`)
      addLog(`ERROR: ${errorMessage}`)
    } finally {
      setIsRunning(false)
    }
  }

  const toggleAutoRun = async () => {
    const newAutoRun = !config.autoRun
    setConfig(prev => ({ ...prev, autoRun: newAutoRun }))

    try {
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoRun: newAutoRun, interval: config.interval })
      })
      addLog(`Auto-run ${newAutoRun ? 'enabled' : 'disabled'}`)
    } catch (error) {
      addLog('Failed to update configuration')
    }
  }

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <h1 className={styles.title}>AI Video Automation Agent</h1>
        <p className={styles.description}>
          Automated pipeline: Scan trends → Write to Google Doc → Generate AI prompt →
          Create video → Upload to YouTube
        </p>

        <div className={styles.controlPanel}>
          <button
            className={styles.runButton}
            onClick={runPipeline}
            disabled={isRunning}
          >
            {isRunning ? 'Running...' : 'Run Pipeline'}
          </button>

          <div className={styles.autoRunControl}>
            <label>
              <input
                type="checkbox"
                checked={config.autoRun}
                onChange={toggleAutoRun}
                disabled={isRunning}
              />
              <span>Auto-run every</span>
            </label>
            <select
              value={config.interval}
              onChange={(e) => setConfig(prev => ({ ...prev, interval: e.target.value }))}
              disabled={isRunning}
            >
              <option value="1">1 hour</option>
              <option value="6">6 hours</option>
              <option value="12">12 hours</option>
              <option value="24">24 hours</option>
            </select>
          </div>
        </div>

        {status && (
          <div className={styles.statusBox}>
            <h3>Status:</h3>
            <p>{status}</p>
          </div>
        )}

        <div className={styles.logsContainer}>
          <h3>Activity Logs</h3>
          <div className={styles.logs}>
            {logs.length === 0 ? (
              <p className={styles.emptyLogs}>No logs yet. Click "Run Pipeline" to start.</p>
            ) : (
              logs.map((log, idx) => (
                <div key={idx} className={styles.logEntry}>
                  {log}
                </div>
              ))
            )}
          </div>
        </div>

        <div className={styles.setupInstructions}>
          <h3>Setup Instructions</h3>
          <ol>
            <li>Create a Google Cloud Project and enable YouTube Data API v3 and Google Docs API</li>
            <li>Set up OAuth 2.0 credentials and get refresh token</li>
            <li>Create a Google Doc and note its ID</li>
            <li>Get API keys for OpenAI and video generation service (Veo3/Sora)</li>
            <li>Configure environment variables in Vercel dashboard</li>
          </ol>
        </div>
      </main>
    </div>
  )
}
