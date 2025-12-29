# Open Meeting Mind - 快速启动指南

## 配置信息

您的 API 配置：
- **Base URL**: `https://yinli.one/v1`
- **API Key**: `sk-kVEgi5zjXu01xzFsP1LA7eCpFDOLL6u0X7Bk0eWksV4s6RbM`
- **推荐模型**: `gpt-4o-mini` (对话) / `whisper-1` (转写，自动)

## 启动步骤

### 1. 启动数据库（如果还没启动）

```bash
# 使用 Docker 启动 PostgreSQL
docker run -d --name postgres \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=open_meeting_mind \
  -p 5432:5432 \
  postgres:16-alpine

# 或者使用本地 PostgreSQL
# 确保数据库 open_meeting_mind 已创建
```

### 2. 运行数据库迁移

```bash
cd ~/Desktop/open-meeting-mind
npx prisma migrate dev --name init
```

如果提示数据库连接失败，请先启动数据库。

### 3. 启动开发服务器

```bash
npm run dev
```

### 4. 配置 API Key

打开浏览器访问：http://localhost:3000/config

填写以下信息：
- **AI 提供商**: 选择 `OpenAI`
- **API Key**: `sk-kVEgi5zjXu01xzFsP1LA7eCpFDOLL6u0X7Bk0eWksV4s6RbM`
- **Base URL**: `https://yinli.one/v1`
- **模型**: `gpt-4o-mini`
- **存储路径**: `/data/recordings` (默认)

点击"保存配置"

### 5. 开始使用

访问：http://localhost:3000/record

1. 输入会议标题
2. 点击"开始录音"
3. 说话或播放音频
4. 点击"停止并处理"
5. 等待自动转写和 AI 总结
6. 查看结果

## 测试模式（无需录音）

如果想快速测试 AI 总结功能：

1. 创建会议后立即停止录音
2. 在会议详情页使用"测试模式"表单
3. 手动输入转写文本
4. 点击"生成 AI 摘要"

## 故障排除

### 数据库连接失败
```bash
# 检查数据库是否运行
docker ps | grep postgres

# 如果没有运行，启动数据库
docker start postgres
```

### 端口被占用
```bash
# 查看占用 3000 端口的进程
lsof -ti:3000

# 杀死进程
kill -9 $(lsof -ti:3000)
```

### API 调用失败
- 检查 API Key 是否正确
- 检查 Base URL 是否正确
- 确认账户有余额
- 查看浏览器控制台错误信息

## 安全提醒

⚠️ **重要**：
- 不要将 API Key 提交到 Git 仓库
- 不要在公开场合分享 API Key
- 定期更换 API Key
- 监控 API 使用量和费用

## 下一步

配置完成后，您可以：
- 录制真实会议
- 测试不同的 AI 模型
- 查看会议列表和历史记录
- 导出会议摘要
