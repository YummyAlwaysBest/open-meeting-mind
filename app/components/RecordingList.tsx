'use client'

import { useState } from 'react'
import { transcribeAudio } from '../actions/transcribe'
import { generateSummary } from '../actions/summarize'
import { deleteMeeting } from '../actions/meeting'
import { useRouter } from 'next/navigation'

type Meeting = {
  id: string
  title: string
  audioPath: string | null
  transcriptPath: string | null
  summaryPath: string | null
  status: string
  transcribeStatus: string
  summarizeStatus: string
  createdAt: Date
}

export default function RecordingList({ meetings }: { meetings: Meeting[] }) {
  const router = useRouter()
  const [currentPlaying, setCurrentPlaying] = useState<string | null>(null)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const handlePlay = (meetingId: string, audioPath: string) => {
    // 检查是否正在录音
    const beforePlayEvent = new Event('before-play-audio', { cancelable: true })
    window.dispatchEvent(beforePlayEvent)

    if (beforePlayEvent.defaultPrevented) {
      return // 录音中，用户取消了播放
    }

    setCurrentPlaying(meetingId)
    // 触发底部播放器播放，使用 API 路由
    const apiUrl = `/api/file?path=${encodeURIComponent(audioPath)}`
    window.dispatchEvent(new CustomEvent('play-audio', { detail: { audioPath: apiUrl } }))
  }

  const handleTranscribe = async (meetingId: string) => {
    if (!confirm('确定要开始转写吗？这可能需要几分钟时间。')) return

    setProcessingId(meetingId)
    try {
      await transcribeAudio(meetingId)
      router.refresh()
    } catch (error) {
      console.error('转写失败:', error)
      alert('转写失败: ' + (error as Error).message)
    } finally {
      setProcessingId(null)
    }
  }

  const handleSummarize = async (meetingId: string) => {
    if (!confirm('确定要生成摘要吗？')) return

    setProcessingId(meetingId)
    try {
      await generateSummary(meetingId)
      router.refresh()
    } catch (error) {
      console.error('生成摘要失败:', error)
      alert('生成摘要失败: ' + (error as Error).message)
    } finally {
      setProcessingId(null)
    }
  }

  const handleOpenFile = (filePath: string) => {
    // 通过 API 路由打开文件
    window.open(`/api/file?path=${encodeURIComponent(filePath)}`, '_blank')
  }

  const handleDelete = async (meetingId: string) => {
    if (!confirm('确定要删除这条录音吗？此操作不可恢复。')) return

    try {
      await deleteMeeting(meetingId)
      router.refresh()
    } catch (error) {
      console.error('删除失败:', error)
      alert('删除失败: ' + (error as Error).message)
    }
  }

  if (meetings.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-gray-400 text-lg font-light">
          还没有录音文件
        </div>
        <div className="text-gray-300 text-sm mt-2">
          点击顶部"开始录音"创建第一条录音
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <h2 className="text-3xl font-semibold mb-8 text-gray-900">录音列表</h2>
      <div className="space-y-4">
        {meetings.map((meeting) => (
          <div
            key={meeting.id}
            className="bg-white/60 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-6 hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-300"
          >
            <div className="flex justify-between items-start mb-5">
              <div>
                <h3 className="text-xl font-semibold mb-2 text-gray-900">{meeting.title}</h3>
                <div className="text-sm text-gray-500 font-light">
                  {new Date(meeting.createdAt).toLocaleString('zh-CN')}
                </div>
              </div>
              <div className="flex gap-2">
                <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                  meeting.transcribeStatus === 'completed' ? 'bg-green-100/80 text-green-700' :
                  meeting.transcribeStatus === 'processing' ? 'bg-amber-100/80 text-amber-700' :
                  meeting.transcribeStatus === 'failed' ? 'bg-red-100/80 text-red-700' :
                  'bg-gray-100/80 text-gray-600'
                }`}>
                  {meeting.transcribeStatus === 'completed' ? '✓ 已转写' :
                   meeting.transcribeStatus === 'processing' ? '⏳ 转写中' :
                   meeting.transcribeStatus === 'failed' ? '✕ 转写失败' :
                   '待转写'}
                </span>
                <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                  meeting.summarizeStatus === 'completed' ? 'bg-blue-100/80 text-blue-700' :
                  meeting.summarizeStatus === 'processing' ? 'bg-amber-100/80 text-amber-700' :
                  meeting.summarizeStatus === 'failed' ? 'bg-red-100/80 text-red-700' :
                  'bg-gray-100/80 text-gray-600'
                }`}>
                  {meeting.summarizeStatus === 'completed' ? '✓ 已总结' :
                   meeting.summarizeStatus === 'processing' ? '⏳ 总结中' :
                   meeting.summarizeStatus === 'failed' ? '✕ 总结失败' :
                   '待总结'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {/* 播放按钮 */}
              {meeting.audioPath && (
                <button
                  onClick={() => handlePlay(meeting.id, meeting.audioPath!)}
                  className="px-4 py-2 bg-gradient-to-b from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 active:scale-95 transition-all text-sm font-medium shadow-md shadow-blue-500/20"
                  disabled={processingId === meeting.id}
                >
                  ▶ 播放
                </button>
              )}

              {/* 转写按钮 */}
              {meeting.transcribeStatus === 'pending' && (
                <button
                  onClick={() => handleTranscribe(meeting.id)}
                  className="px-4 py-2 bg-gradient-to-b from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 active:scale-95 transition-all text-sm font-medium shadow-md shadow-green-500/20"
                  disabled={processingId === meeting.id}
                >
                  {processingId === meeting.id ? '转写中...' : '🎤 转写'}
                </button>
              )}

              {/* 总结按钮 */}
              {meeting.transcribeStatus === 'completed' && meeting.summarizeStatus === 'pending' && (
                <button
                  onClick={() => handleSummarize(meeting.id)}
                  className="px-4 py-2 bg-gradient-to-b from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 active:scale-95 transition-all text-sm font-medium shadow-md shadow-purple-500/20"
                  disabled={processingId === meeting.id}
                >
                  {processingId === meeting.id ? '总结中...' : '📝 总结'}
                </button>
              )}

              {/* 打开转写文件 */}
              {meeting.transcriptPath && (
                <button
                  onClick={() => handleOpenFile(meeting.transcriptPath!)}
                  className="px-4 py-2 bg-gray-100/80 text-gray-700 rounded-lg hover:bg-gray-200/80 active:scale-95 transition-all text-sm font-medium"
                >
                  📄 转写文件
                </button>
              )}

              {/* 打开总结文件 */}
              {meeting.summaryPath && (
                <button
                  onClick={() => handleOpenFile(meeting.summaryPath!)}
                  className="px-4 py-2 bg-gray-100/80 text-gray-700 rounded-lg hover:bg-gray-200/80 active:scale-95 transition-all text-sm font-medium"
                >
                  📋 总结文件
                </button>
              )}

              {/* 删除按钮 */}
              <button
                onClick={() => handleDelete(meeting.id)}
                className="px-4 py-2 bg-red-50/80 text-red-600 rounded-lg hover:bg-red-100/80 active:scale-95 transition-all text-sm font-medium ml-auto"
                disabled={processingId === meeting.id}
              >
                🗑 删除
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
