import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '../../services/admin.service.js'
import { Button, Badge, Modal, LoadingScreen, EmptyState, Pagination } from '../../components/common/index.jsx'
import { formatKES, timeAgo } from '../../utils/index.js'

export default function PropertyModeration() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [reviewing, setReviewing] = useState(null)
  const [notes, setNotes] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['pending-listings', page],
    queryFn: () => adminService.getPendingListings({ page, limit: 12 }),
    select: r => r.data,
  })

  const moderate = useMutation({
    mutationFn: ({ id, status, notes }) => adminService.moderateListing(id, status, notes),
    onSuccess: () => { qc.invalidateQueries(['pending-listings']); setReviewing(null); setNotes('') },
  })

  const properties = data?.properties || []
  const pagination = data?.pagination

  if (isLoading) return <LoadingScreen />

  return (
    <div className="p-6 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-heading">Property Moderation</h1>
          <p className="text-gray-500 text-sm mt-0.5">{pagination?.total || 0} listings pending review</p>
        </div>
      </div>

      {properties.length === 0 ? (
        <EmptyState icon="✅" title="All caught up!" description="No properties pending review at the moment." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {properties.map(p => (
            <div key={p._id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-all">
              <div className="bg-gradient-to-br from-blue-50 to-sky-100 h-32 flex items-center justify-center text-4xl relative">
                🏢
                <Badge variant="pending" className="absolute top-2 left-2">⏳ Pending</Badge>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm text-gray-900 mb-0.5 line-clamp-1">{p.title}</h3>
                <p className="text-xs text-gray-500 mb-1">📍 {p.location?.town}, {p.location?.county}</p>
                <p className="text-xs text-gray-500 mb-2">Owner: {p.owner?.firstName} {p.owner?.lastName}</p>
                <p className="text-blue-600 font-bold text-sm mb-3">{formatKES(p.price?.amount)}<span className="text-xs text-gray-400 font-normal">/mo</span></p>
                <div className="flex gap-2">
                  <Button size="sm" variant="success" className="flex-1"
                    onClick={() => moderate.mutate({ id: p._id, status: 'approved', notes: '' })}>
                    ✓ Approve
                  </Button>
                  <Button size="sm" variant="danger" className="flex-1"
                    onClick={() => setReviewing(p)}>
                    ✕ Reject
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} pages={pagination?.pages || 1} onPage={setPage} />

      <Modal open={!!reviewing} onClose={() => setReviewing(null)} title="Reject Listing" size="sm">
        {reviewing && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">Rejecting: <strong>{reviewing.title}</strong></p>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Reason for rejection *</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                placeholder="e.g. Images don't match description, missing required information..."
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
            </div>
            <Button variant="danger" className="w-full" loading={moderate.isPending}
              onClick={() => moderate.mutate({ id: reviewing._id, status: 'rejected', notes })}>
              Confirm Rejection
            </Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
