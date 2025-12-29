'use server'

import { exec } from 'child_process'
import { promisify } from 'util'
import { prisma } from '@/lib/prisma'
import { getAllConfigs } from './config'
import { join } from 'path'
import { readFile } from 'fs/promises'
import { homedir } from 'os'

const execAsync = promisify(exec)

export async function transcribeAudio(meetingId: string) {
  const meeting = await prisma.meeting.findUnique({ where: { id: meetingId } })
  if (!meeting?.audioPath) throw new Error('No audio file')

  // 更新状态为转写中
  await prisma.meeting.update({
    where: { id: meetingId },
    data: { transcribeStatus: 'processing' }
  })

  try {
    const configs = await getAllConfigs()
    const rawStoragePath = configs.storage_path || join(homedir(), 'open-meeting-mind', 'recordings')
    // 展开存储路径中的 ~ 为实际的 home 目录
    const storagePath = rawStoragePath.replace(/^~/, homedir())
    const transcriptPath = join(storagePath, `${meetingId}.txt`)

    console.log('开始转写:', meeting.audioPath)

    // 展开音频路径中的 ~ 为实际的 home 目录
    const expandedAudioPath = meeting.audioPath.replace(/^~/, homedir())

    // 使用 Python whisper 命令进行转写
    // --model base: 使用 base 模型
    // --model_dir: 指定模型目录（项目中的 models 文件夹）
    // --output_format txt: 输出纯文本格式
    // --output_dir: 输出目录
    const projectRoot = join(process.cwd())
    const modelDir = join(projectRoot, 'models')
    const command = `python3 -m whisper "${expandedAudioPath}" --model base --model_dir "${modelDir}" --output_format txt --output_dir "${storagePath}"`

    console.log('执行转写命令:', command)

    // 获取 ffmpeg 路径（从 npm 包）
    const ffmpegPath = join(projectRoot, 'node_modules', '@ffmpeg-installer', 'darwin-arm64', 'ffmpeg')
    const ffmpegDir = join(projectRoot, 'node_modules', '@ffmpeg-installer', 'darwin-arm64')

    const { stdout, stderr } = await execAsync(command, {
      timeout: 3600000, // 60分钟超时（支持长音频）
      maxBuffer: 50 * 1024 * 1024, // 50MB buffer（支持长输出）
      env: {
        ...process.env,
        PATH: `${ffmpegDir}:${process.env.PATH}` // 将 ffmpeg 目录添加到 PATH
      }
    })

    console.log('转写输出:', stdout)
    if (stderr) console.log('转写信息:', stderr)

    // whisper 会生成 {filename}.txt 文件
    // 需要找到生成的文件（去掉原文件扩展名）
    const audioFileName = meeting.audioPath.split('/').pop()!
    const baseFileName = audioFileName.replace(/\.[^/.]+$/, '')
    const generatedPath = join(storagePath, `${baseFileName}.txt`)

    // 读取生成的转写文件
    const transcriptText = await readFile(generatedPath, 'utf-8')

    console.log('转写完成')

    // 更新数据库
    await prisma.meeting.update({
      where: { id: meetingId },
      data: {
        transcript: transcriptText,
        transcriptPath: generatedPath,
        transcribeStatus: 'completed'
      }
    })

    return transcriptText
  } catch (error) {
    console.error('转写失败:', error)

    // 转写失败
    await prisma.meeting.update({
      where: { id: meetingId },
      data: { transcribeStatus: 'failed' }
    })

    throw new Error(`转写失败: ${(error as Error).message}`)
  }
}
