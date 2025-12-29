const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  await prisma.config.upsert({
    where: { key: 'ai_provider' },
    update: { value: 'alibaba' },
    create: { key: 'ai_provider', value: 'alibaba' }
  })

  await prisma.config.upsert({
    where: { key: 'ai_api_key' },
    update: { value: process.env.AI_API_KEY || '' },
    create: { key: 'ai_api_key', value: process.env.AI_API_KEY || '' }
  })

  await prisma.config.upsert({
    where: { key: 'ai_base_url' },
    update: { value: 'https://dashscope.aliyuncs.com/compatible-mode/v1' },
    create: { key: 'ai_base_url', value: 'https://dashscope.aliyuncs.com/compatible-mode/v1' }
  })

  await prisma.config.upsert({
    where: { key: 'ai_model' },
    update: { value: 'qwen-max' },
    create: { key: 'ai_model', value: 'qwen-max' }
  })

  await prisma.config.upsert({
    where: { key: 'storage_path' },
    update: { value: '~/open-meeting-mind/recordings' },
    create: { key: 'storage_path', value: '~/open-meeting-mind/recordings' }
  })

  console.log('✅ 阿里云通义配置已更新')
  console.log('   提供商: alibaba')
  console.log('   Base URL: https://dashscope.aliyuncs.com/compatible-mode/v1')
  console.log('   模型: qwen-max')
  console.log('   转写: paraformer-v2')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
