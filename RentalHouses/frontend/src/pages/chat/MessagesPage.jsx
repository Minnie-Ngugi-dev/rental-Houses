import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useChatStore } from '../../store/chatStore.js'
import { chatService } from '../../services/chat.service.js'
import { useAuthStore } from '../../store/authStore.js'
import ChatWindow from '../../components/chat/ChatWindow.jsx'
import { EmptyState, Badge, LoadingScreen } from '../../components/common/index.jsx'

function ConversationItem({ conv, isActive, onClick }) {
  const user = useAuthStore(s => s.user)
  const other = conv.participants?.find(p => p._id !== user?._id && p._id?.toString() !== user?._id?.toString())
  const unread = conv.unreadCount || 0
  const lastMsg = conv.lastMessage

  return (
    <button onClick={() => onClick(conv, other)}
      className={`w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition-colors cursor-pointer border-b border-gray-50 ${isActive ? 'bg-blue-50 border-l-2 border-l-blue-500' : ''}`}>
      <div className="relative flex-shrink-0">
        <div className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-600">
          {other?.firstName?.[0]}{other?.lastName?.[0]}
        </div>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{unread}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-0.5">
          <p className={`text-sm truncate ${unread > 0 ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
            {other?.firstName} {other?.lastName}
          </p>
          <span className="text-xs text-gray-400 flex-shrink-0 ml-1">
            {lastMsg ? new Date(conv.lastActivity).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' }) : ''}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {conv.property && <span className="text-xs text-blue-500 truncate max-w-24">🏠 {conv.property?.title}</span>}
          {lastMsg && <p className={`text-xs truncate flex-1 ${unread > 0 ? 'text-gray-700' : 'text-gray-400'}`}>{lastMsg.content}</p>}
        </div>
      </div>
    </button>
  )
}

export default function MessagesPage() {
  const user = useAuthStore(s => s.user)
  const qc = useQueryClient()
  const [searchParams] = useSearchParams()
  const { setConversations, connectSocket, joinConversation } = useChatStore()
  const [activeConv, setActiveConv] = useState(null)
  const [activeOtherUser, setActiveOtherUser] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: chatService.getConversations,
    select: r => r.data.conversations,
    refetchInterval: 30000,
  })

  const createConv = useMutation({
    mutationFn: chatService.getOrCreate,
    onSuccess: (res) => {
      qc.invalidateQueries(['conversations'])
      const conv = res.data.conversation
      const other = conv.participants?.find(p => p._id !== user?._id)
      setActiveConv(conv)
      setActiveOtherUser(other)
    },
  })

  useEffect(() => {
    if (data) setConversations(data)
  }, [data])

  // Connect socket on mount
  useEffect(() => {
    const token = localStorage.getItem('nyumba-auth')
      ? JSON.parse(localStorage.getItem('nyumba-auth'))?.state?.token
      : null
    if (token) connectSocket(token)
  }, [])

  // Auto-open conversation from URL param
  useEffect(() => {
    const participantId = searchParams.get('with')
    const propertyId = searchParams.get('property')
    if (participantId && data !== undefined) {
      const existing = data?.find(c =>
        c.participants?.some(p => (p._id || p) === participantId) &&
        (!propertyId || c.property?._id === propertyId || c.property === propertyId)
      )
      if (existing) {
        const other = existing.participants?.find(p => p._id !== user?._id)
        setActiveConv(existing)
        setActiveOtherUser(other)
      } else {
        createConv.mutate({ participantId, propertyId: propertyId || undefined })
      }
    }
  }, [searchParams, data])

  const handleSelectConv = (conv, other) => {
    setActiveConv(conv)
    setActiveOtherUser(other)
    joinConversation(conv._id)
  }

  if (isLoading) return <LoadingScreen message="Loading messages..." />

  const conversations = data || []

  return (
    <div className="flex h-[calc(100vh-56px)] overflow-hidden">
      {/* Sidebar — conversation list */}
      <div className={`${activeConv ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 border-r border-gray-200 bg-white flex-shrink-0`}>
        <div className="px-4 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 font-heading">Messages</h2>
          <p className="text-xs text-gray-500">{conversations.length} conversation{conversations.length !== 1 ? 's' : ''}</p>
        </div>

        {conversations.length === 0 ? (
          <EmptyState icon="💬" title="No messages yet"
            description="Start a conversation by contacting a landlord or agent from a property listing." />
        ) : (
          <div className="flex-1 overflow-y-auto">
            {conversations.map(c => (
              <ConversationItem key={c._id} conv={c}
                isActive={activeConv?._id === c._id}
                onClick={handleSelectConv} />
            ))}
          </div>
        )}
      </div>

      {/* Chat window */}
      <div className={`${activeConv ? 'flex' : 'hidden md:flex'} flex-1 flex-col`}>
        {activeConv ? (
          <ChatWindow
            conversationId={activeConv._id}
            otherUser={activeOtherUser}
            property={activeConv.property}
            onClose={() => setActiveConv(null)}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="text-5xl mb-4">💬</div>
              <h3 className="text-lg font-semibold text-gray-900 font-heading">Select a conversation</h3>
              <p className="text-sm text-gray-500 mt-1">Choose from your conversations on the left</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
