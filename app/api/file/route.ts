import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { existsSync } from 'fs'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const filePath = searchParams.get('path')

  if (!filePath) {
    return NextResponse.json({ error: 'File path is required' }, { status: 400 })
  }

  // 安全检查：确保文件路径在允许的目录内
  if (!filePath.includes('recordings') && !filePath.includes('open-meeting-mind')) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 })
  }

  // 展开 ~ 为实际的 home 目录
  const expandedPath = filePath.replace(/^~/, process.env.HOME || '')

  if (!existsSync(expandedPath)) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 })
  }

  try {
    const fileName = filePath.split('/').pop() || ''
    const isAudio = fileName.endsWith('.webm') || fileName.endsWith('.mp3') || fileName.endsWith('.wav')

    if (isAudio) {
      const content = await readFile(expandedPath)
      return new NextResponse(content, {
        headers: {
          'Content-Type': 'audio/webm',
          'Content-Disposition': `inline; filename="${fileName}"`,
        },
      })
    } else {
      const content = await readFile(expandedPath, 'utf-8')
      return new NextResponse(content, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Content-Disposition': `inline; filename="${fileName}"`,
        },
      })
    }
  } catch (error) {
    console.error('Error reading file:', error)
    return NextResponse.json({ error: 'Failed to read file' }, { status: 500 })
  }
}
