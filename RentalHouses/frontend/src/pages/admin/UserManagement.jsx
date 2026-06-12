import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '../../services/admin.service.js'
import { Button, Badge, Modal, Input, LoadingScreen, ConfirmDialog, Pagination } from '../../components/common/index.jsx'
import { timeAgo } from '../../utils/index.js'

export default function UserManagement() {
  const qc = useQueryClient()
  const [filters, setFilters] = useState({ page: 1, limit: 20, role: '', search: '' })
  const [suspendUser, setSuspendUser] = useState(null)
  const [suspendReason, setSuspendReason] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', filters],
    queryFn: () => adminService.getUsers(filters),
    select: r => r.data,
  })

  const suspendMut = useMutation({
    mutationFn: ({ id, reason }) => adminService.suspendUser(id, reason),
    onSuccess: () => { qc.invalidateQueries(['admin-users']); setSuspendUser(null); setSuspendReason('') },
  })
  const unsuspendMut = useMutation({
    mutationFn: (id) => adminService.unsuspendUser(id),
    onSuccess: () => qc.invalidateQueries(['admin-users']),
  })

  const users = data?.users || []
  const pagination = data?.pagination

  if (isLoading) return <LoadingScreen />

  return (
    <div className="p-6 max-w-6xl">
      <h1 className="text-2xl font-bold text-gray-900 font-heading mb-6">User Management</h1>

      {/* Filters */}
      <div className="flex gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input placeholder="Search users..." value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value, page: 1 }))}
            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
        </div>
        {['', 'tenant', 'landlord', 'agent', 'admin'].map(r => (
          <button key={r} onClick={() => setFilters(f => ({ ...f, role: r, page: 1 }))}
            className={`px-3 py-1.5 text-sm rounded-lg border cursor-pointer transition-all capitalize ${filters.role === r ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-300 text-gray-600 hover:border-blue-300'}`}>
            {r || 'All Roles'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
                {['User', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600 flex-shrink-0">
                        {u.firstName?.[0]}{u.lastName?.[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{u.firstName} {u.lastName}</p>
                        <p className="text-xs text-gray-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.role === 'admin' ? 'default' : u.role === 'agent' ? 'blue' : u.role === 'landlord' ? 'green' : 'default'} className="capitalize">{u.role}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    {u.isSuspended ? <Badge variant="danger">Suspended</Badge> : <Badge variant="verified">Active</Badge>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{timeAgo(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      {u.isSuspended ? (
                        <Button size="xs" variant="success" onClick={() => unsuspendMut.mutate(u._id)}>Unsuspend</Button>
                      ) : u.role !== 'admin' ? (
                        <Button size="xs" variant="danger" onClick={() => setSuspendUser(u)}>Suspend</Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pagination && (
        <Pagination page={pagination.page} pages={pagination.pages}
          onPage={p => setFilters(f => ({ ...f, page: p }))} />
      )}

      <Modal open={!!suspendUser} onClose={() => setSuspendUser(null)} title={`Suspend ${suspendUser?.firstName}?`} size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">This will immediately restrict the user's access to the platform.</p>
          <Input label="Reason for suspension" value={suspendReason} onChange={e => setSuspendReason(e.target.value)} placeholder="e.g. Repeated scam reports..." />
          <Button variant="danger" className="w-full" loading={suspendMut.isPending}
            onClick={() => suspendMut.mutate({ id: suspendUser._id, reason: suspendReason })}>
            Confirm Suspension
          </Button>
        </div>
      </Modal>
    </div>
  )
}
