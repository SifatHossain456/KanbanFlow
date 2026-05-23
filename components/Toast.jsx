'use client'
import { useEffect, useRef } from 'react'

export function useToast(setToasts) {
  const genId = () => `t-${Date.now()}-${Math.random()}`

  return function addToast(msg, type = 'info', undoFn = null) {
    const id = genId()
    setToasts(prev => [...prev.slice(-3), { id, msg, type, undoFn }])
    const timer = setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, undoFn ? 5000 : 3000)
    return () => clearTimeout(timer)
  }
}

const ICONS = {
  success: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  error: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
  info: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="8"/><line x1="12" y1="12" x2="12" y2="16"/>
    </svg>
  ),
}

const TYPE_COLOR = { success: 'var(--green)', error: 'var(--red)', info: 'var(--accent-2)' }

function ToastItem({ toast, onRemove }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.animate([{ opacity: 0, transform: 'translateX(120%)' }, { opacity: 1, transform: 'translateX(0)' }], {
      duration: 220, easing: 'cubic-bezier(0.4,0,0.2,1)', fill: 'forwards',
    })
  }, [])

  const dismiss = () => {
    const el = ref.current
    if (!el) { onRemove(); return }
    el.animate([{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(120%)' }], {
      duration: 180, easing: 'ease-in', fill: 'forwards',
    }).onfinish = onRemove
  }

  return (
    <div ref={ref} className="toast" role="status" aria-live="polite">
      <span className="toast-icon" style={{ color: TYPE_COLOR[toast.type] }}>
        {ICONS[toast.type]}
      </span>
      <span className="toast-msg">{toast.msg}</span>
      {toast.undoFn && (
        <button className="toast-undo" onClick={() => { toast.undoFn(); dismiss() }}>
          Undo
        </button>
      )}
      <button className="toast-close" onClick={dismiss} aria-label="Dismiss">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
  )
}

export default function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null
  return (
    <div className="toast-container" aria-label="Notifications">
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onRemove={() => onRemove(t.id)} />
      ))}
    </div>
  )
}
