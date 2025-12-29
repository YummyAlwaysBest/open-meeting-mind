import { AIProvider, AIProviderConfig } from './provider'
import { OpenAIProvider } from './openai'
import { AnthropicProvider } from './anthropic'
import { OllamaProvider } from './ollama'
import { AlibabaProvider } from './alibaba'

export function createAIProvider(config: AIProviderConfig): AIProvider {
  switch (config.provider) {
    case 'openai':
      return new OpenAIProvider(config)
    case 'anthropic':
      return new AnthropicProvider(config)
    case 'ollama':
      return new OllamaProvider(config)
    case 'alibaba':
      return new AlibabaProvider(config)
    default:
      throw new Error(`Unknown provider: ${config.provider}`)
  }
}

export * from './provider'
