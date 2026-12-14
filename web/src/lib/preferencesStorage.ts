import type { ModelOptions } from '../types/chat'

export const DEFAULT_MODEL_OPTIONS: ModelOptions = {
  temperature: 0.7,
  top_p: 0.9,
  top_k: 40,
  repeat_penalty: 1.1,
  num_ctx: 4096,
}

export const DEFAULT_SYSTEM_PROMPT =
  'Anda adalah asisten AI yang membantu, akurat, dan ringkas. Jawab dalam bahasa Indonesia kecuali pengguna meminta bahasa lain.'

const SYSTEM_PROMPT_KEY = 'ollama-ui-default-system-prompt'
const MODEL_OPTIONS_KEY = 'ollama-ui-default-model-options'

export function readDefaultSystemPrompt(): string {
  try {
    return localStorage.getItem(SYSTEM_PROMPT_KEY) ?? DEFAULT_SYSTEM_PROMPT
  } catch {
    return DEFAULT_SYSTEM_PROMPT
  }
}

export function saveDefaultSystemPrompt(systemPrompt: string) {
  localStorage.setItem(SYSTEM_PROMPT_KEY, systemPrompt)
}

export function readDefaultModelOptions(): ModelOptions {
  try {
    const stored = localStorage.getItem(MODEL_OPTIONS_KEY)
    if (!stored) return DEFAULT_MODEL_OPTIONS
    const parsed = JSON.parse(stored) as Partial<ModelOptions>
    return { ...DEFAULT_MODEL_OPTIONS, ...parsed }
  } catch {
    return DEFAULT_MODEL_OPTIONS
  }
}

export function saveDefaultModelOptions(options: ModelOptions) {
  localStorage.setItem(MODEL_OPTIONS_KEY, JSON.stringify(options))
}
