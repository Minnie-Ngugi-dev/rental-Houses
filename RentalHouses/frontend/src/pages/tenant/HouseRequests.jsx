import { useState } from 'react'
import { useAuthStore } from '../../store/authStore.js'
import { useMyRequests, useRequests, useCreateRequest, useRespondToRequest } from '../../hooks/useRequests.js'
import { Button, Badge, Modal, Input, EmptyState, LoadingScreen, Alert } from '../../components/common/index.jsx'
import { formatKES, timeAgo, PROPERTY_TYPES } from '../../utils/index.js'

function CreateRequestModal({ open, onClose }) {
  const createRequest = useCreateRequest()
  const [form, setForm] = useState({ title: '', description: '', budget: { min: 20000, max: 50000 }, preferredLocations: [{ county: 'Nairobi', town: '' }], propertyTypes: ['2br'], moveInDate: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const toggleType = (t) => set('propertyTypes', form.propertyTypes.includes(t) ? form.propertyTypes.filter(x => x !== t) : [...form.propertyTypes, t])

  const handleSubmit = async () => {
    if (!form.title) return
    await createRequest.mutateAsync(form)
    onClose()
    setForm({ title: '', description: '', budget: { min: 20000, max: 50000 }, preferredLocations: [{ county: 'Nairobi', town: '' }], propertyTypes: ['2br'], moveInDate: '' })
  }

  return (
    <Modal open={open} onClose={onClose} title="Post a House Request" size="md">
      <div className="space-y-4">
        <Input label="What are you looking for? *" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Looking for 2BR in Westlands near school" />
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">Budget Range (KES/month)</label>
          <div className="flex gap-2 items-center">
            <input type="number" placeholder="Min" value={form.budget.min} onChange={e => set('budget', { ...form.budget, min: +e.target.value })}
              className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
            <span className="text-gray-400">–</span>
            <input type="number" placeholder="Max" value={form.budget.max} onChange={e => set('budget', { ...form.budget, max: +e.target.value })}
              className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">Property Types</label>
          <div className="flex flex-wrap gap-2">
            {PROPERTY_TYPES.map(({ value, label }) => (
              <button key={value} onClick={() => toggleType(value)}
                className={`px-3 py-1.5 text-xs rounded-lg border cursor-pointer transition-all ${form.propertyTypes.includes(value) ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-200 text-gray-600 hover:border-blue-200'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Additional Requirements</label>
          <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3}
            placeholder="Specific floor, pet-friendly, quiet area, near hospital, etc."
            className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
        </div>
        <Input label="Preferred Move-in Date" type="date" value={form.moveInDate} onChange={e => set('moveInDate', e.target.value)} />
        <Button onClick={handleSubmit} loading={createRequest.isPending} className="w-full">Post Request →</Button>
      </div>
    </Modal>
  )
}

export default function HouseRequests() {
  const user = useAuthStore(s => s.user)
  const [showCreate, setShowCreate] = useState(false)
  const isTenant = user?.role === 'tenant'

  const tenantQ = useMyRequests({ limit: 20 })
  const marketQ = useRequests({ limit: 20 })

  const myRequests = tenantQ.data?.requests || []
  const allRequests = marketQ.data?.requests || []

  if (isTenant ? tenantQ.isLoading : marketQ.isLoading) return <LoadingScreen />

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 font-heading">House Request Marketplace</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {isTenant ? 'Post what you need — let verified agents & landlords find you' : 'Browse tenant requests matching your available properties'}
          </p>
        </div>
        {isTenant && <Button onClick={() => setShowCreate(true)}>+ Post Request</Button>}
      </div>

      <div className="space-y-4">
        {(isTenant ? myRequests : allRequests).map(r => (
          <div key={r._id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h3 className="font-semibold text-gray-900 text-sm">{r.title}</h3>
                  <Badge variant={r.status === 'open' ? 'vacant' : 'default'}>{r.status}</Badge>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-2">
                  <span>💰 {formatKES(r.budget?.min)} – {formatKES(r.budget?.max)}/mo</span>
                  {r.preferredLocations?.[0] && <span>📍 {r.preferredLocations.map(l => l.town || l.county).join(', ')}</span>}
                  <span>🏠 {r.propertyTypes?.join(', ')}</span>
                  {r.moveInDate && <span>📅 {new Date(r.moveInDate).toLocaleDateString('en-KE', { month: 'short', year: 'numeric' })}</span>}
                </div>
                {r.description && <p className="text-xs text-gray-600 line-clamp-2 mb-2">{r.description}</p>}
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span>{timeAgo(r.createdAt)}</span>
                  <span className="text-blue-600 font-medium">💬 {r.responses?.length || 0} responses</span>
                </div>
              </div>
              {!isTenant && r.status === 'open' && (
                <Button size="sm" variant="secondary">Respond →</Button>
              )}
              {isTenant && r.responses?.length > 0 && (
                <Badge variant="featured">{r.responses.length} new</Badge>
              )}
            </div>

            {/* Response previews for tenant */}
            {isTenant && r.responses?.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-500 mb-2">Latest responses:</p>
                {r.responses.slice(0, 2).map((resp, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                    <span className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">{resp.respondent?.firstName?.[0]}</span>
                    <span className="font-medium">{resp.respondent?.firstName}</span>
                    {resp.respondentRole === 'agent' && resp.respondent?.agentProfile?.verificationStatus === 'verified' && <Badge variant="verified" className="text-xs">✓ Verified</Badge>}
                    <span className="text-gray-400">{resp.message?.slice(0, 60)}...</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {(isTenant ? myRequests : allRequests).length === 0 && (
        <EmptyState icon={isTenant ? '📋' : '🔍'} title={isTenant ? 'No requests yet' : 'No open requests'}
          description={isTenant ? 'Post what you\'re looking for and let agents come to you.' : 'Check back soon for new tenant requests.'}
          action={isTenant ? <Button onClick={() => setShowCreate(true)}>Post Your First Request →</Button> : null} />
      )}

      <CreateRequestModal open={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  )
}
