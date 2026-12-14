import { useEffect, useMemo, useState } from 'react'
import { readActiveChatId, readChats, saveChatHistory } from '../lib/chatHistoryStorage'
import type { Chat } from '../types/chat'

export function useChatHistory() {
  const [chats, setChats] = useState<Chat[]>(readChats)
  const [activeChatId, setActiveChatId] = useState<string | null>(() =>
    readActiveChatId(chats),
  )
  const activeChat = useMemo(
    () => chats.find((chat) => chat.id === activeChatId) ?? null,
    [activeChatId, chats],
  )

  useEffect(() => {
    try {
      saveChatHistory(chats, activeChatId)
    } catch (cause) {
      console.error('Riwayat chat tidak dapat disimpan di penyimpanan browser ini.', cause)
    }
  }, [chats, activeChatId])

  function addChat(chat: Chat) {
    setChats((current) => [chat, ...current])
  }

  function updateChat(chatId: string, changes: Partial<Chat>) {
    setChats((current) =>
      current.map((chat) => (chat.id === chatId ? { ...chat, ...changes } : chat)),
    )
  }

  function removeChat(chatId: string) {
    setChats((current) => current.filter((chat) => chat.id !== chatId))
    setActiveChatId((current) => (current === chatId ? null : current))
  }

  return {
    chats,
    activeChat,
    activeChatId,
    setActiveChatId,
    addChat,
    updateChat,
    removeChat,
  }
}
