# Open Meeting Mind

开源会议录音、转写和 AI 总结工具

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![Python](https://img.shields.io/badge/python-%3E%3D3.8-blue.svg)

## ✨ 功能特性

- 🎙️ **浏览器录音** - 基于 MediaRecorder API 的高质量音频录制
- 📝 **本地转写** - 使用 OpenAI Whisper 进行离线语音转文字
- 🤖 **AI 智能总结** - 支持阿里云通义千问等 AI 服务生成会议摘要
- 💾 **本地存储** - 所有数据存储在本地，保护隐私
- 🎨 **Apple 风格 UI** - 简洁优雅的用户界面
- ⚙️ **灵活配置** - 可自定义 API Key、Base URL 和存储路径
- 🔄 **录音播放互斥** - 智能处理录音和播放冲突

## 🚀 快速开始

### 方式一：使用 Docker（推荐）

```bash
# 1. 克隆项目
git clone https://github.com/yourusername/open-meeting-mind.git
cd open-meeting-mind

# 2. 启动服务
docker-compose up -d

# 3. 访问应用
# 打开浏览器访问 http://localhost:3000
```

### 方式二：本地运行

#### 环境要求

- Node.js 18.0 或更高版本
- Python 3.8 或更高版本
- npm 或 yarn

#### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/yourusername/open-meeting-mind.git
cd open-meeting-mind

# 2. 安装 Node.js 依赖
npm install

# 3. 安装 Python Whisper
python3 -m pip install --user openai-whisper

# 4. 配置环境变量（可选）
cp .env.example .env
# 编辑 .env 文件（也可以通过设置页面配置）

# 5. 初始化数据库
npx prisma migrate dev

# 6. 启动开发服务器
npm run dev

# 7. 访问应用
# 打开浏览器访问 http://localhost:3000
```

## 📖 使用指南

### 1. 首次配置

首次使用时，点击顶部的 **⚙️ 设置** 按钮，配置以下信息：

- **API Key** - 你的 AI 服务 API 密钥（用于生成摘要）
- **Base URL** - API 服务地址（可选，默认使用阿里云通义千问）
- **存储路径** - 录音文件存储位置（可选，默认为 `~/open-meeting-mind/recordings`）

### 2. 录制会议

1. 在顶部输入框输入会议标题
2. 点击 **开始录音** 按钮
3. 允许浏览器访问麦克风
4. 录音过程中可以暂停/继续
5. 点击 **结束录音** 保存

### 3. 转写和总结

1. 在录音列表中找到你的录音
2. 点击 **🎤 转写** 按钮进行语音转文字（使用本地 Whisper 模型）
3. 转写完成后，点击 **📝 总结** 按钮生成 AI 摘要
4. 点击 **📄 转写文件** 或 **📋 总结文件** 查看结果

### 4. 播放录音

点击录音列表中的 **▶ 播放** 按钮，在底部播放器中播放录音。

## 🏗️ 技术栈

- **前端框架** - Next.js 16 (App Router) + React 19
- **样式** - Tailwind CSS
- **数据库** - SQLite + Prisma ORM
- **语音转写** - OpenAI Whisper (Python)
- **AI 服务** - 阿里云通义千问 / 其他兼容 OpenAI API 的服务
- **音频处理** - FFmpeg (通过 npm 自动安装)

## 📁 项目结构

```
open-meeting-mind/
├── app/
│   ├── actions/              # Server Actions
│   │   ├── config.ts         # 配置管理
│   │   ├── meeting.ts        # 会议管理
│   │   ├── transcribe.ts     # 转写功能
│   │   └── summarize.ts      # 总结功能
│   ├── api/
│   │   └── file/             # 文件服务 API
│   ├── components/           # React 组件
│   │   ├── RecordingControls.tsx  # 录音控制
│   │   ├── RecordingList.tsx      # 录音列表
│   │   ├── AudioPlayer.tsx        # 音频播放器
│   │   └── SettingsForm.tsx       # 设置表单
│   ├── settings/             # 设置页面
│   └── page.tsx              # 首页
├── lib/
│   ├── ai/                   # AI Provider
│   ├── recording/            # 录音模块
│   └── prisma.ts             # Prisma 客户端
├── prisma/
│   ├── schema.prisma         # 数据库模型
│   └── migrations/           # 数据库迁移
├── models/                   # Whisper 模型文件
├── Dockerfile                # Docker 配置
├── docker-compose.yml        # Docker Compose 配置
└── package.json              # 项目依赖
```

## 🗄️ 数据库模型

### Config
存储系统配置
- `ai_api_key` - AI 服务 API 密钥
- `ai_base_url` - AI 服务地址
- `ai_provider` - AI 提供商
- `ai_model` - AI 模型名称
- `storage_path` - 文件存储路径

### Meeting
会议记录
- 基本信息：标题、创建时间、状态
- 文件路径：音频、转写、总结
- 处理状态：转写状态、总结状态

## ⚙️ 配置说明

### AI 服务配置

#### 阿里云通义千问（默认）
```
API Key: 你的阿里云 API Key
Base URL: https://dashscope.aliyuncs.com/compatible-mode/v1
```

#### OpenAI
```
API Key: sk-...
Base URL: https://api.openai.com/v1
```

#### 其他兼容 OpenAI API 的服务
只需配置相应的 API Key 和 Base URL 即可。

### 存储路径配置

支持以下格式：
- 波浪号路径：`~/open-meeting-mind/recordings`
- 绝对路径：`/Users/username/Documents/recordings`

## 🐳 Docker 部署

项目包含完整的 Docker 支持，包括：
- Python 3 + Whisper
- FFmpeg
- Node.js 20
- 自动数据库迁移

```bash
# 构建并启动
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

## 🔧 故障排除

### Whisper 转写失败

**问题**：转写时提示找不到 Whisper 或 FFmpeg

**解决方法**：
```bash
# 重新安装 Whisper
python3 -m pip install --user --upgrade openai-whisper

# 检查 FFmpeg（应该通过 npm 自动安装）
ls node_modules/@ffmpeg-installer/
```

### 文件无法打开

**问题**：点击转写文件或总结文件时显示 404

**解决方法**：
1. 检查设置中的存储路径是否正确
2. 确保存储路径目录存在且有写入权限
3. 查看服务器日志了解详细错误信息

### 录音无声音

**问题**：录音完成但播放无声音

**解决方法**：
1. 检查浏览器是否允许麦克风权限
2. 确认系统麦克风设置正确
3. 尝试使用其他浏览器（推荐 Chrome 或 Edge）

### 长时间录音限制

**录音时长**：
- 理论上支持任意时长
- 建议单次录音不超过 2 小时
- 长时间录音可能导致浏览器内存不足

**转写时长**：
- 支持最长 3 小时音频转写
- 转写时间约为音频时长的 20-30%（例如 1 小时音频需要 12-18 分钟）
- 使用 base 模型，准确率较高但速度较慢
- 建议在转写长音频时不要关闭浏览器窗口

## 📝 开发路线图

- [x] 基础录音功能
- [x] 本地 Whisper 转写
- [x] AI 智能总结
- [x] 文件管理
- [x] 设置页面
- [x] Apple 风格 UI
- [x] Docker 支持
- [ ] 多语言支持
- [ ] 会议分享功能
- [ ] 实时转写
- [ ] 说话人识别

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

- [OpenAI Whisper](https://github.com/openai/whisper) - 语音识别模型
- [Next.js](https://nextjs.org/) - React 框架
- [Prisma](https://www.prisma.io/) - 数据库 ORM
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架
