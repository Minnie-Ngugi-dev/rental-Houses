import { useNotifications, useMarkRead, useMarkAllRead } from '../../hooks/useNotifications.js'
import { Button, EmptyState, LoadingScreen } from '../../components/common/index.jsx'
import { timeAgo } from '../../utils/index.js'

const NOTIF_ICONS = {
  request_response: '💬', property_inquiry: '🏠', verification_approved: '✅',
  verification_rejected: '❌', listing_approved: '🎉', listing_rejected: '⛔',
  new_review: '⭐', account_suspended: '🚫', property_saved: '♥', request_matched: '🎯', system: 'ℹ️',
}

export default function TenantNotifications() {
  const { data, isLoading } = useNotifications({ limit: 50 })
  const markRead = useMarkRead()
  const markAll = useMarkAllRead()
  const notifications = data?.notifications || []
  const unread = data?.unreadCount || 0

  if (isLoading) return <LoadingScreen message="Loading notifications..." />

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-heading">Notifications</h1>
          {unread > 0 && <p className="text-sm text-gray-500">{unread} unread</p>}
        </div>
        {unread > 0 && <Button variant="ghost" size="sm" onClick={() => markAll.mutate()}>Mark all read</Button>}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon="🔔" title="No notifications yet" description="You'll see updates about your requests and saved properties here." />
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n._id}
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${n.isRead ? 'bg-white border-gray-100' : 'bg-blue-50 border-blue-100'}`}
              onClick={() => !n.isRead && markRead.mutate(n._id)}>
              <span className="text-xl flex-shrink-0 mt-0.5">{NOTIF_ICONS[n.type] || '🔔'}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={`text-sm font-medium ${n.isRead ? 'text-gray-700' : 'text-gray-900'}`}>{n.title}</p>
                  {!n.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{n.body}</p>
                <p className="text-xs text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
