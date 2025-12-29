# Open Meeting Mind - 安装指南

## 快速开始

### 1. 安装依赖

#### 安装 Node.js 依赖
```bash
npm install
```

#### FFmpeg（Whisper 依赖）

FFmpeg 已通过 npm 自动安装（`@ffmpeg-installer/ffmpeg`），无需手动安装。

#### 安装 OpenAI Whisper（用于音频转写）
```bash
python3 -m pip install --user openai-whisper
```

### 2. 配置环境变量

创建 `.env` 文件：
```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的阿里云 API Key：
```
AI_API_KEY=your_alibaba_cloud_api_key_here
```

### 3. 初始化数据库

```bash
npx prisma migrate dev
```

### 4. 启动开发服务器

```bash
npm run dev
```

### 5. 访问应用

打开浏览器访问：http://localhost:3000

## 系统要求

- **Node.js**: 18.0 或更高版本
- **Python**: 3.8 或更高版本
- **FFmpeg**: 通过 npm 自动安装
- **内存**: 至少 2GB 可用内存
- **磁盘空间**: 约 500MB（用于 Whisper 模型）

## 首次使用

1. Whisper base 模型已预先下载在项目的 `models/` 目录中
2. FFmpeg 已通过 npm 自动安装
3. 首次转写时无需下载模型，直接使用本地模型

## 故障排除

### 问题 1：Whisper 命令找不到

**解决方法：**
```bash
# 检查 Python 路径
which python3

# 重新安装 whisper
python3 -m pip install --user --upgrade openai-whisper
```

### 问题 2：FFmpeg 找不到

**说明：** FFmpeg 已通过 npm 自动安装，无需手动安装。如果遇到问题，请确认 `node_modules/@ffmpeg-installer` 目录存在。

### 问题 3：转写失败

**检查：**
1. 确认 Python 3.8+ 已安装
2. 确认 openai-whisper 已正确安装
3. 确认 `node_modules/@ffmpeg-installer` 目录存在
4. 查看服务器控制台的错误信息
5. 确认音频文件存在且格式正确

### 问题 4：总结功能不工作

**检查：**
1. 确认 `.env` 文件中的 API Key 正确
2. 确认阿里云账户有足够的额度
3. 查看服务器控制台的错误信息

## 更多信息

详细使用指南请查看 [V2_GUIDE.md](./V2_GUIDE.md)
