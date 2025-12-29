import RecordingControls from './components/RecordingControls'
import RecordingList from './components/RecordingList'
import AudioPlayer from './components/AudioPlayer'
import { getAllMeetings } from './actions/meeting'

export default async function Home() {
  const meetings = await getAllMeetings()

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/20">
      {/* 顶部录音控制栏 */}
      <RecordingControls />

      {/* 中间录音列表 */}
      <div className="flex-1 overflow-auto">
        <RecordingList meetings={meetings} />
      </div>

      {/* 底部音频播放器 */}
      <AudioPlayer />
    </div>
  )
}
