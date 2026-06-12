import { useState } from 'react'
import { useRequests, useRespondToRequest } from '../../hooks/useRequests.js'
import { useMyListings } from '../../hooks/useProperties.js'
import { Button, Badge, Modal, EmptyState, LoadingScreen, Select } from '../../components/common/index.jsx'
import { formatKES, timeAgo, COUNTIES, PROPERTY_TYPES } from '../../utils/index.js'

function RespondModal({ request, open, onClose, listings }) {
  const respond = useRespondToRequest(request?._id)
  const [form, setForm] = useState({ propertyId: '', message: '' })

  const handleSubmit = async () => {
    if (!form.message) return
    await respond.mutateAsync(form)
    onClose()
    setForm({ propertyId: '', message: '' })
  }

  return (
    <Modal open={open} onClose={onClose} title="Respond to Request" size="md">
      {request && (
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-gray-900">{request.title}</p>
            <p className="text-xs text-gray-500 mt-1">{formatKES(request.budget?.min)}–{formatKES(request.budget?.max)}/mo · {request.propertyTypes?.join(', ')}</p>
          </div>
          {listings.length > 0 && (
            <Select label="Attach a Property (optional)" value={form.propertyId} onChange={v => setForm(f => ({ ...f, propertyId: v }))}
              options={[{ value: '', label: 'No specific property' }, ...listings.map(p => ({ value: p._id, label: p.title }))]} />
          )}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">Your Message *</label>
            <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} rows={4}
              placeholder="Hi, I have a perfect property that matches your requirements. It's located in..."
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
          </div>
          <Button onClick={handleSubmit} loading={respond.isPending} className="w-full">Send Response →</Button>
        </div>
      )}
    </Modal>
  )
}

export default function RequestMarketplace() {
  const [filters, setFilters] = useState({ county: '', propertyType: '', page: 1 })
  const [selected, setSelected] = useState(null)
  const { data, isLoading } = useRequests({ ...filters, status: 'open', limit: 20 })
  const { data: myListings } = useMyListings({})
  const requests = data?.requests || []

  if (isLoading) return <LoadingScreen />

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-heading">Request Marketplace</h1>
        <p className="text-gray-500 text-sm mt-0.5">Browse tenant requests and respond with matching properties</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5 flex-wrap">
        <select value={filters.county} onChange={e => setFilters(f => ({ ...f, county: e.target.value }))}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white">
          <option value="">All Counties</option>
          {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filters.propertyType} onChange={e => setFilters(f => ({ ...f, propertyType: e.target.value }))}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white">
          <option value="">All Types</option>
          {PROPERTY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <span className="text-sm text-gray-500 flex items-center">{requests.length} open requests</span>
      </div>

      {requests.length === 0 ? (
        <EmptyState icon="📋" title="No open requests" description="No tenant requests matching your filters right now. Check back soon." />
      ) : (
        <div className="space-y-4">
          {requests.map(r => (
            <div key={r._id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
                      {r.tenant?.firstName?.[0]}
                    </div>
                    <span className="text-xs text-gray-500">{r.tenant?.firstName} {r.tenant?.lastName?.slice(0,1)}.</span>
                    <span className="text-xs text-gray-400">· {timeAgo(r.createdAt)}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{r.title}</h3>
                  <div className="flex flex-wrap gap-3 text-xs mb-2">
                    <span className="bg-blue-50 text-blue-700 rounded-full px-2.5 py-1">💰 {formatKES(r.budget?.min)}–{formatKES(r.budget?.max)}/mo</span>
                    {r.preferredLocations?.map(l => (
                      <span key={l.town || l.county} className="bg-gray-100 text-gray-600 rounded-full px-2.5 py-1">📍 {l.town || l.county}</span>
                    ))}
                    {r.propertyTypes?.map(t => (
                      <span key={t} className="bg-gray-100 text-gray-600 rounded-full px-2.5 py-1">🏠 {t}</span>
                    ))}
                  </div>
                  {r.description && <p className="text-xs text-gray-500 line-clamp-2">{r.description}</p>}
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <Badge variant="vacant">open</Badge>
                  <span className="text-xs text-gray-400">{r.responses?.length || 0} responses</span>
                  <Button size="sm" onClick={() => setSelected(r)}>Respond →</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <RespondModal request={selected} open={!!selected} onClose={() => setSelected(null)} listings={myListings?.properties || []} />
    </div>
  )
}
