const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  await prisma.config.upsert({
    where: { key: 'ai_provider' },
    update: { value: 'openai' },
    create: { key: 'ai_provider', value: 'openai' }
  })

  await prisma.config.upsert({
    where: { key: 'ai_api_key' },
    update: { value: process.env.AI_API_KEY || '' },
    create: { key: 'ai_api_key', value: process.env.AI_API_KEY || '' }
  })

  await prisma.config.upsert({
    where: { key: 'ai_base_url' },
    update: { value: 'https://yinli.one/v1' },
    create: { key: 'ai_base_url', value: 'https://yinli.one/v1' }
  })

  await prisma.config.upsert({
    where: { key: 'ai_model' },
    update: { value: 'gpt-4o-mini' },
    create: { key: 'ai_model', value: 'gpt-4o-mini' }
  })

  await prisma.config.upsert({
    where: { key: 'storage_path' },
    update: { value: '~/open-meeting-mind/recordings' },
    create: { key: 'storage_path', value: '~/open-meeting-mind/recordings' }
  })

  console.log('✅ 所有配置已更新')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
