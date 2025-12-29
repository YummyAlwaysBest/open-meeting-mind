const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  await prisma.config.upsert({
    where: { key: 'ai_base_url' },
    update: { value: 'https://yinli.one/v1' },
    create: { key: 'ai_base_url', value: 'https://yinli.one/v1' }
  })
  console.log('✅ Base URL 已更新为: https://yinli.one/v1')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
