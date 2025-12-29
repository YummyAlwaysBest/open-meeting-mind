import { AIProvider, AIMessage, AIResponse } from './provider'

export class OllamaProvider extends AIProvider {
  async chat(messages: AIMessage[]): Promise<AIResponse> {
    const response = await fetch(`${this.config.baseURL || 'http://localhost:11434'}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.config.model,
        messages,
        stream: false,
      }),
    })

    const data = await response.json()
    return {
      content: data.message.content,
    }
  }

  async transcribe(audioBlob: Blob): Promise<string> {
    throw new Error('Ollama does not support audio transcription')
  }
}
