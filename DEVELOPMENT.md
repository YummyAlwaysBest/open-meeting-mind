# Open Meeting Mind - 开发日志

## 2025-12-23 - 第二阶段：核心功能实现

### 完成的工作

#### 1. 会议管理 Server Actions
创建了完整的会议管理后端逻辑 (`app/actions/meeting.ts`)：

**核心功能**
- `createMeeting()`: 创建新会议记录
- `saveMeetingAudio()`: 保存录音文件到本地磁盘
- `transcribeMeeting()`: 调用 Whisper API 转写音频
- `summarizeMeeting()`: 使用 LLM 生成会议摘要
- `getMeeting()`: 获取单个会议详情
- `getAllMeetings()`: 获取所有会议列表

**技术实现**
- 使用 Node.js fs/promises 进行文件操作
- 自动创建存储目录
- Base64 音频数据解码和保存
- 集成 AI Provider 抽象层
- 支持多状态管理（recording/transcribing/summarizing/completed）

#### 2. 录音界面 (`/record`)
实现了完整的录音控制界面：

**功能特性**
- 会议标题输入
- 开始录音按钮
- 实时显示录音时长（HH:MM:SS 格式）
- 暂停/继续录音控制
- 停止录音并自动处理
- 录音状态指示器（红点动画）
- 处理中加载动画

**技术实现**
- 使用 AudioRecorder 类进行录音
- 每秒更新时长显示
- 录音完成后自动转换为 Base64
- 自动触发转写和总结流程
- 完成后跳转到会议详情页

**用户体验**
- 清晰的状态提示
- 流畅的交互动画
- 自动化的后续处理流程

#### 3. 会议详情页 (`/meeting/[id]`)
创建了会议详情展示页面：

**展示内容**
- 会议标题和创建时间
- AI 生成的会议摘要（蓝色背景卡片）
- 完整的转写文本（灰色背景卡片）
- 处理状态提示（录音中/转写中/总结中）

**技术实现**
- Next.js 动态路由
- Server Component 数据获取
- 404 处理（会议不存在）
- 格式化的文本显示（保留换行）

#### 4. 首页改进
完全重构了首页，添加了完整的导航和会议列表：

**新增功能**
- 顶部导航栏（配置 + 开始新会议按钮）
- 会议列表展示
- 状态标签（已完成/录音中/转写中/总结中）
- 会议摘要预览（最多 2 行）
- 点击跳转到详情页
- 空状态提示

**UI 设计**
- 响应式布局（最大宽度 6xl）
- 卡片式设计
- Hover 阴影效果
- 彩色状态标签
- 时间格式化显示

#### 5. Prisma 配置更新
适配 Prisma 7 的新配置方式：

**变更内容**
- 移除 schema.prisma 中的 `url` 配置
- 使用 prisma.config.ts 管理数据库连接
- 添加 dotenv 依赖
- 生成 Prisma Client

### 项目结构更新

```
open-meeting-mind/
├── app/
│   ├── actions/
│   │   ├── config.ts          # 配置管理
│   │   └── meeting.ts         # 会议管理（新增）
│   ├── config/
│   │   └── page.tsx           # 配置页面
│   ├── meeting/
│   │   └── [id]/
│   │       └── page.tsx       # 会议详情页（新增）
│   ├── record/
│   │   └── page.tsx           # 录音页面（新增）
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx               # 首页（重构）
├── lib/
│   ├── ai/                    # AI Provider
│   ├── recording/             # 录音模块
│   └── prisma.ts
├── prisma/
│   └── schema.prisma
├── prisma.config.ts           # Prisma 配置
└── ...
```

### 核心流程

#### 录音到总结的完整流程

1. **用户输入会议标题** → 点击"开始录音"
2. **创建会议记录** → 状态设为 `recording`
3. **开始录音** → IndexedDB 自动保存录音片段
4. **用户控制** → 可暂停/继续录音
5. **停止录音** → 合并所有录音片段
6. **保存音频** → 转换为 Base64 并保存到本地磁盘
7. **转写音频** → 调用 Whisper API，状态更新为 `transcribing`
8. **生成摘要** → 调用 LLM API，状态更新为 `summarizing`
9. **完成处理** → 状态更新为 `completed`
10. **跳转详情页** → 展示摘要和转写结果

