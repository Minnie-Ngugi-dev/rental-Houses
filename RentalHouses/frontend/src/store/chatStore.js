import { create } from 'zustand'
import { io } from 'socket.io-client'

export const useChatStore = create((set, get) => ({
  socket: null,
  connected: false,
  conversations: [],
  activeConversationId: null,
  messages: {},        // { conversationId: Message[] }
  typing: {},          // { conversationId: string[] } — user names typing
  onlineUsers: new Set(),

  connectSocket: (token) => {
    if (get().socket?.connected) return

    const socket = io(import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    })

    socket.on('connect', () => set({ connected: true }))
    socket.on('disconnect', () => set({ connected: false }))

    socket.on('new_message', (message) => {
      const { messages, conversations } = get()
      const cid = message.conversationId
      set({
        messages: {
          ...messages,
          [cid]: [...(messages[cid] || []), message],
        },
        conversations: conversations.map(c =>
          c._id === cid ? { ...c, lastMessage: message, lastActivity: message.createdAt } : c
        ).sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity)),
      })
    })

    socket.on('user_typing', ({ userId, name, conversationId }) => {
      const t = { ...get().typing }
      t[conversationId] = [...new Set([...(t[conversationId] || []), name])]
      set({ typing: t })
    })

    socket.on('user_stopped_typing', ({ userId, conversationId }) => {
      const t = { ...get().typing }
      if (t[conversationId]) t[conversationId] = []
      set({ typing: t })
    })

    socket.on('user_online',  ({ userId }) => set(s => ({ onlineUsers: new Set([...s.onlineUsers, userId]) })))
    socket.on('user_offline', ({ userId }) => set(s => { const n = new Set(s.onlineUsers); n.delete(userId); return { onlineUsers: n } }))
    socket.on('messages_read', ({ conversationId, readBy }) => {
      const msgs = get().messages[conversationId] || []
      set({ messages: { ...get().messages, [conversationId]: msgs.map(m => m.sender._id === readBy ? m : { ...m, isRead: true }) } })
    })

    set({ socket })
  },

  disconnectSocket: () => {
    get().socket?.disconnect()
    set({ socket: null, connected: false })
  },

  joinConversation: (conversationId) => {
    get().socket?.emit('join_conversation', conversationId)
    set({ activeConversationId: conversationId })
  },

  sendMessage: (conversationId, content, type = 'text') => {
    get().socket?.emit('send_message', { conversationId, content, type })
  },

  emitTyping: (conversationId, isTyping) => {
    get().socket?.emit(isTyping ? 'typing_start' : 'typing_stop', { conversationId })
  },

  setMessages: (conversationId, messages) => {
    set(s => ({ messages: { ...s.messages, [conversationId]: messages } }))
  },

  addMessage: (conversationId, message) => {
    set(s => ({ messages: { ...s.messages, [conversationId]: [...(s.messages[conversationId] || []), message] } }))
  },

  setConversations: (conversations) => set({ conversations }),
}))
