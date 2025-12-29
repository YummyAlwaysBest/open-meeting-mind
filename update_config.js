const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  await prisma.config.upsert({
    where: { key: 'ai_base_url' },
    update: { value: 'https://yinli.one' },
    create: { key: 'ai_base_url', value: 'https://yinli.one' }
  })
  console.log('✅ Base URL 已更新为: https://yinli.one')
}

main()
  .then(() => prisma.$disconnect())
  .catch(e => {
    console.error(e)
    prisma.$disconnect()
  })
