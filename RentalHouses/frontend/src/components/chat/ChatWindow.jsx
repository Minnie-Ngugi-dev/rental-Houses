import { useState, useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useChatStore } from '../../store/chatStore.js'
import { chatService } from '../../services/chat.service.js'
import { useAuthStore } from '../../store/authStore.js'
import { Badge } from '../common/index.jsx'
import { useDebounce } from '../../hooks/useDebounce.js'

function MessageBubble({ message, isOwn }) {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2`}>
      {!isOwn && (
        <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600 mr-2 flex-shrink-0 self-end">
          {message.sender?.firstName?.[0]}
        </div>
      )}
      <div className="max-w-xs lg:max-w-sm">
        <div className={`px-3.5 py-2.5 rounded-2xl text-sm shadow-sm ${isOwn ? 'bg-blue-500 text-white rounded-br-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'} ${message.isDeleted ? 'italic opacity-50' : ''}`}>
          {message.propertyRef && (
            <div className="bg-white/20 rounded-lg p-2 mb-1.5 text-xs border border-white/30">🏠 {message.propertyRef.title}</div>
          )}
          {message.content}
        </div>
        <div className={`flex items-center gap-1 mt-0.5 ${isOwn ? 'justify-end' : 'justify-start'}`}>
          <span className="text-xs text-gray-400">{new Date(message.createdAt).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}</span>
          {isOwn && <span className="text-xs text-gray-400">{message.isRead ? '✓✓' : '✓'}</span>}
        </div>
      </div>
    </div>
  )
}

export default function ChatWindow({ conversationId, otherUser, property, onClose }) {
  const user = useAuthStore(s => s.user)
  const { messages, setMessages, sendMessage: sendWsMessage, emitTyping, typing, onlineUsers } = useChatStore()
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef(null)
  const convMessages = messages[conversationId] || []
  const isOtherOnline = onlineUsers.has(otherUser?._id)
  const typingNames = typing[conversationId] || []

  useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => chatService.getMessages(conversationId, { limit: 50 }),
    enabled: !!conversationId,
    onSuccess: (res) => setMessages(conversationId, res.data.messages),
  })

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [convMessages.length])

  const [isTyping, setIsTyping] = useState(false)
  const debouncedInput = useDebounce(input, 1500)
  useEffect(() => { if (input && !isTyping) { setIsTyping(true); emitTyping(conversationId, true) } }, [input])
  useEffect(() => { if (isTyping) { setIsTyping(false); emitTyping(conversationId, false) } }, [debouncedInput])

  const handleSend = async () => {
    if (!input.trim() || sending) return
    setSending(true)
    emitTyping(conversationId, false)
    try {
      sendWsMessage(conversationId, input.trim())
      setInput('')
    } catch {
      await chatService.sendMessage(conversationId, { content: input.trim() })
      setInput('')
    } finally { setSending(false) }
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-600">{otherUser?.firstName?.[0]}{otherUser?.lastName?.[0]}</div>
          {isOtherOnline && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />}
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold">{otherUser?.firstName} {otherUser?.lastName}</p>
          <p className="text-xs text-gray-500">{isOtherOnline ? '🟢 Online' : 'Offline'}</p>
        </div>
        {onClose && <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer text-xl">×</button>}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 bg-gray-50">
        {convMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <div className="text-4xl mb-3">💬</div>
            <p className="text-sm text-gray-500">Start the conversation</p>
          </div>
        ) : (
          <>
            {convMessages.map(msg => (
              <MessageBubble key={msg._id} message={msg} isOwn={msg.sender?._id === user?._id || msg.sender === user?._id} />
            ))}
            {typingNames.length > 0 && (
              <div className="flex items-center gap-2 px-1 py-1">
                {[0,1,2].map(i => <div key={i} className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay:`${i*0.15}s`}} />)}
                <span className="text-xs text-gray-400">{typingNames[0]} typing...</span>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="px-4 py-1.5 bg-amber-50 border-t border-amber-100">
        <p className="text-xs text-amber-600">⚠️ Never send money or share bank details via chat.</p>
      </div>

      <div className="flex items-end gap-2 px-3 py-3 border-t border-gray-100 bg-white">
        <textarea value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
          placeholder="Type a message..." rows={1} maxLength={2000}
          className="flex-1 resize-none px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 max-h-24 overflow-y-auto"
          style={{ minHeight: '42px' }} />
        <button onClick={handleSend} disabled={!input.trim() || sending}
          className="w-10 h-10 bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white rounded-xl flex items-center justify-center cursor-pointer transition-all flex-shrink-0">
          {sending ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : '➤'}
        </button>
      </div>
    </div>
  )
}
