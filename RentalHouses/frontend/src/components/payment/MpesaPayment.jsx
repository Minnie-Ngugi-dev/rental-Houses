import { useState, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { paymentService } from '../../services/payment.service.js'
import { useUIStore } from '../../store/uiStore.js'
import { Button, Input, Alert } from '../common/index.jsx'

const STEPS = { idle: 0, initiated: 1, waiting: 2, success: 3, failed: 4 }

export default function MpesaPayment({ amount, propertyId, type = 'deposit', description, onSuccess, onCancel }) {
  const addToast = useUIStore(s => s.addToast)
  const [phone, setPhone] = useState('')
  const [step, setStep] = useState(STEPS.idle)
  const [checkoutId, setCheckoutId] = useState(null)
  const [pollCount, setPollCount] = useState(0)
  const [error, setError] = useState('')

  const initiate = useMutation({
    mutationFn: () => paymentService.initiateMpesa({ phone, amount, propertyId, type, description }),
    onSuccess: (res) => {
      setCheckoutId(res.data.checkoutRequestId)
      setStep(STEPS.initiated)
      addToast('M-Pesa prompt sent to your phone!', 'success')
    },
    onError: (err) => {
      setError(err?.message || 'Failed to initiate payment')
      setStep(STEPS.failed)
    },
  })

  // Poll for payment status
  useEffect(() => {
    if (step !== STEPS.initiated || !checkoutId) return
    setStep(STEPS.waiting)

    const poll = setInterval(async () => {
      try {
        const res = await paymentService.checkStatus(checkoutId)
        const status = res.data?.payment?.status
        if (status === 'completed') {
          clearInterval(poll)
          setStep(STEPS.success)
          onSuccess?.(res.data.payment)
        } else if (status === 'failed') {
          clearInterval(poll)
          setError(res.data?.payment?.failureReason || 'Payment failed')
          setStep(STEPS.failed)
        }
        setPollCount(c => c + 1)
        if (pollCount >= 12) clearInterval(poll) // stop after ~60s
      } catch { /* ignore poll errors */ }
    }, 5000)
    return () => clearInterval(poll)
  }, [step, checkoutId])

  const formatKES = (n) => `KES ${Number(n).toLocaleString()}`

  return (
    <div className="w-full max-w-sm mx-auto">
      {/* Payment summary */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-5">
        <div className="flex items-center gap-3 mb-2">
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/M-PESA_LOGO-01.svg/120px-M-PESA_LOGO-01.svg.png"
            alt="M-Pesa" className="h-6 object-contain" onError={e => e.target.style.display='none'} />
          <span className="text-sm font-semibold text-emerald-800">Secure M-Pesa Payment</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">{description || 'Payment'}</span>
          <span className="font-bold text-gray-900">{formatKES(amount)}</span>
        </div>
      </div>

      {/* Step: idle — enter phone */}
      {step === STEPS.idle && (
        <div className="space-y-4">
          {error && <Alert variant="danger">{error}</Alert>}
          <Input
            label="M-Pesa Phone Number"
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="0712 345 678"
            icon="📱"
          />
          <p className="text-xs text-gray-500">You will receive an M-Pesa PIN prompt on this number.</p>
          <div className="flex gap-3">
            <Button onClick={() => initiate.mutate()} loading={initiate.isPending}
              disabled={phone.replace(/\D/g,'').length < 9} className="flex-1">
              💳 Pay {formatKES(amount)}
            </Button>
            {onCancel && <Button variant="outline" onClick={onCancel} className="flex-1">Cancel</Button>}
          </div>
        </div>
      )}

      {/* Step: waiting */}
      {(step === STEPS.initiated || step === STEPS.waiting) && (
        <div className="text-center space-y-4 py-4">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
            <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
          <div>
            <p className="font-semibold text-gray-900">Check your phone</p>
            <p className="text-sm text-gray-500 mt-1">Enter your M-Pesa PIN to confirm payment of <strong>{formatKES(amount)}</strong></p>
          </div>
          <div className="flex items-center gap-2 justify-center text-xs text-gray-400">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            Waiting for confirmation...
          </div>
          <button onClick={() => { setStep(STEPS.idle); setCheckoutId(null) }}
            className="text-xs text-red-400 hover:text-red-600 cursor-pointer">
            Cancel payment
          </button>
        </div>
      )}

      {/* Step: success */}
      {step === STEPS.success && (
        <div className="text-center space-y-4 py-4">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-3xl">✅</div>
          <div>
            <p className="font-bold text-emerald-700 text-lg">Payment Successful!</p>
            <p className="text-sm text-gray-500 mt-1">{formatKES(amount)} received via M-Pesa</p>
          </div>
        </div>
      )}

      {/* Step: failed */}
      {step === STEPS.failed && (
        <div className="space-y-4">
          <Alert variant="danger">{error || 'Payment was not completed.'}</Alert>
          <Button onClick={() => { setStep(STEPS.idle); setError('') }} className="w-full">Try Again</Button>
        </div>
      )}

      <p className="text-center text-xs text-gray-400 mt-4">🔒 Secured by Safaricom M-Pesa</p>
    </div>
  )
}
