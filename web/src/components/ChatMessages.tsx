import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Copy, Sparkles } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import type { ChatMessage } from '../types/chat'

type ChatMessagesProps = {
  messages: ChatMessage[]
  sending: boolean
  onCopyError: (message: string) => void
}

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (node && typeof node === 'object' && 'props' in node) {
    return extractText((node as { props: { children?: ReactNode } }).props.children)
  }
  return ''
}

export function ChatMessages({ messages, sending, onCopyError }: ChatMessagesProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scrollContainer = listRef.current?.parentElement
    scrollContainer?.scrollTo({ top: scrollContainer.scrollHeight, behavior: 'smooth' })
  }, [messages])

  async function copyText(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId(null), 1600)
    } catch {
      onCopyError('Gagal menyalin teks. Periksa izin clipboard browser.')
    }
  }

  function renderMarkdown(content: string, messageId: string) {
    return (
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          pre({ children }) {
            const text = extractText(children)
            const id = `${messageId}-${text.slice(0, 24)}`
            return (
              <div className="code-frame">
                <div className="code-toolbar">
                  <span><span className="code-dot" /> Kode</span>
                  <button className="copy-button" onClick={() => void copyText(id, text)} type="button">
                    {copiedId === id ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === id ? 'Tersalin' : 'Salin'}
                  </button>
                </div>
                <pre>{children}</pre>
              </div>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    )
  }

  return (
    <div className="message-list" ref={listRef}>
      {messages.map((message) => (
        <article className={`message-row ${message.role}`} key={message.id}>
          {message.role === 'assistant' && (
            <div className="assistant-avatar"><Sparkles size={15} /></div>
          )}
          <div className="message-body">
            {message.role === 'user' ? (
              <div className="user-bubble">{message.content}</div>
            ) : (
              <div className="markdown-content">
                {message.thinking && (
                  <details className="reasoning-panel">
                    <summary><Sparkles size={14} /> Proses berpikir <span>Dari model</span></summary>
                    <div className="reasoning-content">{message.thinking}</div>
                  </details>
                )}
                {message.content
                  ? renderMarkdown(message.content, message.id)
                  : sending && !message.thinking && <div className="thinking"><span /><span /><span /></div>}
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}
