// ─── Button ───────────────────────────────────────────────────────────────────
export function Button({ variant = 'primary', size = 'md', className = '', disabled, loading, children, ...props }) {
  const variants = {
    primary:   'bg-blue-500 text-white hover:bg-blue-600 shadow-sm',
    secondary: 'bg-white text-blue-600 border border-blue-200 hover:bg-blue-50',
    ghost:     'bg-transparent text-gray-600 hover:bg-gray-100',
    danger:    'bg-red-500 text-white hover:bg-red-600',
    success:   'bg-emerald-500 text-white hover:bg-emerald-600',
    outline:   'bg-transparent text-gray-700 border border-gray-300 hover:bg-gray-50',
    warning:   'bg-amber-500 text-white hover:bg-amber-600',
  }
  const sizes = {
    xs: 'px-2.5 py-1 text-xs',
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  }
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all active:scale-[0.98] cursor-pointer ${variants[variant]} ${sizes[size]} ${(disabled || loading) ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      {...props}>
      {loading ? <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : null}
      {children}
    </button>
  )
}

// ─── Input ────────────────────────────────────────────────────────────────────
export function Input({ label, error, icon, rightIcon, className = '', wrapperClass = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1 ${wrapperClass}`}>
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">{icon}</span>}
        <input
          className={`w-full ${icon ? 'pl-9' : 'pl-3.5'} ${rightIcon ? 'pr-10' : 'pr-3.5'} py-2.5 text-sm border ${error ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200 focus:border-blue-400'} rounded-lg bg-white focus:outline-none focus:ring-2 transition-all placeholder:text-gray-400 ${className}`}
          {...props}
        />
        {rightIcon && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{rightIcon}</span>}
      </div>
      {error && <p className="text-xs text-red-500 flex items-center gap-1">⚠ {error}</p>}
    </div>
  )
}

// ─── Textarea ────────────────────────────────────────────────────────────────
export function Textarea({ label, error, className = '', wrapperClass = '', rows = 4, ...props }) {
  return (
    <div className={`flex flex-col gap-1 ${wrapperClass}`}>
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <textarea
        rows={rows}
        className={`w-full px-3.5 py-2.5 text-sm border ${error ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-200 focus:border-blue-400'} rounded-lg bg-white focus:outline-none focus:ring-2 transition-all resize-none placeholder:text-gray-400 ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-500">⚠ {error}</p>}
    </div>
  )
}

// ─── Select ───────────────────────────────────────────────────────────────────
export function Select({ label, error, options = [], className = '', wrapperClass = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1 ${wrapperClass}`}>
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <select
        className={`w-full px-3.5 py-2.5 text-sm border ${error ? 'border-red-400' : 'border-gray-300 focus:ring-blue-200 focus:border-blue-400'} rounded-lg bg-white focus:outline-none focus:ring-2 transition-all cursor-pointer ${className}`}
        {...props}>
        {options.map(o => (
          <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
        ))}
      </select>
      {error && <p className="text-xs text-red-500">⚠ {error}</p>}
    </div>
  )
}

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ variant = 'default', size = 'sm', children, className = '' }) {
  const variants = {
    verified:   'bg-emerald-50 text-emerald-700 border-emerald-200',
    vacant:     'bg-sky-50 text-sky-700 border-sky-200',
    occupied:   'bg-gray-100 text-gray-600 border-gray-200',
    pending:    'bg-amber-50 text-amber-700 border-amber-200',
    featured:   'bg-orange-50 text-orange-700 border-orange-200',
    danger:     'bg-red-50 text-red-700 border-red-200',
    default:    'bg-gray-100 text-gray-600 border-gray-200',
    blue:       'bg-blue-50 text-blue-700 border-blue-200',
    green:      'bg-emerald-50 text-emerald-700 border-emerald-200',
    purple:     'bg-purple-50 text-purple-700 border-purple-200',
  }
  const sizes = { sm: 'px-2 py-0.5 text-xs', md: 'px-2.5 py-1 text-sm' }
  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-medium border ${variants[variant]} ${sizes[size]} ${className}`}>
      {children}
    </span>
  )
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = 'md', footer }) {
  if (!open) return null
  const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(0,0,0,0.45)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${sizes[size]} max-h-[90vh] flex flex-col animate-bounce-in`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-900 font-heading">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 text-xl leading-none transition-all cursor-pointer">×</button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-gray-100 flex-shrink-0">{footer}</div>}
      </div>
    </div>
  )
}

