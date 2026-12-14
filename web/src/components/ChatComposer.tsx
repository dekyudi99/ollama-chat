import type { RefObject } from 'react'
import { ArrowUp, Menu, Square } from 'lucide-react'
import { ModelPicker } from './ModelPicker'
import type { Model } from '../types/chat'

type ChatComposerProps = {
  input: string
  textareaRef: RefObject<HTMLTextAreaElement | null>
  models: Model[]
  selectedModel: string
  loadingModels: boolean
  sending: boolean
  error: string
  sidebarOpen: boolean
  onInputChange: (value: string) => void
  onSend: () => void
  onStop: () => void
  onSelectModel: (model: string) => void
  onOpenSidebar: () => void
}

export function ChatComposer({
  input,
  textareaRef,
  models,
  selectedModel,
  loadingModels,
  sending,
  error,
  sidebarOpen,
  onInputChange,
  onSend,
  onStop,
  onSelectModel,
  onOpenSidebar,
}: ChatComposerProps) {
  return (
    <footer className="composer-area">
      {error && <div className="error-banner" role="alert">{error}</div>}
      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault()
          onSend()
        }}
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              onSend()
            }
          }}
          placeholder="Kirim pesan ke Ollama..."
          rows={1}
          aria-label="Tulis pesan"
        />
        <div className="composer-bottom">
          <div className="composer-tools">
            {!sidebarOpen && (
              <button className="icon-button menu-button" type="button" aria-label="Buka sidebar" onClick={onOpenSidebar}>
                <Menu size={17} />
              </button>
            )}
            <ModelPicker
              models={models}
              selectedModel={selectedModel}
              loading={loadingModels}
              disabled={loadingModels || models.length === 0 || sending}
              onSelect={onSelectModel}
            />
            <span className="composer-hint">Shift + Enter untuk baris baru</span>
          </div>
          {sending ? (
            <button className="send-button stop-button" type="button" onClick={onStop} aria-label="Hentikan jawaban">
              <Square size={14} fill="currentColor" />
            </button>
          ) : (
            <button className="send-button" type="submit" disabled={!input.trim() || !selectedModel} aria-label="Kirim pesan">
              <ArrowUp size={18} />
            </button>
          )}
        </div>
      </form>
      <div className="disclaimer">Ollama dapat membuat kesalahan. Periksa kembali informasi penting.</div>
    </footer>
  )
}
