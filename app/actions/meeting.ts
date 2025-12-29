'use server'

import { prisma } from '@/lib/prisma'
import { createAIProvider } from '@/lib/ai'
import { getAllConfigs } from './config'
import { writeFile, mkdir, readFile } from 'fs/promises'
import { join } from 'path'
import { homedir } from 'os'

export async function createMeeting(title: string) {
  const meeting = await prisma.meeting.create({
    data: { title, status: 'recording' },
  })
  return meeting
}

export async function updateMeetingStatus(id: string, status: string) {
  await prisma.meeting.update({
    where: { id },
    data: { status },
  })
}

export async function saveMeetingAudio(id: string, audioData: string) {
  const configs = await getAllConfigs()
  const rawStoragePath = configs.storage_path || join(homedir(), 'open-meeting-mind', 'recordings')
  const storagePath = rawStoragePath.replace(/^~/, homedir())

  await mkdir(storagePath, { recursive: true })

  const fileName = `${id}.webm`
  const filePath = join(storagePath, fileName)

  const buffer = Buffer.from(audioData.split(',')[1], 'base64')
  await writeFile(filePath, buffer)

  await prisma.meeting.update({
    where: { id },
    data: { audioPath: filePath },
  })

  return filePath
}

export async function transcribeMeeting(id: string) {
  const meeting = await prisma.meeting.findUnique({ where: { id } })
  if (!meeting?.audioPath) throw new Error('No audio file')

  const configs = await getAllConfigs()
  const provider = createAIProvider({
    provider: configs.ai_provider as any || 'openai',
    apiKey: configs.ai_api_key,
    baseURL: configs.ai_base_url,
    model: configs.ai_model || 'gpt-4',
  })

  const audioBuffer = await readFile(meeting.audioPath)
  const audioBlob = new Blob([audioBuffer], { type: 'audio/webm' })
  const transcript = await provider.transcribe(audioBlob)

  await prisma.meeting.update({
    where: { id },
    data: { transcript },
  })

  return transcript
}

export async function summarizeMeeting(id: string) {
  const meeting = await prisma.meeting.findUnique({ where: { id } })
  if (!meeting?.transcript) throw new Error('No transcript')

  const configs = await getAllConfigs()
  const provider = createAIProvider({
    provider: configs.ai_provider as any || 'openai',
    apiKey: configs.ai_api_key,
    baseURL: configs.ai_base_url,
    model: configs.ai_model || 'gpt-4',
  })

  const response = await provider.chat([
    { role: 'system', content: '你是一个专业的会议记录助手。请根据会议转写内容生成简洁的摘要。' },
    { role: 'user', content: `请总结以下会议内容：\n\n${meeting.transcript}` },
  ])

  await prisma.meeting.update({
    where: { id },
    data: { summary: response.content, status: 'completed' },
  })

  return response.content
}

export async function getMeeting(id: string) {
  return await prisma.meeting.findUnique({ where: { id } })
}

export async function getAllMeetings() {
  return await prisma.meeting.findMany({
    orderBy: { createdAt: 'desc' },
  })
}

export async function deleteMeeting(id: string) {
  const meeting = await prisma.meeting.findUnique({ where: { id } })
  if (!meeting) throw new Error('Meeting not found')

  // TODO: 删除关联的文件（音频、转写、总结）
  // if (meeting.audioPath) await unlink(meeting.audioPath)
  // if (meeting.transcriptPath) await unlink(meeting.transcriptPath)
  // if (meeting.summaryPath) await unlink(meeting.summaryPath)

  await prisma.meeting.delete({ where: { id } })
}

