const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const configs = await prisma.config.findMany()
  console.log('当前配置：')
  configs.forEach(config => {
    console.log(`  ${config.key}: ${config.value}`)
  })
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
