import type { Model } from '../types/chat'

type OllamaChunk = {
  message?: {
    content?: string
    thinking?: string
  }
  error?: string
}

export type ChatReply = {
  content: string
  thinking: string
}

function splitThinking(content: string) {
  const start = content.indexOf('<think>')
  if (start < 0) return { content, thinking: '' }

  const thinkingStart = start + '<think>'.length
  const end = content.indexOf('</think>', thinkingStart)
  if (end < 0) {
    return { content: content.slice(0, start), thinking: content.slice(thinkingStart) }
  }

  return {
    content: content.slice(0, start) + content.slice(end + '</think>'.length),
    thinking: content.slice(thinkingStart, end),
  }
}

export async function fetchOllamaModels(signal: AbortSignal): Promise<Model[]> {
  const response = await fetch('/ollama/api/tags', { signal })
  if (!response.ok) throw new Error(`Ollama merespons ${response.status}`)
  const data = (await response.json()) as { models?: Model[] }
  return data.models ?? []
}

export async function streamOllamaChat(
  model: string,
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  signal: AbortSignal,
  onUpdate: (reply: ChatReply) => void,
  options?: Record<string, number>,
): Promise<ChatReply> {
  const response = await fetch('/ollama/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      ...(options ? { options } : {}),
    }),
    signal,
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(detail || `Ollama merespons ${response.status}`)
  }
  if (!response.body) throw new Error('Ollama tidak mengirimkan stream jawaban.')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let content = ''
  let thinking = ''

  function consumeLine(line: string) {
    if (!line.trim()) return
    const chunk = JSON.parse(line) as OllamaChunk
    if (chunk.error) throw new Error(chunk.error)

    content += chunk.message?.content ?? ''
    thinking += chunk.message?.thinking ?? ''
    const parsed = splitThinking(content)
    const reply = {
      content: parsed.content,
      thinking: [thinking, parsed.thinking].filter(Boolean).join('\n'),
    }
    onUpdate(reply)
  }

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) consumeLine(line)
  }

  buffer += decoder.decode()
  consumeLine(buffer)
  const parsed = splitThinking(content)
  return {
    content: parsed.content,
    thinking: [thinking, parsed.thinking].filter(Boolean).join('\n'),
  }
}
