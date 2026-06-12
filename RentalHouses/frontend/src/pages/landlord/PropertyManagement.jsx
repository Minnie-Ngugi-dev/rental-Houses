import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMyListings, useDeleteProperty, useUpdateStatus } from '../../hooks/useProperties.js'
import { Button, Badge, EmptyState, LoadingScreen, ConfirmDialog, PropertySkeleton } from '../../components/common/index.jsx'
import { formatKES, timeAgo } from '../../utils/index.js'

export default function PropertyManagement() {
  const [statusFilter, setStatusFilter] = useState('')
  const [deleteId, setDeleteId] = useState(null)
  const { data, isLoading } = useMyListings({ status: statusFilter || undefined })
  const deleteProperty = useDeleteProperty()
  const updateStatus = useUpdateStatus()
  const listings = data?.properties || []

  if (isLoading) return <LoadingScreen />

  return (
    <div className="p-6 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-heading">Property Management</h1>
          <p className="text-gray-500 text-sm mt-0.5">{data?.pagination?.total || 0} total listings</p>
        </div>
        <Link to="/listings/create"><Button>+ Add Property</Button></Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {[['', 'All'], ['vacant', '● Vacant'], ['occupied', '○ Occupied'], ['under_maintenance', '🔧 Maintenance']].map(([v, l]) => (
          <button key={v} onClick={() => setStatusFilter(v)}
            className={`px-3 py-1.5 text-sm rounded-lg border cursor-pointer transition-all ${statusFilter === v ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-300 text-gray-600 hover:border-blue-300'}`}>
            {l}
          </button>
        ))}
      </div>

      {listings.length === 0 ? (
        <EmptyState icon="🏘️" title="No listings found" description="Try a different filter or add a new property."
          action={<Link to="/listings/create"><Button>Add Property →</Button></Link>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {listings.map(p => (
            <div key={p._id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-all">
              <div className="relative bg-gradient-to-br from-blue-50 to-sky-100 h-36 flex items-center justify-center text-4xl">
                🏢
                <div className="absolute top-2 left-2 flex gap-1.5">
                  <Badge variant={p.status === 'vacant' ? 'vacant' : 'occupied'}>{p.status}</Badge>
                  <Badge variant={p.moderationStatus === 'approved' ? 'verified' : p.moderationStatus === 'pending' ? 'pending' : 'danger'}>{p.moderationStatus}</Badge>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm text-gray-900 mb-0.5 line-clamp-1">{p.title}</h3>
                <p className="text-xs text-gray-500 mb-2">📍 {p.location?.town}, {p.location?.county}</p>
                <p className="text-blue-600 font-bold">{formatKES(p.price?.amount)}<span className="text-xs text-gray-400 font-normal">/mo</span></p>
                <div className="flex gap-1 text-xs text-gray-500 mt-1">
                  {p.bedrooms > 0 && <span>🛏 {p.bedrooms}</span>}
                  <span>👁 {p.viewCount || 0}</span>
                  <span className="ml-auto text-gray-400">{timeAgo(p.createdAt)}</span>
                </div>
                <div className="flex gap-1.5 mt-3">
                  <Link to={`/listings/${p._id}/edit`} className="flex-1"><Button size="sm" variant="secondary" className="w-full">✏️ Edit</Button></Link>
                  <Button size="sm" variant="ghost"
                    onClick={() => updateStatus.mutate({ id: p._id, status: p.status === 'vacant' ? 'occupied' : 'vacant' })}>
                    {p.status === 'vacant' ? '○' : '●'}
                  </Button>
                  <Button size="sm" variant="ghost" className="!text-red-500 hover:!bg-red-50" onClick={() => setDeleteId(p._id)}>🗑</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={() => { deleteProperty.mutate(deleteId); setDeleteId(null) }}
        title="Delete Property" confirmLabel="Delete" variant="danger" loading={deleteProperty.isPending}
        message="Are you sure you want to delete this property? This action cannot be undone." />
    </div>
  )
}
