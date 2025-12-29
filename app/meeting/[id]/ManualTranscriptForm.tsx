'use client'

import { useState } from 'react'
import { updateMeetingTranscript } from '@/app/actions/transcript'
import { summarizeMeeting } from '@/app/actions/meeting'
import { useRouter } from 'next/navigation'

export default function ManualTranscriptForm({ meetingId }: { meetingId: string }) {
  const router = useRouter()
  const [transcript, setTranscript] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!transcript.trim()) return

    setLoading(true)
    try {
      await updateMeetingTranscript(meetingId, transcript)
      await summarizeMeeting(meetingId)
      router.refresh()
    } catch (error) {
      console.error('处理失败:', error)
      alert('处理失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
      <h3 className="text-lg font-semibold mb-2">测试模式：手动输入转写文本</h3>
      <p className="text-sm text-gray-600 mb-4">
        如果您暂时没有 OpenAI API Key，可以手动输入转写文本来测试 AI 总结功能
      </p>
      <form onSubmit={handleSubmit}>
        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          className="w-full p-3 border rounded mb-4 h-40"
          placeholder="在此输入会议转写文本..."
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !transcript.trim()}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? '处理中...' : '生成 AI 摘要'}
        </button>
      </form>
    </div>
  )
}
