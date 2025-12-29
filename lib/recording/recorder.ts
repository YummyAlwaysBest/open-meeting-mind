import { recordingDB } from './db'

export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null
  private recordingId: string | null = null
  private stream: MediaStream | null = null

  async start(recordingId: string): Promise<void> {
    this.recordingId = recordingId

    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    this.mediaRecorder = new MediaRecorder(this.stream, {
      mimeType: 'audio/webm',
    })

    this.mediaRecorder.ondataavailable = async (event) => {
      if (event.data.size > 0 && this.recordingId) {
        await recordingDB.saveChunk(this.recordingId, event.data)
      }
    }

    this.mediaRecorder.start(5000)
  }

  pause(): void {
    if (this.mediaRecorder?.state === 'recording') {
      this.mediaRecorder.pause()
    }
  }

  resume(): void {
    if (this.mediaRecorder?.state === 'paused') {
      this.mediaRecorder.resume()
    }
  }

  async stop(): Promise<Blob | null> {
    if (!this.mediaRecorder || !this.recordingId) return null

    return new Promise((resolve) => {
      this.mediaRecorder!.onstop = async () => {
        const recording = await recordingDB.getRecording(this.recordingId!)
        if (recording) {
          const blob = new Blob(recording.chunks, { type: 'audio/webm' })
          await recordingDB.deleteRecording(this.recordingId!)
          resolve(blob)
        } else {
          resolve(null)
        }

        this.stream?.getTracks().forEach(track => track.stop())
        this.stream = null
        this.mediaRecorder = null
        this.recordingId = null
      }

      this.mediaRecorder!.stop()
    })
  }

  getState(): RecordingState {
    return this.mediaRecorder?.state || 'inactive'
  }
}

export const audioRecorder = new AudioRecorder()
