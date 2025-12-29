'use client'

import { useState, useRef, useEffect } from 'react'
import { audioRecorder } from '@/lib/recording/recorder'
import { createMeeting, saveMeetingAudio, updateMeetingStatus } from '../actions/meeting'
import { useRouter } from 'next/navigation'

export default function RecordingControls() {
  const router = useRouter()
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused'>('idle')
  const [duration, setDuration] = useState(0)
  const [meetingId, setMeetingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const intervalRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    const handlePlayAudio = (event: Event) => {
      if (status !== 'idle') {
        event.preventDefault()
        if (confirm('正在录音中，是否停止录音并播放？')) {
          stopRecording()
        }
      }
    }

    window.addEventListener('before-play-audio', handlePlayAudio)
    return () => window.removeEventListener('before-play-audio', handlePlayAudio)
  }, [status])

  const startRecording = async () => {
    if (!title.trim()) {
      alert('请输入录音标题')
      return
    }

    // 暂停正在播放的音频
    window.dispatchEvent(new CustomEvent('pause-audio'))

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

    const audioBlob = await audioRecorder.stop()
    if (!audioBlob || !meetingId) return

    try {
      const reader = new FileReader()
      reader.readAsDataURL(audioBlob)
      reader.onloadend = async () => {
        const base64Audio = reader.result as string
        await saveMeetingAudio(meetingId, base64Audio)
        await updateMeetingStatus(meetingId, 'recorded')

        setStatus('idle')
        setTitle('')
        setMeetingId(null)
        setDuration(0)
        router.refresh()
      }
    } catch (error) {
      console.error('保存录音失败:', error)
      alert('保存录音失败，请重试')
    }
  }

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-sm p-6">
      <div className="max-w-7xl mx-auto">
        {status === 'idle' ? (
          <div className="flex gap-3 items-center">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1 px-5 py-3 bg-gray-50/50 border border-gray-200/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all placeholder-gray-400 text-gray-900"
              placeholder="输入录音标题..."
            />
            <button
              onClick={startRecording}
              className="px-6 py-3 bg-gradient-to-b from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 active:scale-95 transition-all shadow-lg shadow-red-500/30 flex items-center gap-2 font-medium"
            >
              <span className="w-2.5 h-2.5 bg-white rounded-full"></span>
              开始录音
            </button>
            <a
              href="/settings"
              className="px-4 py-3 bg-gray-100/80 text-gray-700 rounded-xl hover:bg-gray-200/80 active:scale-95 transition-all font-medium"
            >
              ⚙️ 设置
            </a>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                {status === 'recording' && (
                  <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shadow-lg shadow-red-500/50"></span>
                )}
                <span className="font-mono text-3xl font-light text-gray-900 tracking-tight">{formatTime(duration)}</span>
              </div>
              <span className="text-gray-500 font-medium">{title}</span>
            </div>
            <div className="flex gap-2">
              {status === 'recording' ? (
                <button
                  onClick={pauseRecording}
                  className="px-5 py-2.5 bg-gradient-to-b from-amber-500 to-amber-600 text-white rounded-xl hover:from-amber-600 hover:to-amber-700 active:scale-95 transition-all shadow-md shadow-amber-500/20 font-medium"
                >
                  ⏸ 暂停
                </button>
              ) : (
                <button
                  onClick={resumeRecording}
                  className="px-5 py-2.5 bg-gradient-to-b from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 active:scale-95 transition-all shadow-md shadow-green-500/20 font-medium"
                >
                  ▶ 继续
                </button>
              )}
              <button
                onClick={stopRecording}
                className="px-5 py-2.5 bg-gradient-to-b from-gray-700 to-gray-800 text-white rounded-xl hover:from-gray-800 hover:to-gray-900 active:scale-95 transition-all shadow-md font-medium"
              >
                ⏹ 结束录音
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
