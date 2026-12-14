import { useEffect, useRef, useState } from 'react'
import { ChatComposer } from './components/ChatComposer'
import { ChatMessages } from './components/ChatMessages'
import { PreferencesPanel } from './components/PreferencesPanel'
import { Sidebar } from './components/Sidebar'
import { WelcomeScreen } from './components/WelcomeScreen'
import { useChatHistory } from './hooks/useChatHistory'
import { fetchOllamaModels, streamOllamaChat, type ChatReply } from './lib/ollama'
import {
  DEFAULT_MODEL_OPTIONS,
  DEFAULT_SYSTEM_PROMPT,
  readDefaultModelOptions,
  readDefaultSystemPrompt,
  saveDefaultModelOptions,
  saveDefaultSystemPrompt,
} from './lib/preferencesStorage'
import type { Chat, ChatMessage, Model, ModelOptions } from './types/chat'
import './App.css'
import 'highlight.js/styles/github-dark.css'

function makeId() {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function App() {
  const history = useChatHistory()
  const [models, setModels] = useState<Model[]>([])
  const [selectedModel, setSelectedModel] = useState('')
  const [input, setInput] = useState('')
  const [loadingModels, setLoadingModels] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [preferencesOpen, setPreferencesOpen] = useState(false)
  const [systemPrompt, setSystemPrompt] = useState(readDefaultSystemPrompt)
  const [modelOptions, setModelOptions] = useState<ModelOptions>(readDefaultModelOptions)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchOllamaModels(controller.signal)
      .then((available) => {
        setModels(available)
        setSelectedModel((current) => current || available[0]?.name || '')
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name === 'AbortError') return
        setError('Tidak dapat terhubung ke Ollama. Pastikan server Ollama sudah berjalan.')
      })
      .finally(() => setLoadingModels(false))

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (history.activeChat) {
      setSystemPrompt(history.activeChat.systemPrompt ?? readDefaultSystemPrompt())
      setModelOptions({ ...readDefaultModelOptions(), ...history.activeChat.options })
    } else {
      setSystemPrompt(readDefaultSystemPrompt())
      setModelOptions(readDefaultModelOptions())
    }
  }, [history.activeChatId])

  function startNewChat() {
    history.setActiveChatId(null)
    setInput('')
    setError('')
    setSystemPrompt(readDefaultSystemPrompt())
    setModelOptions(readDefaultModelOptions())
    textareaRef.current?.focus()
  }

  function selectChat(chat: Chat) {
    history.setActiveChatId(chat.id)
    setSelectedModel(
      models.some((model) => model.name === chat.model) ? chat.model : models[0]?.name ?? '',
    )
    setSystemPrompt(chat.systemPrompt ?? readDefaultSystemPrompt())
    setModelOptions({ ...readDefaultModelOptions(), ...chat.options })
    setError('')
  }

  function selectModel(model: string) {
    setSelectedModel(model)
    if (history.activeChat) history.updateChat(history.activeChat.id, { model })
  }

  function changeSystemPrompt(value: string) {
    setSystemPrompt(value)
    if (history.activeChat) {
      history.updateChat(history.activeChat.id, { systemPrompt: value })
    }
  }

  function changeModelOptions(options: ModelOptions) {
    setModelOptions(options)
    if (history.activeChat) {
      history.updateChat(history.activeChat.id, { options })
    }
  }

  function resetPreferences() {
    setSystemPrompt(DEFAULT_SYSTEM_PROMPT)
    setModelOptions(DEFAULT_MODEL_OPTIONS)
    if (history.activeChat) {
      history.updateChat(history.activeChat.id, {
        systemPrompt: DEFAULT_SYSTEM_PROMPT,
        options: DEFAULT_MODEL_OPTIONS,
      })
    }
  }

  function savePreferencesAsDefaults() {
    saveDefaultSystemPrompt(systemPrompt)
    saveDefaultModelOptions(modelOptions)
  }

  async function sendMessage() {
    const prompt = input.trim()
    if (!prompt || sending) return
    if (!selectedModel) {
      setError('Belum ada model yang tersedia. Jalankan atau unduh model di Ollama terlebih dahulu.')
      return
    }

    const chatId = history.activeChat?.id ?? makeId()
    const userMessage: ChatMessage = { id: makeId(), role: 'user', content: prompt }
    const assistantMessage: ChatMessage = { id: makeId(), role: 'assistant', content: '' }
    const currentChat: Chat = history.activeChat ?? {
      id: chatId,
      title: prompt.slice(0, 48) + (prompt.length > 48 ? '…' : ''),
      model: selectedModel,
      messages: [],
      systemPrompt,
      options: modelOptions,
      updatedAt: Date.now(),
    }
    const baseMessages = [...currentChat.messages, userMessage, assistantMessage]
    const requestMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      ...(systemPrompt.trim()
        ? [{ role: 'system' as const, content: systemPrompt.trim() }]
        : []),
      ...[...currentChat.messages, userMessage].map(({ role, content }) => ({ role, content })),
    ]

    if (!history.activeChat) {
      history.setActiveChatId(chatId)
      history.addChat({ ...currentChat, messages: baseMessages, updatedAt: Date.now() })
    } else {
      history.updateChat(chatId, { messages: baseMessages, updatedAt: Date.now() })
    }

    setInput('')
    setError('')
    setSending(true)
    const controller = new AbortController()
    abortRef.current = controller
    let latestReply: ChatReply = { content: '', thinking: '' }

    try {
      const reply = await streamOllamaChat(
        selectedModel,
        requestMessages,
        controller.signal,
        (update) => {
          latestReply = update
          history.updateChat(chatId, {
            messages: baseMessages.map((message) =>
              message.id === assistantMessage.id
                ? { ...message, content: update.content, thinking: update.thinking || undefined }
                : message,
            ),
            updatedAt: Date.now(),
          })
        },
        modelOptions,
      )

      if (!reply.content && !reply.thinking) {
        history.updateChat(chatId, {
          messages: baseMessages.filter((message) => message.id !== assistantMessage.id),
        })
      }
    } catch (cause) {
      if (cause instanceof Error && cause.name === 'AbortError') {
        if (!latestReply.content && !latestReply.thinking) {
          history.updateChat(chatId, {
            messages: baseMessages.filter((message) => message.id !== assistantMessage.id),
          })
        }
      } else {
        const detail = cause instanceof Error ? cause.message : 'Terjadi kesalahan yang tidak diketahui.'
        setError(`Gagal mendapatkan jawaban: ${detail}`)
        history.updateChat(chatId, {
          messages: baseMessages.map((message) =>
            message.id === assistantMessage.id
              ? {
                  ...message,
                  content: latestReply.content || `Maaf, terjadi kesalahan: ${detail}`,
                  thinking: latestReply.thinking || undefined,
                }
              : message,
          ),
        })
      }
    } finally {
      abortRef.current = null
      setSending(false)
    }
  }

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <Sidebar
          chats={history.chats}
          activeChatId={history.activeChatId}
          onNewChat={startNewChat}
          onSelectChat={selectChat}
          onRemoveChat={history.removeChat}
          onClose={() => setSidebarOpen(false)}
          onOpenPreferences={() => setPreferencesOpen(true)}
          preferencesDisabled={sending}
        />
      )}

      <main className="main-panel">
        <section className={`conversation ${history.activeChat ? 'has-messages' : 'welcome'}`}>
          {history.activeChat ? (
            <ChatMessages
              messages={history.activeChat.messages}
              sending={sending}
              onCopyError={setError}
            />
          ) : (
            <WelcomeScreen
              onPrompt={(prompt) => {
                setInput(prompt)
                textareaRef.current?.focus()
              }}
            />
          )}
        </section>

        <ChatComposer
          input={input}
          textareaRef={textareaRef}
          models={models}
          selectedModel={selectedModel}
          loadingModels={loadingModels}
          sending={sending}
          error={error}
          sidebarOpen={sidebarOpen}
          onInputChange={setInput}
          onSend={() => void sendMessage()}
          onStop={() => abortRef.current?.abort()}
          onSelectModel={selectModel}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <PreferencesPanel
          open={preferencesOpen}
          systemPrompt={systemPrompt}
          options={modelOptions}
          onClose={() => setPreferencesOpen(false)}
          onSystemPromptChange={changeSystemPrompt}
          onOptionsChange={changeModelOptions}
          onReset={resetPreferences}
          onSaveDefaults={savePreferencesAsDefaults}
        />
      </main>
    </div>
  )
}

export default App
