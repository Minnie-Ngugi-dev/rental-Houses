import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore.js'
import { useRequests } from '../../hooks/useRequests.js'
import { useMyListings } from '../../hooks/useProperties.js'
import { Badge, Button, Alert, EmptyState } from '../../components/common/index.jsx'
import { formatKES, timeAgo } from '../../utils/index.js'

export default function AgentDashboard() {
  const user = useAuthStore(s => s.user)
  const isVerified = user?.agentProfile?.verificationStatus === 'verified'
  const isPending  = user?.agentProfile?.verificationStatus === 'pending'
  const { data: reqData } = useRequests({ limit: 5, status: 'open' })
  const { data: listingData } = useMyListings({ limit: 3 })
  const requests = reqData?.requests || []
  const listings = listingData?.properties || []

  return (
    <div className="p-6 max-w-5xl">
      <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-6 text-white mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold font-heading">Agent Dashboard 👤</h1>
            <p className="text-purple-100 text-sm mt-1">Welcome back, {user?.firstName}!</p>
          </div>
          {isVerified && <Badge variant="verified" className="!text-sm !px-3 !py-1">✓ Verified Agent</Badge>}
        </div>
      </div>

      {!isVerified && !isPending && (
        <Alert variant="warning" className="mb-5">
          <strong>Get more visibility!</strong> Complete your verification to access all tenant requests and display your verified badge.
          <Link to="/verification" className="ml-2 underline font-medium">Apply now →</Link>
        </Alert>
      )}
      {isPending && (
        <Alert variant="info" className="mb-5">
          ⏳ Your verification is under review (usually 1-3 business days).
        </Alert>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[['📋', reqData?.pagination?.total || 0, 'Open Requests', '/marketplace'],['🏘️', listingData?.pagination?.total || 0, 'My Listings', '/my-listings'],['⭐', user?.rating?.average || 0, 'My Rating', '/profile'],['✅', isVerified ? 'Active' : isPending ? 'Pending' : 'Apply', 'Verification', '/verification']].map(([icon,n,label,to]) => (
          <Link key={label} to={to} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-all">
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-xl font-bold text-gray-900">{n}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Latest Tenant Requests</h3>
            <Link to="/marketplace" className="text-xs text-blue-500">View all →</Link>
          </div>
          {requests.length === 0 ? <EmptyState icon="📋" title="No open requests" description="Check back soon." /> : requests.map(r => (
            <div key={r._id} className="border-b border-gray-50 pb-3 mb-3 last:border-0">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-gray-900 truncate flex-1">{r.title}</p>
                <Badge variant="vacant" className="ml-2">open</Badge>
              </div>
              <p className="text-xs text-gray-500">{formatKES(r.budget?.min)}–{formatKES(r.budget?.max)}/mo · {r.preferredLocations?.map(l => l.town || l.county).join(', ')}</p>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-xs text-gray-400">{timeAgo(r.createdAt)}</span>
                <Button size="xs" variant="secondary">Respond →</Button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">My Properties</h3>
            <Link to="/listings/create"><Button size="sm">+ Add</Button></Link>
          </div>
          {listings.length === 0 ? (
            <EmptyState icon="🏘️" title="No listings yet" description="Add properties to respond to requests."
              action={<Link to="/listings/create"><Button size="sm">Add Property →</Button></Link>} />
          ) : listings.map(p => (
            <div key={p._id} className="flex items-center gap-3 border-b border-gray-50 pb-3 mb-3 last:border-0">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-xl flex-shrink-0">🏢</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{p.title}</p>
                <p className="text-xs text-gray-500">{p.location?.town} · {formatKES(p.price?.amount)}/mo</p>
              </div>
              <Badge variant={p.status === 'vacant' ? 'vacant' : 'occupied'}>{p.status}</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
