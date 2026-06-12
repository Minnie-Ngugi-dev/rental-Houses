import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore.js'
import { useMyRequests } from '../../hooks/useRequests.js'
import { useFavorites } from '../../hooks/useFavorites.js'
import { useNotifications } from '../../hooks/useNotifications.js'
import { Badge, Button, EmptyState, LoadingScreen } from '../../components/common/index.jsx'
import AISearchBar from '../../components/ai/AISearchBar.jsx'
import RecommendationStrip from '../../components/ai/RecommendationStrip.jsx'
import { formatKES, timeAgo } from '../../utils/index.js'

export default function TenantDashboard() {
  const user = useAuthStore(s => s.user)
  const { data: reqData } = useMyRequests({ limit: 3, status: 'open' })
  const { data: favData } = useFavorites({ limit: 4 })
  const { data: notifData } = useNotifications({ limit: 1 })
  const requests = reqData?.requests || []
  const favorites = favData?.favorites || []
  const unread = notifData?.unreadCount || 0

  return (
    <div className="p-6 max-w-5xl space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
        <h1 className="text-xl font-bold font-heading">Good morning, {user?.firstName}! 👋</h1>
        <p className="text-blue-100 text-sm mt-1">
          {unread > 0 ? `You have ${unread} unread notification${unread > 1 ? 's' : ''}.` : 'Welcome back to Nyumba.'}
        </p>
      </div>

      {/* AI Search */}
      <div>
        <p className="text-xs text-gray-500 mb-2 font-medium">🔍 Quick Search</p>
        <AISearchBar />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          ['♥', favData?.favorites?.length || 0, 'Saved', '/saved'],
          ['📋', reqData?.requests?.length || 0, 'Requests', '/requests'],
          ['💬', '—', 'Messages', '/messages'],
          ['🔔', unread, 'Alerts', '/notifications'],
        ].map(([icon, n, label, to]) => (
          <Link key={label} to={to} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-all">
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-2xl font-bold text-gray-900">{n}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </Link>
        ))}
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Active requests */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Active Requests</h3>
            <Link to="/requests"><Button size="sm">+ New</Button></Link>
          </div>
          {requests.length === 0 ? (
            <EmptyState icon="📋" title="No requests" description="Post what you're looking for and let agents find you."
              action={<Link to="/requests"><Button size="sm" variant="secondary">Post Request</Button></Link>} />
          ) : requests.map(r => (
            <div key={r._id} className="border-b border-gray-50 pb-3 mb-3 last:border-0">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-gray-900 truncate">{r.title}</p>
                <Badge variant="vacant">open</Badge>
              </div>
              <p className="text-xs text-gray-500">{formatKES(r.budget?.min)} – {formatKES(r.budget?.max)}/mo</p>
              <p className="text-xs text-blue-600 font-medium">{r.responses?.length || 0} agent responses</p>
            </div>
          ))}
        </div>

        {/* Saved */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Saved Properties</h3>
            <Link to="/saved" className="text-xs text-blue-500">View all →</Link>
          </div>
          {favorites.length === 0 ? (
            <EmptyState icon="♡" title="None saved" description="Browse and save properties you love."
              action={<Link to="/search"><Button size="sm" variant="secondary">Browse →</Button></Link>} />
          ) : favorites.slice(0,4).map(f => (
            <div key={f._id} className="flex gap-3 border-b border-gray-50 pb-3 mb-3 last:border-0">
              <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center text-2xl flex-shrink-0">🏢</div>
              <div className="min-w-0 flex-1">
                <Link to={`/properties/${f.property?._id}`} className="text-sm font-medium text-gray-900 hover:text-blue-600 truncate block">{f.property?.title}</Link>
                <p className="text-xs text-gray-500">{f.property?.location?.town} · {formatKES(f.property?.price?.amount)}/mo</p>
                <Badge variant={f.property?.status === 'vacant' ? 'vacant' : 'occupied'} className="mt-0.5">{f.property?.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <RecommendationStrip limit={4} />
      </div>
    </div>
  )
}
