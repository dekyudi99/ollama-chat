import type { Chat } from '../types/chat'

const STORAGE_KEY = 'ollama-ui-chats'
const ACTIVE_CHAT_KEY = 'ollama-ui-active-chat'

export function readChats(): Chat[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? (parsed as Chat[]) : []
  } catch (cause) {
    console.error('Gagal memuat riwayat chat dari penyimpanan browser.', cause)
    return []
  }
}

export function readActiveChatId(chats: Chat[]): string | null {
  try {
    const savedId = localStorage.getItem(ACTIVE_CHAT_KEY)
    if (savedId && chats.some((chat) => chat.id === savedId)) return savedId
  } catch (cause) {
    console.error('Gagal memuat chat aktif dari penyimpanan browser.', cause)
  }
  return chats[0]?.id ?? null
}

export function saveChatHistory(chats: Chat[], activeChatId: string | null) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chats))
  localStorage.setItem(ACTIVE_CHAT_KEY, activeChatId ?? '')
}
