import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Input, Button, Alert } from '../../components/common/index.jsx'
import { authService } from '../../services/auth.service.js'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e?.preventDefault()
    setLoading(true)
    await authService.forgotPassword(email).catch(() => {})
    setLoading(false)
    setSent(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-4xl">🔐</span>
          <h1 className="text-2xl font-black text-gray-900 mt-3 font-heading">Forgot password?</h1>
          <p className="text-gray-500 text-sm mt-1">We'll send a reset link to your email</p>
        </div>
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          {sent ? (
            <Alert variant="success">If that email exists, a reset link has been sent. Check your inbox (and spam folder).</Alert>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label="Email Address" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" icon="✉️" required />
              <Button type="submit" loading={loading} className="w-full" size="lg">Send Reset Link →</Button>
            </form>
          )}
        </div>
        <p className="text-center text-sm text-gray-500 mt-6">
          <Link to="/login" className="text-blue-500 hover:text-blue-700">← Back to Sign In</Link>
        </p>
      </div>
    </div>
  )
}
