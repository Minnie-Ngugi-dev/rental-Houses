import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateProperty } from '../../hooks/useProperties.js'
import { Button, Input, Select, Alert } from '../../components/common/index.jsx'
import { PROPERTY_TYPES, AMENITIES, COUNTIES, KENYAN_LOCATIONS } from '../../utils/index.js'

const STEPS = ['Basic Info', 'Location', 'Features', 'Review']

export default function CreateListing() {
  const navigate = useNavigate()
  const createProperty = useCreateProperty()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    title: '', description: '', price: { amount: '', period: 'monthly' },
    propertyType: '2br', bedrooms: 2, bathrooms: 1, size: '',
    location: { county: 'Nairobi', town: '', estate: '', address: '' },
    amenities: [], status: 'vacant',
    leaseTerms: { depositMonths: 2, minDuration: 12, petsAllowed: false },
    contactPreferences: { whatsapp: true, call: true, email: true },
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const setNested = (k, sk, v) => setForm(f => ({ ...f, [k]: { ...f[k], [sk]: v } }))
  const toggleAmenity = (a) => set('amenities', form.amenities.includes(a) ? form.amenities.filter(x => x !== a) : [...form.amenities, a])

  const handleSubmit = async () => {
    try {
      await createProperty.mutateAsync(form)
      navigate('/my-listings')
    } catch (e) {}
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 font-heading mb-1">Add New Property</h1>
        <p className="text-gray-500 text-sm">Fill in the details below. Your listing will be reviewed before going live.</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <div className="hidden sm:block">
              <p className={`text-xs font-medium ${i === step ? 'text-blue-600' : i < step ? 'text-emerald-600' : 'text-gray-400'}`}>{s}</p>
            </div>
            {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? 'bg-emerald-400' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        {/* Step 0: Basic Info */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
            <Input label="Property Title *" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Modern 2BR Apartment in Westlands" />
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Description *</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={4}
                placeholder="Describe the property, what makes it special, nearby amenities..."
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select label="Property Type" value={form.propertyType} onChange={v => set('propertyType', v)}
                options={PROPERTY_TYPES.map(t => ({ value: t.value, label: t.label }))} />
              <Select label="Availability Status" value={form.status} onChange={v => set('status', v)}
                options={[{ value: 'vacant', label: '● Vacant' }, { value: 'coming_soon', label: '⏳ Coming Soon' }]} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Monthly Rent (KES) *" type="number" value={form.price.amount} onChange={e => setNested('price', 'amount', +e.target.value)} placeholder="45000" />
              <Select label="Rent Period" value={form.price.period} onChange={v => setNested('price', 'period', v)}
                options={[{ value: 'monthly', label: 'Monthly' }, { value: 'weekly', label: 'Weekly' }, { value: 'yearly', label: 'Yearly' }]} />
            </div>
          </div>
        )}

        {/* Step 1: Location */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Location</h2>
            <Select label="County *" value={form.location.county} onChange={v => setNested('location', 'county', v)}
              options={COUNTIES.map(c => ({ value: c, label: c }))} />
            <Select label="Town / Area *" value={form.location.town} onChange={v => setNested('location', 'town', v)}
              options={[{ value: '', label: 'Select town...' }, ...(KENYAN_LOCATIONS[form.location.county] || []).map(t => ({ value: t, label: t }))]} />
            <Input label="Estate / Neighbourhood" value={form.location.estate} onChange={e => setNested('location', 'estate', e.target.value)} placeholder="e.g. Parklands Estate" />
            <Input label="Street Address" value={form.location.address} onChange={e => setNested('location', 'address', e.target.value)} placeholder="e.g. Karuna Road, Apartment 5B" />
          </div>
        )}

        {/* Step 2: Features */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Features & Amenities</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Bedrooms</label>
                <input type="number" min={0} max={20} value={form.bedrooms} onChange={e => set('bedrooms', +e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Bathrooms</label>
                <input type="number" min={0} max={20} value={form.bathrooms} onChange={e => set('bathrooms', +e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
              </div>
              <Input label="Size (sqft)" type="number" value={form.size} onChange={e => set('size', +e.target.value)} placeholder="900" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">Amenities</label>
              <div className="grid grid-cols-3 gap-2">
                {AMENITIES.map(({ value, label, icon }) => (
                  <button key={value} onClick={() => toggleAmenity(value)}
                    className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs cursor-pointer transition-all ${form.amenities.includes(value) ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-200 text-gray-600 hover:border-blue-200'}`}>
                    <span>{icon}</span>{label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Deposit (months)</label>
                <input type="number" min={1} max={6} value={form.leaseTerms.depositMonths}
                  onChange={e => setNested('leaseTerms', 'depositMonths', +e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Min Lease (months)</label>
                <input type="number" min={1} value={form.leaseTerms.minDuration}
                  onChange={e => setNested('leaseTerms', 'minDuration', +e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200" />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Review & Submit</h2>
            <Alert variant="info" className="mb-4">Your listing will be reviewed by our team before going live (usually within 2 hours).</Alert>
            <div className="space-y-2 text-sm bg-gray-50 rounded-xl p-4">
              {[['Title', form.title || '—'],['Type', form.propertyType],['Price', form.price.amount ? `KES ${Number(form.price.amount).toLocaleString()}/month` : '—'],['Location', [form.location.estate, form.location.town, form.location.county].filter(Boolean).join(', ') || '—'],['Bedrooms', form.bedrooms],['Bathrooms', form.bathrooms],['Amenities', form.amenities.length > 0 ? form.amenities.join(', ') : 'None selected'],['Deposit', `${form.leaseTerms.depositMonths} months`]].map(([k,v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b border-gray-100 last:border-0">
                  <span className="text-gray-500">{k}</span>
                  <span className="font-medium text-gray-800 text-right max-w-48 truncate">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-6 pt-5 border-t border-gray-100">
          <Button variant="outline" onClick={() => step > 0 ? setStep(s => s - 1) : navigate('/my-listings')} disabled={createProperty.isPending}>
            {step === 0 ? '← Cancel' : '← Back'}
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep(s => s + 1)}>Next →</Button>
          ) : (
            <Button onClick={handleSubmit} loading={createProperty.isPending}>🚀 Submit Listing</Button>
          )}
        </div>
      </div>
    </div>
  )
}
