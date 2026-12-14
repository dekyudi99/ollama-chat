import { MessageSquarePlus, PanelLeftClose, SlidersHorizontal, Sparkles, Trash2 } from 'lucide-react'
import type { Chat } from '../types/chat'

type SidebarProps = {
  chats: Chat[]
  activeChatId: string | null
  onNewChat: () => void
  onSelectChat: (chat: Chat) => void
  onRemoveChat: (chatId: string) => void
  onClose: () => void
  onOpenPreferences: () => void
  preferencesDisabled: boolean
}

export function Sidebar({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  onRemoveChat,
  onClose,
  onOpenPreferences,
  preferencesDisabled,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <a className="brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark"><Sparkles size={18} /></span>
          <span>ollama<span className="brand-light">.chat</span></span>
        </a>
        <button className="icon-button sidebar-close" aria-label="Tutup sidebar" onClick={onClose}>
          <PanelLeftClose size={18} />
        </button>
      </div>

      <button className="new-chat-button" onClick={onNewChat}>
        <MessageSquarePlus size={17} />
        <span>Percakapan baru</span>
      </button>

      <div className="history-label">RIWAYAT</div>
      <div className="chat-list">
        {chats.length === 0 ? (
          <p className="empty-history">Percakapanmu akan muncul di sini.</p>
        ) : chats.map((chat) => (
          <div className={`chat-item ${activeChatId === chat.id ? 'active' : ''}`} key={chat.id}>
            <button className="chat-select" onClick={() => onSelectChat(chat)}>
              <span className="chat-item-title">{chat.title}</span>
              <span className="chat-item-model">{chat.model}</span>
            </button>
            <button
              className="icon-button delete-chat"
              aria-label={`Hapus ${chat.title}`}
              onClick={() => onRemoveChat(chat.id)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="sidebar-bottom">
        <button
          className="sidebar-preferences-button"
          type="button"
          onClick={onOpenPreferences}
          disabled={preferencesDisabled}
        >
          <SlidersHorizontal size={15} />
          <span>Preferensi model</span>
        </button>
        <div className="local-badge"><span className="status-dot" /> Berjalan lokal</div>
        <div className="sidebar-caption">Privat. Milikmu. Didukung Ollama.</div>
      </div>
    </aside>
  )
}
