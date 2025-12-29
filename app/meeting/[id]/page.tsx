import { getMeeting } from '@/app/actions/meeting'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import ManualTranscriptForm from './ManualTranscriptForm'
import CopyButton from './CopyButton'

export default async function MeetingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const meeting = await getMeeting(id)

  if (!meeting) {
    notFound()
  }

  return (
    <div className="min-h-screen p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <Link href="/" className="text-blue-600 hover:underline mb-4 inline-block">
          ← 返回会议列表
        </Link>
        <h1 className="text-3xl font-bold mb-2">{meeting.title}</h1>
        <div className="text-gray-600">
          {new Date(meeting.createdAt).toLocaleString('zh-CN')}
        </div>
      </div>

      {meeting.summary && (
        <div className="mb-8 p-6 bg-blue-50 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">会议摘要</h2>
            <CopyButton text={meeting.summary} />
          </div>
          <div className="whitespace-pre-wrap">{meeting.summary}</div>
        </div>
      )}

      {meeting.transcript && (
        <div className="mb-8 p-6 bg-gray-50 rounded-lg">
          <h2 className="text-xl font-bold mb-4">完整转写</h2>
          <div className="whitespace-pre-wrap">{meeting.transcript}</div>
        </div>
      )}

      {(meeting.status === 'recording' || meeting.status === 'recorded') && !meeting.transcript && (
        <div className="mb-8">
          <div className="text-center text-gray-600 mb-4">
            {meeting.status === 'recording' ? '录音进行中...' : '录音已完成，请输入会议内容'}
          </div>
          <ManualTranscriptForm meetingId={meeting.id} />
        </div>
      )}

      {meeting.status === 'transcribing' && (
        <div className="text-center text-gray-600">转写中...</div>
      )}

      {meeting.status === 'summarizing' && (
        <div className="text-center text-gray-600">生成摘要中...</div>
      )}
    </div>
  )
}
