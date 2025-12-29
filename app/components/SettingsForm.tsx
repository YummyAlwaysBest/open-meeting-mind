'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { setConfig } from '../actions/config'

export default function SettingsForm({
  initialApiKey,
  initialBaseUrl,
  initialStoragePath,
}: {
  initialApiKey: string
  initialBaseUrl: string
  initialStoragePath: string
}) {
  const router = useRouter()
  const [apiKey, setApiKey] = useState(initialApiKey)
  const [baseUrl, setBaseUrl] = useState(initialBaseUrl)
  const [storagePath, setStoragePath] = useState(initialStoragePath)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await setConfig('ai_api_key', apiKey)
      await setConfig('ai_base_url', baseUrl)
      await setConfig('storage_path', storagePath)
      alert('设置已保存')
      router.push('/')
    } catch (error) {
      console.error('保存失败:', error)
      alert('保存失败: ' + (error as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white/60 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-8 shadow-xl">
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
            placeholder="输入你的 API Key"
          />
          <p className="mt-2 text-sm text-gray-500">
            用于 AI 摘要功能的 API 密钥
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Base URL
          </label>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
            placeholder="https://dashscope.aliyuncs.com/compatible-mode/v1"
          />
          <p className="mt-2 text-sm text-gray-500">
            API 服务的基础 URL（可选，留空使用默认值）
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            存储路径
          </label>
          <input
            type="text"
            value={storagePath}
            onChange={(e) => setStoragePath(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
            placeholder="~/open-meeting-mind/recordings"
          />
          <p className="mt-2 text-sm text-gray-500">
            录音、转写和总结文件的存储位置（支持 ~ 表示用户目录）
          </p>
        </div>

        <div className="flex gap-3 pt-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 px-6 py-3 bg-gradient-to-b from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-500/30 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? '保存中...' : '保存设置'}
          </button>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-gray-100/80 text-gray-700 rounded-xl hover:bg-gray-200/80 active:scale-95 transition-all font-medium"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  )
}
