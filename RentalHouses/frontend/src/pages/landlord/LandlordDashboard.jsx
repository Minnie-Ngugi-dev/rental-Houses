import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore.js'
import { useMyListings } from '../../hooks/useProperties.js'
import { Button, Badge, EmptyState } from '../../components/common/index.jsx'
import { formatKES, timeAgo } from '../../utils/index.js'

export default function LandlordDashboard() {
  const user = useAuthStore(s => s.user)
  const { data } = useMyListings({ limit: 5 })
  const listings = data?.properties || []
  const total = data?.pagination?.total || 0

  return (
    <div className="p-6 max-w-5xl">
      <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl p-6 text-white mb-6">
        <h1 className="text-xl font-bold font-heading">Welcome, {user?.firstName}! 🏘️</h1>
        <p className="text-emerald-100 text-sm mt-1">Manage your property listings and connect with tenants.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[['🏘️', total, 'Total Listings', '/my-listings'],['👁', listings.reduce((s,p) => s+(p.viewCount||0),0), 'Total Views', '/my-listings'],['💬', listings.reduce((s,p) => s+(p.inquiryCount||0),0), 'Inquiries', '/my-listings'],['✅', listings.filter(p => p.status === 'vacant').length, 'Vacancies', '/my-listings']].map(([icon, n, label, to]) => (
          <Link key={label} to={to} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-all">
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-2xl font-bold text-gray-900">{n}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">My Listings</h3>
          <Link to="/listings/create"><Button size="sm">+ Add Property</Button></Link>
        </div>
        {listings.length === 0 ? (
          <EmptyState icon="🏘️" title="No listings yet" description="Add your first property to start attracting tenants."
            action={<Link to="/listings/create"><Button>Add Property →</Button></Link>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                {['Property','Price','Status','Moderation','Views','Actions'].map(h => <th key={h} className="pb-2 pr-4 font-medium whitespace-nowrap">{h}</th>)}
              </tr></thead>
              <tbody>
                {listings.map(p => (
                  <tr key={p._id} className="border-b border-gray-50 last:border-0">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-gray-900 text-xs line-clamp-1 max-w-36">{p.title}</p>
                      <p className="text-xs text-gray-400">{p.location?.town}</p>
                    </td>
                    <td className="py-3 pr-4 text-blue-600 font-medium whitespace-nowrap">{formatKES(p.price?.amount)}</td>
                    <td className="py-3 pr-4"><Badge variant={p.status === 'vacant' ? 'vacant' : 'occupied'}>{p.status}</Badge></td>
                    <td className="py-3 pr-4"><Badge variant={p.moderationStatus === 'approved' ? 'verified' : p.moderationStatus === 'pending' ? 'pending' : 'danger'}>{p.moderationStatus}</Badge></td>
                    <td className="py-3 pr-4 text-gray-500">{p.viewCount || 0}</td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        <Link to={`/listings/${p._id}/edit`}><Button size="xs" variant="ghost">✏️</Button></Link>
                        <Link to={`/properties/${p._id}`}><Button size="xs" variant="ghost">👁</Button></Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
