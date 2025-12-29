import SettingsForm from '../components/SettingsForm'
import { getAllConfigs } from '../actions/config'
import { join } from 'path'
import { homedir } from 'os'

export default async function SettingsPage() {
  const configs = await getAllConfigs()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/20 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">设置</h1>
          <p className="text-gray-500 font-light">配置 AI 服务和存储路径</p>
        </div>

        <SettingsForm
          initialApiKey={configs.ai_api_key || ''}
          initialBaseUrl={configs.ai_base_url || ''}
          initialStoragePath={configs.storage_path || join(homedir(), 'open-meeting-mind', 'recordings')}
        />
      </div>
    </div>
  )
}
