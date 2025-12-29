import { AIProvider, AIMessage, AIResponse } from './provider'

export class OpenAIProvider extends AIProvider {
  async chat(messages: AIMessage[]): Promise<AIResponse> {
    const response = await fetch(`${this.config.baseURL || 'https://api.openai.com/v1'}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        messages,
      }),
    })

    const data = await response.json()
    return {
      content: data.choices[0].message.content,
      usage: {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens,
      },
    }
  }

  async transcribe(audioBlob: Blob): Promise<string> {
    const formData = new FormData()
    formData.append('file', audioBlob, 'audio.webm')
    formData.append('model', 'whisper-1')

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 60000) // 60秒超时

    try {
      const response = await fetch(`${this.config.baseURL || 'https://api.openai.com/v1'}/audio/transcriptions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
        body: formData,
        signal: controller.signal,
      })

      clearTimeout(timeout)

      if (!response.ok) {
        const error = await response.text()
        throw new Error(`转写失败: ${response.status} ${error}`)
      }

      const data = await response.json()
      return data.text
    } catch (error: any) {
      clearTimeout(timeout)
      if (error.name === 'AbortError') {
        throw new Error('转写超时，请尝试录制更短的音频或使用测试模式')
      }
      throw error
    }
  }
}
