import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useRegister } from '../../hooks/useAuth.js'
import { Input, Button, Alert } from '../../components/common/index.jsx'

const ROLES = [
  { value: 'tenant',   icon: '🏠', label: 'Tenant',   desc: 'I\'m looking for a home' },
  { value: 'landlord', icon: '🏘️',  label: 'Landlord', desc: 'I own properties to rent' },
  { value: 'agent',    icon: '👤', label: 'Agent',    desc: 'I help connect tenants' },
]

export default function RegisterPage() {
  const [params] = useSearchParams()
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', password: '',
    role: params.get('role') || 'tenant',
  })
  const [error, setError] = useState('')
  const register = useRegister()
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e?.preventDefault()
    setError('')
    if (!form.firstName || !form.email || !form.password) { setError('Please fill all required fields'); return }
    if (form.password.length < 8) { setError('Password must be at least 8 characters'); return }
    try {
      await register.mutateAsync(form)
    } catch (err) {
      setError(err?.message || 'Registration failed. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="text-4xl">🏠</span>
          </Link>
          <h1 className="text-2xl font-black text-gray-900 mt-3 font-heading">Create your account</h1>
          <p className="text-gray-500 text-sm mt-1">Join 10,000+ Kenyans on Nyumba</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role selector */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">I am a...</label>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map(({ value, icon, label, desc }) => (
                  <button key={value} type="button" onClick={() => set('role', value)}
                    className={`flex flex-col items-center gap-1 py-3 px-2 rounded-xl border-2 cursor-pointer transition-all ${
                      form.role === value
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-600 hover:border-blue-200 hover:bg-blue-50/50'
                    }`}>
                    <span className="text-xl">{icon}</span>
                    <span className="text-xs font-semibold">{label}</span>
                    <span className="text-xs text-gray-400 text-center leading-tight hidden sm:block">{desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input label="First Name *" value={form.firstName} onChange={e => set('firstName', e.target.value)} placeholder="Jane" required />
              <Input label="Last Name" value={form.lastName} onChange={e => set('lastName', e.target.value)} placeholder="Wanjiru" />
            </div>

            <Input label="Email Address *" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="jane@example.com" icon="✉️" required />
            <Input label="Phone (optional)" type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+254 7XX XXX XXX" icon="📱" />
            <Input label="Password *" type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="At least 8 characters" icon="🔒" required />

            <Button type="submit" loading={register.isPending} className="w-full" size="lg">
              Create Account →
            </Button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-4">
            🔒 Your data is encrypted · By signing up you agree to our <Link to="/terms" className="underline">Terms</Link>
          </p>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-500 hover:text-blue-700 font-medium">Sign in →</Link>
        </p>
      </div>
    </div>
  )
}
