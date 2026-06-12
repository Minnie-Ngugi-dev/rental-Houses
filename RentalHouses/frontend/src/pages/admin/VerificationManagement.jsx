import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '../../services/admin.service.js'
import { Button, Badge, Modal, LoadingScreen, EmptyState } from '../../components/common/index.jsx'
import { timeAgo } from '../../utils/index.js'

export default function VerificationManagement() {
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('pending')
  const [reviewing, setReviewing] = useState(null)
  const [notes, setNotes] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-verifications', statusFilter],
    queryFn: () => adminService.getVerifications({ status: statusFilter, limit: 20 }),
    select: r => r.data,
  })

  const review = useMutation({
    mutationFn: ({ id, status, notes }) => adminService.reviewVerification(id, status, notes),
    onSuccess: () => { qc.invalidateQueries(['admin-verifications']); setReviewing(null); setNotes('') },
  })

  const verifications = data?.verifications || []
  if (isLoading) return <LoadingScreen />

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-heading">Agent Verifications</h1>
      </div>

      <div className="flex gap-2 mb-5">
        {['pending', 'under_review', 'approved', 'rejected'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 text-sm rounded-lg border cursor-pointer capitalize transition-all ${statusFilter === s ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-300 text-gray-600 hover:border-blue-300'}`}>
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {verifications.length === 0 ? (
        <EmptyState icon="✅" title="No verifications" description={`No ${statusFilter} verification requests.`} />
      ) : (
        <div className="space-y-3">
          {verifications.map(v => (
            <div key={v._id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600 font-bold">
                    {v.agent?.firstName?.[0]}{v.agent?.lastName?.[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{v.agent?.firstName} {v.agent?.lastName}</p>
                    <p className="text-xs text-gray-500">{v.agent?.email} · {v.agent?.phone}</p>
                    <p className="text-xs text-gray-400">{timeAgo(v.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={v.status === 'approved' ? 'verified' : v.status === 'rejected' ? 'danger' : 'pending'}>
                    {v.status}
                  </Badge>
                  {(v.status === 'pending' || v.status === 'under_review') && (
                    <Button size="sm" onClick={() => setReviewing(v)}>Review →</Button>
                  )}
                </div>
              </div>
              {v.personalStatement && (
                <p className="mt-3 text-xs text-gray-600 bg-gray-50 rounded-lg p-3 line-clamp-2">{v.personalStatement}</p>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={!!reviewing} onClose={() => setReviewing(null)} title={`Review: ${reviewing?.agent?.firstName} ${reviewing?.agent?.lastName}`} size="md">
        {reviewing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm bg-gray-50 rounded-xl p-4">
              {[['ID Number', reviewing.nationalId?.number || '—'],['KRA PIN', reviewing.kraPin || '—'],['License', reviewing.licenseNumber || '—'],['Experience', reviewing.yearsExperience ? `${reviewing.yearsExperience} years` : '—']].map(([k,v]) => (
                <div key={k}><span className="text-gray-400">{k}:</span><span className="ml-2 font-medium">{v}</span></div>
              ))}
            </div>
            {reviewing.personalStatement && (
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs font-medium text-gray-700 mb-1">Personal Statement</p>
                <p className="text-xs text-gray-600">{reviewing.personalStatement}</p>
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Review Notes</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Add notes (required for rejection)..."
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
            </div>
            <div className="flex gap-3">
              <Button variant="success" className="flex-1" loading={review.isPending}
                onClick={() => review.mutate({ id: reviewing._id, status: 'approved', notes })}>
                ✓ Approve
              </Button>
              <Button variant="danger" className="flex-1" loading={review.isPending}
                onClick={() => review.mutate({ id: reviewing._id, status: 'rejected', notes })}>
                ✕ Reject
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
