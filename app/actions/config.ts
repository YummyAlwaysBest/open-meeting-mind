'use server'

import { prisma } from '@/lib/prisma'

export async function getConfig(key: string) {
  const config = await prisma.config.findUnique({ where: { key } })
  return config?.value
}

export async function setConfig(key: string, value: string) {
  await prisma.config.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  })
}

export async function getAllConfigs() {
  const configs = await prisma.config.findMany()
  return configs.reduce((acc, config) => {
    acc[config.key] = config.value
    return acc
  }, {} as Record<string, string>)
}
