import { useState } from 'react'
import { Button, Input, Alert } from '../../components/common/index.jsx'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-gray-900 font-heading mb-4">Get in Touch</h1>
        <p className="text-gray-600">Have a question, report a scam, or want to partner with us?</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-5">
          {[['📧','Email Us','support@nyumba.co.ke'],['📱','WhatsApp','0700 000 000'],['📍','Office','Nairobi, Kenya'],['🕒','Hours','Mon–Fri, 8am–6pm EAT']].map(([icon,label,val]) => (
            <div key={label} className="flex items-center gap-4 bg-white rounded-xl border border-gray-200 p-4">
              <span className="text-2xl">{icon}</span>
              <div><p className="text-xs text-gray-500">{label}</p><p className="font-medium text-gray-900">{val}</p></div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          {sent ? <Alert variant="success">Message sent! We'll respond within 24 hours.</Alert> : (
            <div className="space-y-4">
              <Input label="Your Name" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Jane Wanjiru" />
              <Input label="Email" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="jane@example.com" />
              <Input label="Subject" value={form.subject} onChange={e => set('subject', e.target.value)} placeholder="Reporting a scam listing..." />
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Message</label>
                <textarea value={form.message} onChange={e => set('message', e.target.value)} rows={4}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
              </div>
              <Button className="w-full" onClick={() => setSent(true)}>Send Message →</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
