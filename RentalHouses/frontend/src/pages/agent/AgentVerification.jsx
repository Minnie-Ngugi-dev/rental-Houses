import { useState } from 'react'
import { useAuthStore } from '../../store/authStore.js'
import { useUIStore } from '../../store/uiStore.js'
import { userService } from '../../services/user.service.js'
import { Button, Input, Alert, Badge } from '../../components/common/index.jsx'

const STEPS = ['Upload ID', 'Personal Details', 'Submit']

export default function AgentVerification() {
  const user = useAuthStore(s => s.user)
  const addToast = useUIStore(s => s.addToast)
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ nationalId: { number: '' }, kraPin: '', licenseNumber: '', yearsExperience: '', personalStatement: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const status = user?.agentProfile?.verificationStatus

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await userService.submitVerification(form)
      setSubmitted(true)
      addToast('Verification submitted! We\'ll review within 1-3 business days.', 'success')
    } catch(e) { addToast(e?.message || 'Submission failed', 'error') }
    finally { setSubmitting(false) }
  }

  if (status === 'verified') return (
    <div className="p-6 max-w-2xl">
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center">
        <div className="text-5xl mb-3">✅</div>
        <h2 className="text-2xl font-bold text-emerald-800 font-heading">You are Verified!</h2>
        <p className="text-emerald-600 mt-2">Your verified badge is now visible on your profile and all responses.</p>
        <Badge variant="verified" className="mt-4 !text-sm !px-4 !py-1.5">✓ Verified Agent</Badge>
      </div>
    </div>
  )

  if (submitted || status === 'pending') return (
    <div className="p-6 max-w-2xl">
      <Alert variant="info">
        <strong>Under Review</strong> — Your verification request is being reviewed by our team. This usually takes 1-3 business days. We'll notify you by email.
      </Alert>
    </div>
  )

  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-heading">Agent Verification</h1>
        <p className="text-gray-500 text-sm mt-0.5">Get verified to access more requests and build tenant trust.</p>
      </div>

      {/* Benefits */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[['✅','Verified badge on your profile'],['👁','Access all tenant requests'],['⭐','Higher search ranking']].map(([icon, text]) => (
          <div key={text} className="bg-blue-50 rounded-xl p-3 text-center">
            <div className="text-xl mb-1">{icon}</div>
            <p className="text-xs text-blue-700">{text}</p>
          </div>
        ))}
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`text-xs hidden sm:block ${i === step ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? 'bg-emerald-400' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-900 mb-3">Upload Identity Documents</h2>
            <Input label="National ID Number *" value={form.nationalId.number} onChange={e => set('nationalId', { ...form.nationalId, number: e.target.value })} placeholder="12345678" />
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 transition-colors">
              <div className="text-3xl mb-2">📄</div>
              <p className="text-sm font-medium text-gray-700">Upload National ID Front</p>
              <p className="text-xs text-gray-400 mt-1">PNG or JPG, max 5MB</p>
            </div>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 transition-colors">
              <div className="text-3xl mb-2">📄</div>
              <p className="text-sm font-medium text-gray-700">Upload National ID Back</p>
              <p className="text-xs text-gray-400 mt-1">PNG or JPG, max 5MB</p>
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-900 mb-3">Professional Details</h2>
            <Input label="KRA PIN" value={form.kraPin} onChange={e => set('kraPin', e.target.value)} placeholder="A123456789B" />
            <Input label="Professional License Number (optional)" value={form.licenseNumber} onChange={e => set('licenseNumber', e.target.value)} placeholder="LSK/2024/001" />
            <Input label="Years of Experience" type="number" value={form.yearsExperience} onChange={e => set('yearsExperience', e.target.value)} placeholder="3" />
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Personal Statement</label>
              <textarea value={form.personalStatement} onChange={e => set('personalStatement', e.target.value)} rows={4}
                placeholder="Describe your experience in real estate, areas you cover, and how you help tenants find homes..."
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
            </div>
          </div>
        )}
        {step === 2 && (
          <div>
            <h2 className="font-semibold text-gray-900 mb-3">Review & Submit</h2>
            <Alert variant="info" className="mb-4">By submitting, you confirm that all information is accurate and you agree to Nyumba's Agent Code of Conduct.</Alert>
            <div className="space-y-2 text-sm bg-gray-50 rounded-xl p-4">
              {[['ID Number', form.nationalId.number || '—'],['KRA PIN', form.kraPin || '—'],['License', form.licenseNumber || 'Not provided'],['Experience', form.yearsExperience ? `${form.yearsExperience} years` : '—']].map(([k,v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b border-gray-100 last:border-0">
                  <span className="text-gray-500">{k}</span><span className="font-medium">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-between mt-6 pt-5 border-t border-gray-100">
          <Button variant="outline" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0 || submitting}>← Back</Button>
          {step < STEPS.length - 1
            ? <Button onClick={() => setStep(s => s + 1)}>Next →</Button>
            : <Button onClick={handleSubmit} loading={submitting}>🚀 Submit for Verification</Button>}
        </div>
      </div>
    </div>
  )
}
