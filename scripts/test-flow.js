const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function test() {
  console.log('🧪 开始测试...\n')

  // 1. 测试创建会议
  console.log('1️⃣ 创建测试会议...')
  const meeting = await prisma.meeting.create({
    data: {
      title: '自动测试会议',
      status: 'recorded'
    },
  })
  console.log(`✅ 会议已创建: ${meeting.id}\n`)

  // 2. 测试获取会议
  console.log('2️⃣ 获取会议信息...')
  const fetchedMeeting = await prisma.meeting.findUnique({
    where: { id: meeting.id }
  })
  if (fetchedMeeting) {
    console.log(`✅ 会议信息获取成功: ${fetchedMeeting.title}\n`)
  } else {
    console.log('❌ 无法获取会议信息\n')
    process.exit(1)
  }

  // 3. 测试更新转写文本
  console.log('3️⃣ 添加测试转写文本...')
  await prisma.meeting.update({
    where: { id: meeting.id },
    data: { transcript: '这是一个测试会议，讨论了项目进展和下一步计划。' }
  })
  console.log('✅ 转写文本已添加\n')

  // 4. 测试 AI 总结（需要调用 API）
  console.log('4️⃣ 测试 AI 总结功能...')
  console.log('   提示：需要手动在浏览器中测试 AI 总结\n')

  // 5. 清理测试数据
  console.log('5️⃣ 清理测试数据...')
  await prisma.meeting.delete({ where: { id: meeting.id } })
  console.log('✅ 测试数据已清理\n')

  console.log('✅ 所有数据库测试通过！')
  console.log('\n📝 下一步：在浏览器中测试完整流程')
  console.log('   1. 访问 http://localhost:3000/record')
  console.log('   2. 录制音频')
  console.log('   3. 在会议详情页手动输入文本')
  console.log('   4. 测试 qwen-max AI 总结')
}

test()
  .catch(error => {
    console.error('❌ 测试失败:', error.message)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