### 技术亮点

1. **自动化流程**：录音完成后自动触发转写和总结，无需用户手动操作
2. **状态管理**：清晰的状态流转（recording → transcribing → summarizing → completed）
3. **错误处理**：捕获处理失败并提示用户
4. **用户体验**：实时反馈、加载动画、状态提示
5. **文件管理**：自动创建存储目录，规范的文件命名

### 已知限制

1. **音频转写**：目前仅支持 OpenAI Whisper API
   - Anthropic 和 Ollama 不支持音频转写
   - 需要配置 OpenAI API Key

2. **文件读取**：`transcribeMeeting` 中使用 `file://` 协议可能需要调整
   - 在 Docker 环境中需要使用 fs.readFile
   - 需要将 Blob 正确传递给 API

3. **数据库迁移**：需要手动运行迁移
   - 本地开发：`npx prisma migrate dev`
   - Docker 部署：自动运行 `prisma migrate deploy`

### 下一步计划

1. **修复音频读取逻辑**：使用 fs.readFile 替代 fetch
2. **添加错误处理**：更完善的错误提示和恢复机制
3. **实现分享功能**：生成分享链接
4. **添加评论系统**：段落级评论功能
5. **优化 UI**：添加更多交互细节
6. **测试部署**：验证 Docker 部署流程

### 使用说明

#### 本地开发

1. 启动 PostgreSQL 数据库
```bash
docker run -d \
  --name postgres \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=open_meeting_mind \
  -p 5432:5432 \
  postgres:16-alpine
```

2. 运行数据库迁移
```bash
cd ~/Desktop/open-meeting-mind
npx prisma migrate dev
```

3. 启动开发服务器
```bash
npm run dev
```

4. 配置 API Keys
访问 http://localhost:3000/config 配置您的 OpenAI API Key

5. 开始录音
访问 http://localhost:3000/record 开始录制会议

#### Docker 部署

```bash
cd ~/Desktop/open-meeting-mind
docker-compose up -d
```

访问 http://localhost:3000

### 更新记录

#### 2025-12-23 下午
- ✅ 实现会议管理 Server Actions
- ✅ 创建录音界面
- ✅ 实现音频转写功能
- ✅ 实现 AI 摘要生成
- ✅ 创建会议详情页
- ✅ 重构首页，添加会议列表
- ✅ 适配 Prisma 7 配置
- ✅ 生成 Prisma Client

---

## 2025-12-23 - 项目初始化

### 完成的工作

#### 1. 项目架构搭建
- ✅ 初始化 Next.js 15 项目（App Router + TypeScript + Tailwind CSS）
- ✅ 配置 Prisma ORM 和 PostgreSQL 数据库
- ✅ 创建项目基础文件结构

#### 2. 数据库设计
创建了三个核心数据模型：

**Config 模型**
- 存储系统配置（API Keys、存储路径等）
- 支持键值对存储，便于动态配置

**Meeting 模型**
- id: 会议唯一标识
- title: 会议标题
- audioPath: 音频文件路径
- transcript: 转写文本
- summary: AI 总结
- duration: 会议时长
- status: 会议状态（recording/completed）
- comments: 关联评论

**Comment 模型**
- id: 评论唯一标识
- meetingId: 关联的会议 ID
- content: 评论内容
- timestamp: 评论时间戳（音频中的位置）
- author: 评论作者
- 支持级联删除

#### 3. AI Provider 抽象层
实现了统一的 AI 接口，支持多种 LLM 提供商

#### 4. IndexedDB 录音系统
实现了浏览器端容灾录音机制

#### 5. 配置管理系统
创建了用户友好的配置页面

#### 6. Docker 部署配置
实现了一键部署方案

#### 7. 项目文档
- README.md: 完整的项目说明文档
