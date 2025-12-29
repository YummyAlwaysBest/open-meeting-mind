'use server'

import { prisma } from '@/lib/prisma'
import { createAIProvider } from '@/lib/ai'
import { getAllConfigs } from './config'
import { join } from 'path'
import { writeFile } from 'fs/promises'
import { homedir } from 'os'

export async function generateSummary(meetingId: string) {
  const meeting = await prisma.meeting.findUnique({ where: { id: meetingId } })
  if (!meeting?.transcript) throw new Error('No transcript available')
  if (meeting.transcribeStatus !== 'completed') throw new Error('Transcription not completed')

  // 更新状态为总结中
  await prisma.meeting.update({
    where: { id: meetingId },
    data: { summarizeStatus: 'processing' }
  })

  try {
    const configs = await getAllConfigs()
    const provider = createAIProvider({
      provider: configs.ai_provider as any || 'alibaba',
      apiKey: configs.ai_api_key,
      baseURL: configs.ai_base_url,
      model: configs.ai_model || 'qwen-max',
    })

    const response = await provider.chat([
      { role: 'system', content: '你是一个专业的会议记录助手。请根据会议转写内容生成简洁的摘要。' },
      { role: 'user', content: `请总结以下会议内容：\n\n${meeting.transcript}` },
    ])

    // 保存总结到文件
    const rawStoragePath = configs.storage_path || join(homedir(), 'open-meeting-mind', 'recordings')
    const storagePath = rawStoragePath.replace(/^~/, homedir())
    const summaryPath = join(storagePath, `${meetingId}_summary.txt`)

    await writeFile(summaryPath, response.content)

    // 更新数据库
    await prisma.meeting.update({
      where: { id: meetingId },
      data: {
        summary: response.content,
        summaryPath,
        summarizeStatus: 'completed',
        status: 'completed'
      }
    })

    return response.content
  } catch (error) {
    // 总结失败
    await prisma.meeting.update({
      where: { id: meetingId },
      data: { summarizeStatus: 'failed' }
    })
    throw error
  }
}