// ─── Spinner ────────────────────────────────────────────────────────────────
export function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-2', lg: 'w-12 h-12 border-3' }
  return (
    <div className={`${sizes[size]} border-blue-500 border-t-transparent rounded-full animate-spin ${className}`} />
  )
}

export function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <Spinner size="lg" />
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  )
}

// ─── EmptyState ────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-4">
      <div className="text-5xl mb-4 opacity-80">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2 font-heading">{title}</h3>
      <p className="text-sm text-gray-500 max-w-xs mb-6 leading-relaxed">{description}</p>
      {action}
    </div>
  )
}

// ─── Stars ────────────────────────────────────────────────────────────────────
export function Stars({ rating, count, size = 'sm' }) {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5
  const empty = 5 - full - (half ? 1 : 0)
  const sz = size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : 'text-base'
  return (
    <span className={`inline-flex items-center gap-0.5 ${sz}`}>
      {'★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty)}
      {count !== undefined && <span className="text-gray-500 ml-1 font-normal">{rating?.toFixed(1)} ({count})</span>}
    </span>
  )
}

export function StarRating({ value, onChange }) {
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(s => (
        <button key={s} type="button" onClick={() => onChange(s)}
          className={`text-2xl cursor-pointer transition-colors ${s <= value ? 'text-amber-400' : 'text-gray-300 hover:text-amber-300'}`}>
          ★
        </button>
      ))}
    </div>
  )
}

// ─── Card skeleton ────────────────────────────────────────────────────────────
export function PropertySkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="skeleton h-44 w-full" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-5 w-1/3 rounded mt-3" />
      </div>
    </div>
  )
}

// ─── Alert ────────────────────────────────────────────────────────────────────
export function Alert({ variant = 'info', children, className = '' }) {
  const variants = {
    info:    'bg-blue-50 border-blue-200 text-blue-800',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    danger:  'bg-red-50 border-red-200 text-red-800',
  }
  const icons = { info: 'ℹ️', success: '✅', warning: '⚠️', danger: '❌' }
  return (
    <div className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-sm ${variants[variant]} ${className}`}>
      <span className="text-base flex-shrink-0 mt-0.5">{icons[variant]}</span>
      <div>{children}</div>
    </div>
  )
}

// ─── Pagination ────────────────────────────────────────────────────────────
export function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null
  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button onClick={() => onPage(page - 1)} disabled={page <= 1}
        className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all">← Prev</button>
      {Array.from({ length: Math.min(5, pages) }, (_, i) => {
        const p = page <= 3 ? i + 1 : page + i - 2
        if (p < 1 || p > pages) return null
        return (
          <button key={p} onClick={() => onPage(p)}
            className={`w-9 h-9 text-sm rounded-lg border transition-all cursor-pointer ${p === page ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-300 hover:bg-gray-50'}`}>
            {p}
          </button>
        )
      })}
      <button onClick={() => onPage(page + 1)} disabled={page >= pages}
        className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all">Next →</button>
    </div>
  )
}

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', variant = 'danger', loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm"
      footer={
        <div className="flex gap-3">
          <Button variant={variant} onClick={onConfirm} loading={loading} className="flex-1">{confirmLabel}</Button>
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
        </div>
      }>
      <p className="text-sm text-gray-600">{message}</p>
    </Modal>
  )
}
