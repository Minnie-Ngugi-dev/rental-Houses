import { useState } from 'react'
import { useAuthStore } from '../../store/authStore.js'
import { useUIStore } from '../../store/uiStore.js'
import { userService } from '../../services/user.service.js'
import { Button, Input, Alert, Badge } from '../../components/common/index.jsx'
import { USER_ROLES } from '../../utils/index.js'

export default function TenantProfile() {
  const user = useAuthStore(s => s.user)
  const updateUser = useAuthStore(s => s.updateUser)
  const addToast = useUIStore(s => s.addToast)
  const [editing, setEditing] = useState(false)
  const [tab, setTab] = useState('profile')
  const [form, setForm] = useState({ firstName: user?.firstName || '', lastName: user?.lastName || '', phone: user?.phone || '', bio: user?.bio || '', location: user?.location || '' })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' })
  const [saving, setSaving] = useState(false)
  const [pwError, setPwError] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await userService.updateProfile(form)
      updateUser(res.data.user)
      addToast('Profile updated!', 'success')
      setEditing(false)
    } catch(e) { addToast(e?.message || 'Update failed', 'error') }
    finally { setSaving(false) }
  }

  const handlePwChange = async () => {
    setPwError('')
    if (pwForm.newPassword !== pwForm.confirmNewPassword) { setPwError('Passwords do not match'); return }
    if (pwForm.newPassword.length < 8) { setPwError('Password must be at least 8 characters'); return }
    try {
      await userService.changePassword(pwForm)
      addToast('Password changed!', 'success')
      setPwForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' })
    } catch(e) { setPwError(e?.message || 'Failed') }
  }

  const roleInfo = USER_ROLES[user?.role]

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 font-heading mb-6">My Profile</h1>

      {/* Profile header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-5 flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-blue-100 flex items-center justify-center text-3xl font-bold text-blue-600 flex-shrink-0">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{user?.firstName} {user?.lastName}</h2>
          <p className="text-gray-500 text-sm">{user?.email}</p>
          <div className="flex gap-2 mt-2">
            <Badge variant="blue">{roleInfo?.icon} {roleInfo?.label}</Badge>
            {user?.isVerified && <Badge variant="verified">✓ Email Verified</Badge>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 mb-5">
        {['profile', 'security'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize rounded-t-lg cursor-pointer transition-all -mb-px ${tab === t ? 'text-blue-600 border-b-2 border-blue-500' : 'text-gray-500 hover:text-gray-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-gray-900">Personal Information</h3>
            <Button size="sm" variant={editing ? 'ghost' : 'secondary'} onClick={() => setEditing(!editing)}>
              {editing ? 'Cancel' : '✏️ Edit'}
            </Button>
          </div>
          {editing ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Input label="First Name" value={form.firstName} onChange={e => set('firstName', e.target.value)} />
                <Input label="Last Name" value={form.lastName} onChange={e => set('lastName', e.target.value)} />
              </div>
              <Input label="Phone" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+254 7XX XXX XXX" />
              <Input label="Location" value={form.location} onChange={e => set('location', e.target.value)} placeholder="Nairobi, Kenya" />
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Bio</label>
                <textarea value={form.bio} onChange={e => set('bio', e.target.value)} rows={3} maxLength={500}
                  placeholder="Tell landlords a little about yourself..."
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
              </div>
              <Button onClick={handleSave} loading={saving}>Save Changes</Button>
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              {[['Name', `${user?.firstName} ${user?.lastName}`],['Email', user?.email],['Phone', user?.phone || 'Not provided'],['Location', user?.location || 'Not provided'],['Bio', user?.bio || 'No bio added yet']].map(([k,v]) => (
                <div key={k} className="flex gap-4 py-2 border-b border-gray-50 last:border-0">
                  <span className="text-gray-400 w-24 flex-shrink-0">{k}</span>
                  <span className="text-gray-800">{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'security' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-5">Change Password</h3>
          {pwError && <Alert variant="danger" className="mb-4">{pwError}</Alert>}
          <div className="space-y-4">
            <Input label="Current Password" type="password" value={pwForm.currentPassword} onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} placeholder="Current password" icon="🔒" />
            <Input label="New Password" type="password" value={pwForm.newPassword} onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))} placeholder="At least 8 characters" icon="🔒" />
            <Input label="Confirm New Password" type="password" value={pwForm.confirmNewPassword} onChange={e => setPwForm(f => ({ ...f, confirmNewPassword: e.target.value }))} placeholder="Repeat new password" icon="🔒" />
            <Button onClick={handlePwChange}>Change Password</Button>
          </div>
        </div>
      )}
    </div>
  )
}
