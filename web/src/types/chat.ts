export type Model = {
  name: string
  size: number
}

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  thinking?: string
}

export type ModelOptions = {
  temperature: number
  top_p: number
  top_k: number
  repeat_penalty: number
  num_ctx: number
}

export type Chat = {
  id: string
  title: string
  model: string
  messages: ChatMessage[]
  systemPrompt?: string
  options?: Partial<ModelOptions>
  updatedAt: number
}
