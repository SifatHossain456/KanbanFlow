'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { LABEL_CONFIG, PRIORITY_CONFIG } from '@/lib/data'

export default function CardModal({ card, columnTitle, onSave, onDelete, onClose }) {
  const [title,       setTitle]       = useState(card.title)
  const [description, setDescription] = useState(card.description)
  const [label,       setLabel]       = useState(card.label)
  const [priority,    setPriority]    = useState(card.priority)
  const [dueDate,     setDueDate]     = useState(card.dueDate ?? '')
  const titleRef = useRef(null)

  useEffect(() => { titleRef.current?.focus() }, [])

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') handleSave() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })

  const handleSave = useCallback(() => {
    onSave({ ...card, title, description, label, priority, dueDate: dueDate || null })
  }, [card, title, description, label, priority, dueDate, onSave])

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) handleSave()
  }

  return (
    <div className="modal-backdrop" onClick={handleBackdrop} role="dialog" aria-modal aria-label="Edit card">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--t3)" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="3"/>
              <line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="13" y2="13"/>
            </svg>
            <input
              ref={titleRef}
              className="modal-title-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Card title…"
            />
          </div>
          <button className="btn-icon" onClick={handleSave} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </header>

        <div className="modal-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--t3)" strokeWidth="2">
              <path d="M3 7h18M3 12h18M3 17h12"/>
            </svg>
            <span style={{ fontSize: 12, color: 'var(--t3)', fontWeight: 700 }}>in column </span>
            <span style={{ fontSize: 12, color: 'var(--t2)', fontWeight: 700 }}>{columnTitle}</span>
          </div>

          <div>
            <p className="field-label">Description</p>
            <textarea
              className="field-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a more detailed description…"
              rows={4}
            />
          </div>

          <div>
            <p className="field-label">Label</p>
            <div className="chip-group">
              {Object.entries(LABEL_CONFIG).map(([key, cfg]) => (
                <button
                  key={key}
                  className={`chip${label === key ? ' active' : ''}`}
                  style={{ color: cfg.color, background: label === key ? cfg.bg : 'transparent', borderColor: label === key ? cfg.color : 'var(--border-2)' }}
                  onClick={() => setLabel(label === key ? null : key)}
                >
                  {cfg.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="field-label">Priority</p>
            <div className="chip-group">
              {Object.entries(PRIORITY_CONFIG).map(([key, cfg]) => (
                <button
                  key={key}
                  className={`chip${priority === key ? ' active' : ''}`}
                  style={{
                    color: cfg.color,
                    background: priority === key ? `${cfg.color}18` : 'transparent',
                    borderColor: priority === key ? cfg.color : 'var(--border-2)',
                  }}
                  onClick={() => setPriority(key)}
                >
                  {cfg.icon} {cfg.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="field-label">Due Date</p>
            <input
              type="date"
              className="field-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              style={{ colorScheme: 'dark', width: 'auto' }}
            />
          </div>
        </div>

        <footer className="modal-footer">
          <button className="btn-danger" onClick={onDelete}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
            Delete card
          </button>
          <button className="btn-primary" onClick={handleSave}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Save changes
          </button>
        </footer>
      </div>
    </div>
  )
}
