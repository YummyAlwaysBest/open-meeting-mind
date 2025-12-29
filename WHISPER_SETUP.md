# Whisper.cpp 本地安装指南

## 方式 1：使用 Homebrew（推荐，macOS）

### 1. 安装 Homebrew（如果还没有）
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### 2. 安装 whisper.cpp
```bash
brew install whisper-cpp
```

### 3. 下载 base 模型
```bash
# 创建模型目录
mkdir -p ~/.whisper-models

# 下载 base 模型
cd ~/.whisper-models
curl -L https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin -o ggml-base.bin
```

### 4. 验证安装
```bash
whisper-cpp --help
```

## 方式 2：手动编译（所有平台）

### 1. 克隆仓库
```bash
cd ~/
git clone https://github.com/ggerganov/whisper.cpp.git
cd whisper.cpp
```

### 2. 编译
```bash
make
```

### 3. 下载模型
```bash
bash ./models/download-ggml-model.sh base
```

### 4. 创建软链接（可选，方便使用）
```bash
sudo ln -s ~/whisper.cpp/main /usr/local/bin/whisper-cpp
```

### 5. 验证安装
```bash
./main --help
```

## 方式 3：使用预编译二进制文件

### 1. 下载
访问 https://github.com/ggerganov/whisper.cpp/releases
下载适合您系统的预编译版本

### 2. 解压并移动
```bash
unzip whisper-cpp-*.zip
sudo mv whisper-cpp /usr/local/bin/
```

### 3. 下载模型
```bash
mkdir -p ~/.whisper-models
cd ~/.whisper-models
curl -L https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin -o ggml-base.bin
```

## 配置项目使用 whisper.cpp

### 如果使用方式 1（Homebrew）
代码已配置好，直接使用 `whisper-cpp` 命令

### 如果使用方式 2（手动编译）
修改 `app/actions/transcribe.ts` 第 30 行：
```typescript
const command = `~/whisper.cpp/main -m ~/.whisper-models/ggml-base.bin -f "${meeting.audioPath}" -otxt -of "${transcriptPath.replace('.txt', '')}"`
```

### 如果使用方式 3（预编译）
确保 `whisper-cpp` 在系统 PATH 中，或使用完整路径

## 测试转写功能

### 1. 启动服务器
```bash
npm run dev
```

### 2. 访问应用
```
http://localhost:3000
```

### 3. 录制音频并转写
- 输入标题，点击"开始录音"
- 录制几秒钟音频
- 点击"结束录音"
- 在列表中点击"转写"按钮
- 等待转写完成

## 故障排除

### 问题 1：找不到 whisper-cpp 命令
**解决方法：**
```bash
# 检查是否在 PATH 中
which whisper-cpp

# 如果没有，添加到 PATH 或使用完整路径
```

### 问题 2：找不到模型文件
**解决方法：**
```bash
# 确保模型已下载
ls ~/.whisper-models/ggml-base.bin

# 如果没有，重新下载
curl -L https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin -o ~/.whisper-models/ggml-base.bin
```

### 问题 3：权限错误
**解决方法：**
```bash
# 给予执行权限
chmod +x /usr/local/bin/whisper-cpp
```

### 问题 4：转写失败
**检查日志：**
- 查看服务器控制台输出
- 检查 `~/open-meeting-mind/recordings/` 目录权限
- 确认音频文件存在且格式正确

## 模型选择

| 模型 | 大小 | 内存 | 速度 | 准确度 |
|------|------|------|------|--------|
| tiny | 75 MB | ~390 MB | 最快 | 较低 |
| base | 142 MB | ~500 MB | 快 | 良好 |
| small | 466 MB | ~1.0 GB | 中等 | 很好 |
| medium | 1.5 GB | ~2.6 GB | 慢 | 优秀 |
| large | 2.9 GB | ~4.7 GB | 最慢 | 最佳 |

**推荐：** base 模型（速度和准确度的良好平衡）

## 性能优化

### 使用 GPU 加速（可选）
如果有 NVIDIA GPU：
```bash
# 编译时启用 CUDA
make WHISPER_CUDA=1
```

如果有 Apple Silicon（M1/M2）：
```bash
# 编译时启用 Metal
make WHISPER_METAL=1
```

## 完成！

安装完成后，重启服务器，转写功能即可使用。
