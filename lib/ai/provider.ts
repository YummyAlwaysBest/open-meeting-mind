export interface AIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface AIResponse {
  content: string
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

export interface AIProviderConfig {
  provider: 'openai' | 'anthropic' | 'ollama' | 'alibaba'
  apiKey?: string
  baseURL?: string
  model: string
}

export abstract class AIProvider {
  protected config: AIProviderConfig

  constructor(config: AIProviderConfig) {
    this.config = config
  }

  abstract chat(messages: AIMessage[]): Promise<AIResponse>
  abstract transcribe(audioBlob: Blob): Promise<string>
}
