import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Input, Button, Alert } from '../../components/common/index.jsx'
import { authService } from '../../services/auth.service.js'

export default function ResetPasswordPage() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e?.preventDefault()
    setError('')
    if (password !== confirm) { setError('Passwords do not match'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return }
    setLoading(true)
    try {
      await authService.resetPassword(token, password)
      navigate('/login')
    } catch (err) {
      setError(err?.message || 'Invalid or expired reset link')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-4xl">🔑</span>
          <h1 className="text-2xl font-black text-gray-900 mt-3 font-heading">Set new password</h1>
        </div>
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          {error && <Alert variant="danger" className="mb-4">{error}</Alert>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="New Password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" icon="🔒" required />
            <Input label="Confirm Password" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat new password" icon="🔒" required />
            <Button type="submit" loading={loading} className="w-full" size="lg">Reset Password →</Button>
          </form>
        </div>
      </div>
    </div>
  )
}
