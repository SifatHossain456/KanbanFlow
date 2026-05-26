'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { LABEL_CONFIG, PRIORITY_CONFIG, COVER_COLORS, genId } from '@/lib/data'

export default function CardModal({ card, columnTitle, onSave, onDelete, onClose }) {
  const [title,       setTitle]       = useState(card.title)
  const [description, setDescription] = useState(card.description)
  const [label,       setLabel]       = useState(card.label)
  const [priority,    setPriority]    = useState(card.priority)
  const [dueDate,     setDueDate]     = useState(card.dueDate ?? '')
  const [coverColor,  setCoverColor]  = useState(card.coverColor ?? null)
  const [checklist,   setChecklist]   = useState(card.checklist ?? [])
  const [newItem,     setNewItem]     = useState('')
  const titleRef   = useRef(null)
  const newItemRef = useRef(null)

  useEffect(() => { titleRef.current?.focus() }, [])

  const buildCard = useCallback(() => ({
    ...card, title, description, label, priority,
    dueDate: dueDate || null, coverColor, checklist,
  }), [card, title, description, label, priority, dueDate, coverColor, checklist])

  const handleSave = useCallback(() => { onSave(buildCard()) }, [buildCard, onSave])

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); handleSave() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleSave])

  const addCheckItem = () => {
    const t = newItem.trim()
    if (!t) return
    setChecklist(prev => [...prev, { id: genId(), text: t, done: false }])
    setNewItem('')
    newItemRef.current?.focus()
  }

  const toggleCheck = (id) => setChecklist(prev => prev.map(i => i.id === id ? { ...i, done: !i.done } : i))
  const deleteCheck = (id) => setChecklist(prev => prev.filter(i => i.id !== id))

  const doneCount = checklist.filter(i => i.done).length
  const checkPct  = checklist.length > 0 ? Math.round((doneCount / checklist.length) * 100) : 0

  const modalRef = useRef(null)

  useEffect(() => {
    const modal = modalRef.current
    if (!modal) return
    const focusable = () => Array.from(modal.querySelectorAll(
      'a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])'
    ))
    const trap = (e) => {
      if (e.key !== 'Tab') return
      const els = focusable()
      if (!els.length) return
      const first = els[0]
      const last  = els[els.length - 1]
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus() }
      } else {
        if (document.activeElement === last)  { e.preventDefault(); first.focus() }
      }
    }
    modal.addEventListener('keydown', trap)
    return () => modal.removeEventListener('keydown', trap)
  }, [])

  return (
    <div
      className="modal-backdrop"
      onClick={e => { if (e.target === e.currentTarget) handleSave() }}
      role="dialog"
      aria-modal="true"
      aria-label="Edit card"
      ref={modalRef}
    >
      <div className="modal" onClick={e => e.stopPropagation()}>

        {coverColor && <div className="modal-cover" style={{ background: coverColor }} />}

        <header className="modal-header">
          <div className="modal-header-inner">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--t3)" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="3"/>
              <line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="13" y2="13"/>
            </svg>
            <input
              ref={titleRef}
              className="modal-title-input"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Card title…"
              aria-label="Card title"
            />
          </div>
          <button className="btn-icon" onClick={handleSave} aria-label="Save and close">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </header>

        <div className="modal-body">
          <p className="modal-col-hint">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
            in <strong>{columnTitle}</strong>
          </p>

          {/* Cover color */}
          <div className="field-section">
            <p className="field-label">Cover color</p>
            <div className="cover-picker">
              <button
                className={`cover-swatch none-swatch${coverColor === null ? ' active' : ''}`}
                onClick={() => setCoverColor(null)}
                title="None"
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
              {COVER_COLORS.map(c => (
                <button
                  key={c}
                  className={`cover-swatch${coverColor === c ? ' active' : ''}`}
                  style={{ background: c }}
                  onClick={() => setCoverColor(c)}
                  title={c}
                />
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="field-section">
            <p className="field-label">Description</p>
            <textarea
              className="field-textarea"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Add a more detailed description…"
              rows={3}
            />
          </div>

          {/* Label */}
          <div className="field-section">
            <p className="field-label">Label</p>
            <div className="chip-group">
              {Object.entries(LABEL_CONFIG).map(([key, cfg]) => (
                <button
                  key={key}
                  className={`chip${label === key ? ' active' : ''}`}
                  style={{
                    color: cfg.color,
                    background:   label === key ? cfg.bg          : 'transparent',
                    borderColor:  label === key ? cfg.color       : 'var(--border-2)',
                  }}
                  onClick={() => setLabel(label === key ? null : key)}
                >
                  {cfg.label}
                </button>
              ))}
            </div>
          </div>

          {/* Priority */}
          <div className="field-section">
            <p className="field-label">Priority</p>
            <div className="chip-group">
              {Object.entries(PRIORITY_CONFIG).map(([key, cfg]) => (
                <button
                  key={key}
                  className={`chip${priority === key ? ' active' : ''}`}
                  style={{
                    color:       cfg.color,
                    background:  priority === key ? `${cfg.color}18`   : 'transparent',
                    borderColor: priority === key ? cfg.color          : 'var(--border-2)',
                  }}
                  onClick={() => setPriority(priority === key ? null : key)}
                >
                  {cfg.icon} {cfg.label}
                </button>
              ))}
            </div>
          </div>

          {/* Due date */}
          <div className="field-section">
            <p className="field-label">Due date</p>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="date"
                className="field-input"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                style={{ colorScheme: 'dark', width: 'auto' }}
              />
              {dueDate && (
                <button className="btn-ghost" style={{ padding: '5px 9px' }} onClick={() => setDueDate('')}>Clear</button>
              )}
            </div>
          </div>

          {/* Checklist */}
          <div className="field-section">
            <div className="checklist-header">
              <p className="field-label">Checklist</p>
              {checklist.length > 0 && (
                <span className="checklist-count" style={{ color: checkPct === 100 ? 'var(--green)' : 'var(--t3)' }}>
                  {doneCount}/{checklist.length}
                </span>
              )}
            </div>

            {checklist.length > 0 && (
              <div className="modal-check-bar">
                <div
                  className="modal-check-fill"
                  style={{ width: `${checkPct}%`, background: checkPct === 100 ? 'var(--green)' : 'var(--accent)' }}
                />
              </div>
            )}

            <div className="checklist-items">
              {checklist.map(item => (
                <div key={item.id} className="checklist-item">
                  <button
                    className={`check-box${item.done ? ' checked' : ''}`}
                    onClick={() => toggleCheck(item.id)}
                    aria-checked={item.done}
                    role="checkbox"
                  >
                    {item.done && (
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    )}
                  </button>
                  <span className={`check-text${item.done ? ' done' : ''}`}>{item.text}</span>
                  <button
                    className="check-del"
                    onClick={() => deleteCheck(item.id)}
                    aria-label="Remove item"
                  >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>
              ))}
              <div className="checklist-add">
                <div className="check-box-placeholder" />
                <input
                  ref={newItemRef}
                  className="check-add-input"
                  value={newItem}
                  onChange={e => setNewItem(e.target.value)}
                  placeholder="Add an item…"
                  onKeyDown={e => {
                    if (e.key === 'Enter') { e.preventDefault(); addCheckItem() }
                    if (e.key === 'Escape') { e.stopPropagation(); setNewItem('') }
                  }}
                />
                {newItem && (
                  <button className="btn-ghost" style={{ padding: '3px 8px', fontSize: 11 }} onClick={addCheckItem}>
                    Add
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <footer className="modal-footer">
          <button className="btn-danger" onClick={onDelete}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14H6L5 6"/>
              <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
            </svg>
            Delete
          </button>
          <button className="btn-primary" onClick={handleSave}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Save
          </button>
        </footer>
      </div>
    </div>
  )
}
