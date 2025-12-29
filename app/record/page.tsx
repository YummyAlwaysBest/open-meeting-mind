'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { audioRecorder } from '@/lib/recording/recorder'
import { createMeeting, saveMeetingAudio, transcribeMeeting, summarizeMeeting, updateMeetingStatus } from '../actions/meeting'

export default function RecordPage() {
  const router = useRouter()
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused' | 'processing'>('idle')
  const [duration, setDuration] = useState(0)
  const [meetingId, setMeetingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const intervalRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const startRecording = async () => {
    if (!title.trim()) {
      alert('请输入会议标题')
      return
    }

    const meeting = await createMeeting(title)
    setMeetingId(meeting.id)

    await audioRecorder.start(meeting.id)
    setStatus('recording')
    setDuration(0)

    intervalRef.current = setInterval(() => {
      setDuration(d => d + 1)
    }, 1000)
  }

  const pauseRecording = () => {
    audioRecorder.pause()
    setStatus('paused')
    if (intervalRef.current) clearInterval(intervalRef.current)
  }

  const resumeRecording = () => {
    audioRecorder.resume()
    setStatus('recording')
    intervalRef.current = setInterval(() => {
      setDuration(d => d + 1)
    }, 1000)
  }

  const stopRecording = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setStatus('processing')

    const audioBlob = await audioRecorder.stop()
    if (!audioBlob || !meetingId) return

    try {
      const reader = new FileReader()
      reader.readAsDataURL(audioBlob)
      reader.onloadend = async () => {
        const base64Audio = reader.result as string

        await saveMeetingAudio(meetingId, base64Audio)
        await updateMeetingStatus(meetingId, 'recorded')

        router.push(`/meeting/${meetingId}`)
      }
    } catch (error) {
      console.error('处理录音失败:', error)
      alert('处理录音失败，请重试')
      setStatus('idle')
    }
  }

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">录制会议</h1>

      {status === 'idle' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">会议标题</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-3 border rounded"
              placeholder="输入会议标题"
            />
          </div>
          <button
            onClick={startRecording}
            className="w-full bg-red-600 text-white py-3 px-4 rounded hover:bg-red-700 text-lg font-medium"
          >
            开始录音
          </button>
        </div>
      )}

      {(status === 'recording' || status === 'paused') && (
        <div className="space-y-6">
          <div className="text-center">
            <div className="text-6xl font-mono mb-4">{formatTime(duration)}</div>
            <div className="flex items-center justify-center gap-2">
              {status === 'recording' && (
                <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse" />
              )}
              <span className="text-lg text-gray-600">
                {status === 'recording' ? '录音中...' : '已暂停'}
              </span>
            </div>
          </div>

          <div className="flex gap-4">
            {status === 'recording' ? (
              <button
                onClick={pauseRecording}
                className="flex-1 bg-yellow-600 text-white py-3 px-4 rounded hover:bg-yellow-700"
              >
                暂停
              </button>
            ) : (
              <button
                onClick={resumeRecording}
                className="flex-1 bg-green-600 text-white py-3 px-4 rounded hover:bg-green-700"
              >
                继续
              </button>
            )}
            <button
              onClick={stopRecording}
              className="flex-1 bg-gray-800 text-white py-3 px-4 rounded hover:bg-gray-900"
            >
              停止并处理
            </button>
          </div>
        </div>
      )}

      {status === 'processing' && (
        <div className="text-center space-y-4">
          <div className="text-2xl font-medium">保存中...</div>
          <div className="text-gray-600">正在保存录音文件，请稍候</div>
          <div className="flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      )}
    </div>
  )
}
