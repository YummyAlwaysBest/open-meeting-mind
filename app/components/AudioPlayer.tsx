'use client'

import { useState, useRef, useEffect } from 'react'

export default function AudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [currentFile, setCurrentFile] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    const handlePlayAudio = (event: CustomEvent) => {
      const { audioPath } = event.detail
      setCurrentFile(audioPath)
      if (audioRef.current) {
        audioRef.current.src = audioPath
        audioRef.current.play()
        setIsPlaying(true)
      }
    }

    const handlePauseAudio = () => {
      if (audioRef.current && isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
      }
    }

    window.addEventListener('play-audio' as any, handlePlayAudio)
    window.addEventListener('pause-audio', handlePauseAudio)
    return () => {
      window.removeEventListener('play-audio' as any, handlePlayAudio)
      window.removeEventListener('pause-audio', handlePauseAudio)
    }
  }, [isPlaying])

  const togglePlay = () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime)
    }
  }

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration)
    }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value)
    if (audioRef.current) {
      audioRef.current.currentTime = time
      setCurrentTime(time)
    }
  }

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '00:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  if (!currentFile) {
    return (
      <div className="bg-white/80 backdrop-blur-xl border-t border-gray-200/50 p-6">
        <div className="max-w-7xl mx-auto text-center text-gray-400 font-light">
          点击录音列表中的"播放"按钮开始播放
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white/80 backdrop-blur-xl border-t border-gray-200/50 p-6 shadow-2xl">
      <div className="max-w-7xl mx-auto">
        <audio
          ref={audioRef}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
        />

        <div className="flex items-center gap-6">
          <button
            onClick={togglePlay}
            className="w-14 h-14 bg-gradient-to-b from-blue-500 to-blue-600 text-white rounded-full hover:from-blue-600 hover:to-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center text-xl"
          >
            {isPlaying ? '⏸' : '▶'}
          </button>

          <div className="flex-1">
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-2 bg-gray-200/50 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-blue-500/30 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:transition-all hover:[&::-webkit-slider-thumb]:scale-110"
            />
            <div className="flex justify-between text-sm text-gray-500 mt-2 font-mono font-light">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
