// src/pages/auth/LoginPage.jsx
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useLogin } from '../../hooks/useAuth.js'
import { Input, Button, Alert } from '../../components/common/index.jsx'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const login = useLogin()
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e?.preventDefault()
    setError('')
    if (!form.email || !form.password) { setError('Please fill in all fields'); return }
    try {
      await login.mutateAsync(form)
    } catch (err) {
      setError(err?.message || 'Invalid email or password')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="text-4xl">🏠</span>
          </Link>
          <h1 className="text-2xl font-black text-gray-900 mt-3 font-heading">Welcome back</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to your Nyumba account</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              value={form.email}
              onChange={e => set('email', e.target.value)}
              placeholder="you@example.com"
              icon="✉️"
              required
            />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={e => set('password', e.target.value)}
              placeholder="Your password"
              icon="🔒"
              required
            />

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-blue-500 hover:text-blue-700">Forgot password?</Link>
            </div>

            <Button type="submit" loading={login.isPending} className="w-full" size="lg">
              Sign In →
            </Button>
          </form>

          {/* Demo accounts */}
          <div className="mt-5 pt-5 border-t border-gray-100">
            <p className="text-xs text-gray-400 text-center mb-3">Demo accounts (use any password)</p>
            <div className="grid grid-cols-2 gap-2">
              {[['tenant@nyumba.ke', '🏠 Tenant'], ['landlord@nyumba.ke', '🏘️ Landlord'], ['agent@nyumba.ke', '👤 Agent'], ['admin@nyumba.ke', '⚙️ Admin']].map(([email, label]) => (
                <button key={email} type="button"
                  onClick={() => { set('email', email); set('password', 'Password123!') }}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 hover:bg-blue-50 hover:border-blue-200 transition-all cursor-pointer text-gray-600">
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-blue-500 hover:text-blue-700 font-medium">Create one free →</Link>
        </p>
      </div>
    </div>
  )
}
