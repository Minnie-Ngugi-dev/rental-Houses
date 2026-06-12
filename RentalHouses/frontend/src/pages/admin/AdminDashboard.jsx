import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { adminService } from '../../services/admin.service.js'
import { LoadingScreen, Badge, Button } from '../../components/common/index.jsx'
import { formatKES } from '../../utils/index.js'

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminService.getDashboard,
    select: r => r.data,
  })

  if (isLoading) return <LoadingScreen message="Loading analytics..." />

  const stats = data?.stats || {}
  const roles = data?.usersByRole || {}

  return (
    <div className="p-6 max-w-6xl">
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl p-6 text-white mb-6">
        <h1 className="text-xl font-bold font-heading">Admin Dashboard ⚙️</h1>
        <p className="text-gray-300 text-sm mt-1">Platform health and moderation overview</p>
      </div>

      {/* Alert stats */}
      {(stats.pendingListings > 0 || stats.pendingVerifications > 0 || stats.openReports > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          {stats.pendingListings > 0 && (
            <Link to="/admin/properties" className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 hover:shadow-md transition-all">
              <span className="text-2xl">⏳</span>
              <div><p className="font-bold text-amber-800">{stats.pendingListings} listings</p><p className="text-xs text-amber-600">Pending review</p></div>
            </Link>
          )}
          {stats.pendingVerifications > 0 && (
            <Link to="/admin/verifications" className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4 hover:shadow-md transition-all">
              <span className="text-2xl">🪪</span>
              <div><p className="font-bold text-blue-800">{stats.pendingVerifications} agents</p><p className="text-xs text-blue-600">Awaiting verification</p></div>
            </Link>
          )}
          {stats.openReports > 0 && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
              <span className="text-2xl">🚩</span>
              <div><p className="font-bold text-red-800">{stats.openReports} reports</p><p className="text-xs text-red-600">Open reports</p></div>
            </div>
          )}
        </div>
      )}

      {/* Main stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {[
          ['👥', stats.totalUsers || 0, 'Total Users'],
          ['🏘️', stats.totalProperties || 0, 'Properties'],
          ['📋', stats.activeRequests || 0, 'Active Requests'],
          ['🏠', roles.tenant || 0, 'Tenants'],
          ['🏘️', roles.landlord || 0, 'Landlords'],
          ['👤', roles.agent || 0, 'Agents'],
        ].map(([icon, n, label]) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-xl mb-1">{icon}</div>
            <div className="text-xl font-bold text-gray-900">{Number(n).toLocaleString()}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['/admin/users', '👥', 'Manage Users', 'View, suspend, and manage accounts'],
          ['/admin/properties', '🏘️', 'Moderate Listings', 'Approve or reject property listings'],
          ['/admin/verifications', '✅', 'Verify Agents', 'Review agent verification requests'],
          ['/search', '🔍', 'Browse Platform', 'View platform as a regular user'],
        ].map(([to, icon, title, desc]) => (
          <Link key={to} to={to} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-all">
            <div className="text-3xl mb-2">{icon}</div>
            <h3 className="font-semibold text-gray-900 text-sm mb-1">{title}</h3>
            <p className="text-xs text-gray-500">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
