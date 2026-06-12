import { useUIStore } from '../../store/uiStore.js'

const ICONS = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' }
const COLORS = {
  success: 'bg-emerald-500',
  error:   'bg-red-500',
  info:    'bg-blue-500',
  warning: 'bg-amber-500',
}

export default function ToastContainer() {
  const { toasts, removeToast } = useUIStore()

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-white text-sm font-medium max-w-xs animate-bounce-in pointer-events-auto ${COLORS[t.type] || COLORS.info}`}
          onClick={() => removeToast(t.id)}>
          <span className="text-base">{ICONS[t.type] || ICONS.info}</span>
          <span className="flex-1">{t.message}</span>
          <button className="text-white/70 hover:text-white text-lg leading-none cursor-pointer">×</button>
        </div>
      ))}
    </div>
  )
}
