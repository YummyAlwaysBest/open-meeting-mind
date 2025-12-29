'use server'

import { prisma } from '@/lib/prisma'

export async function updateMeetingTranscript(id: string, transcript: string) {
  await prisma.meeting.update({
    where: { id },
    data: { transcript, status: 'transcribing' },
  })
}
