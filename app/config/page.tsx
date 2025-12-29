'use client'

import { useState, useEffect } from 'react'
import { getAllConfigs, setConfig } from '../actions/config'

export default function ConfigPage() {
  const [provider, setProvider] = useState('openai')
  const [apiKey, setApiKey] = useState('')
  const [baseURL, setBaseURL] = useState('')
  const [model, setModel] = useState('gpt-4')
  const [storagePath, setStoragePath] = useState('~/open-meeting-mind/recordings')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllConfigs().then((configs) => {
      setProvider(configs.ai_provider || 'openai')
      setApiKey(configs.ai_api_key || '')
      setBaseURL(configs.ai_base_url || '')
      setModel(configs.ai_model || 'gpt-4')
      setStoragePath(configs.storage_path || '~/open-meeting-mind/recordings')
      setLoading(false)
    })
  }, [])

  const handleSave = async () => {
    await setConfig('ai_provider', provider)
    await setConfig('ai_api_key', apiKey)
    await setConfig('ai_base_url', baseURL)
    await setConfig('ai_model', model)
    await setConfig('storage_path', storagePath)
    alert('配置已保存')
  }

  if (loading) return <div className="p-8">加载中...</div>

  return (
    <div className="min-h-screen p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">环境配置</h1>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">AI 提供商</label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="openai">OpenAI</option>
            <option value="alibaba">阿里云通义</option>
            <option value="anthropic">Anthropic</option>
            <option value="ollama">Ollama (本地)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">API Key</label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder={provider === 'ollama' ? '本地 Ollama 不需要 API Key' : '输入您的 API Key'}
            disabled={provider === 'ollama'}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Base URL (可选)</label>
          <input
            type="text"
            value={baseURL}
            onChange={(e) => setBaseURL(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder={
              provider === 'ollama'
                ? 'http://localhost:11434'
                : provider === 'alibaba'
                ? 'https://dashscope.aliyuncs.com/compatible-mode/v1'
                : '留空使用默认 URL'
            }
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">模型</label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder={
              provider === 'openai'
                ? 'gpt-4'
                : provider === 'anthropic'
                ? 'claude-3-5-sonnet-20241022'
                : provider === 'alibaba'
                ? 'qwen-max'
                : 'llama2'
            }
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">存储路径</label>
          <input
            type="text"
            value={storagePath}
            onChange={(e) => setStoragePath(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="/data/recordings"
          />
          <p className="text-sm text-gray-500 mt-1">
            录音文件将保存在此路径（Docker 容器内）
          </p>
        </div>

        <button
          onClick={handleSave}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
        >
          保存配置
        </button>
      </div>
    </div>
  )
}
