'use client'
import { useState, useRef, useEffect } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import Card from './Card'

export default function Column({
  column, activeCardId,
  onAddCard, onCardClick, onDeleteCard,
  onDeleteColumn, onRenameColumn, onSetWipLimit, onToggleCollapse,
  isCardVisible,
}) {
  const [addingCard,   setAddingCard]   = useState(false)
  const [newCardTitle, setNewCardTitle] = useState('')
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleVal,     setTitleVal]     = useState(column.title)
  const [menuOpen,     setMenuOpen]     = useState(false)
  const [wipInput,     setWipInput]     = useState(false)
  const [wipVal,       setWipVal]       = useState(column.wipLimit ?? '')

  const addRef   = useRef(null)
  const titleRef = useRef(null)
  const menuRef  = useRef(null)
  const wipRef   = useRef(null)

  const { setNodeRef, isOver } = useDroppable({ id: column.id, data: { type: 'column' } })

  useEffect(() => { if (addingCard)   addRef.current?.focus()   }, [addingCard])
  useEffect(() => { if (editingTitle) titleRef.current?.focus() }, [editingTitle])
  useEffect(() => { if (wipInput)     wipRef.current?.focus()   }, [wipInput])

  useEffect(() => {
    if (!menuOpen) return
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [menuOpen])

  const submitCard = () => {
    const t = newCardTitle.trim()
    if (t) onAddCard(column.id, t)
    setNewCardTitle('')
    setAddingCard(false)
  }

  const commitTitle = () => {
    const t = titleVal.trim()
    if (t && t !== column.title) onRenameColumn(column.id, t)
    else setTitleVal(column.title)
    setEditingTitle(false)
  }

  const commitWip = () => {
    const n = parseInt(wipVal, 10)
    onSetWipLimit(column.id, isNaN(n) || n < 1 ? null : n)
    setWipInput(false)
    setMenuOpen(false)
  }

  const cardCount  = column.cards.length
  const wipExceed  = column.wipLimit && cardCount > column.wipLimit
  const wipWarning = column.wipLimit && cardCount >= column.wipLimit && !wipExceed
  const wipPct     = column.wipLimit ? Math.min((cardCount / column.wipLimit) * 100, 100) : 0

  if (column.collapsed) {
    return (
      <section
        className="kanban-col collapsed"
        onClick={() => onToggleCollapse(column.id)}
        role="button"
        aria-label={`Expand ${column.title}`}
        title="Click to expand"
      >
        <div className="col-collapse-strip" style={{ borderTopColor: column.color }}>
          <div className="col-dot" style={{ background: column.color }} />
          <span className="col-title-vertical">{column.title}</span>
          <span className="col-count">{cardCount}</span>
        </div>
      </section>
    )
  }

  return (
    <section
      className={`kanban-col${isOver ? ' drag-over' : ''}${wipExceed ? ' wip-exceeded' : ''}`}
      aria-label={`${column.title} column`}
    >
      <header className="col-header" style={{ borderTopColor: column.color }}>
        <div className="col-dot" style={{ background: column.color }} />

        {editingTitle ? (
          <input
            ref={titleRef}
            className="col-title-input"
            value={titleVal}
            onChange={e => setTitleVal(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); commitTitle() }
              if (e.key === 'Escape') { setTitleVal(column.title); setEditingTitle(false) }
            }}
          />
        ) : (
          <h2 className="col-title" onDoubleClick={() => setEditingTitle(true)} title="Double-click to rename">
            {column.title}
          </h2>
        )}

        <span
          className={`col-count${wipExceed ? ' wip-over' : wipWarning ? ' wip-warn' : ''}`}
          title={column.wipLimit ? `${cardCount} / ${column.wipLimit} WIP limit` : `${cardCount} cards`}
        >
          {column.wipLimit ? `${cardCount}/${column.wipLimit}` : cardCount}
        </span>

        <div className="col-actions">
          <div className="col-menu-wrap" ref={menuRef}>
            <button className="btn-icon" onClick={() => setMenuOpen(o => !o)} aria-label="Column options">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/>
                <circle cx="12" cy="19" r="1" fill="currentColor"/>
              </svg>
            </button>
            {menuOpen && (
              <div className="col-menu anim-scale-in">
                <button onClick={() => { setEditingTitle(true); setMenuOpen(false) }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  Rename
                </button>
                {wipInput ? (
                  <div className="wip-input-row" onClick={e => e.stopPropagation()}>
                    <input
                      ref={wipRef}
                      type="number"
                      min="1"
                      value={wipVal}
                      onChange={e => setWipVal(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') commitWip(); if (e.key === 'Escape') setWipInput(false) }}
                      placeholder="Limit…"
                    />
                    <button onClick={commitWip}>Set</button>
                  </div>
                ) : (
                  <button onClick={() => setWipInput(true)}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                    {column.wipLimit ? `WIP limit (${column.wipLimit})` : 'Set WIP limit'}
                  </button>
                )}
                <button onClick={() => { onToggleCollapse(column.id); setMenuOpen(false) }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="15 18 9 12 15 6"/>
                  </svg>
                  Collapse
                </button>
                <div className="col-menu-sep" />
                <button className="danger" onClick={() => { onDeleteColumn(column.id); setMenuOpen(false) }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                    <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
                  </svg>
                  Delete column
                </button>
              </div>
            )}
          </div>

          <button className="btn-icon" onClick={() => onToggleCollapse(column.id)} aria-label="Collapse column" title="Collapse">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
        </div>
      </header>

      {column.wipLimit && (
        <div className="wip-track">
          <div
            className="wip-fill"
            style={{
              width: `${wipPct}%`,
              background: wipExceed ? 'var(--red)' : wipWarning ? 'var(--amber)' : 'var(--accent)',
            }}
          />
        </div>
      )}

      <SortableContext items={column.cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="col-cards" role="list">
          {column.cards.length === 0 && !addingCard && (
            <div className="empty-col">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="3"/>
                <line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="13" y2="13"/>
              </svg>
              <p>Drop cards here</p>
            </div>
          )}
          {column.cards.map(card => (
            <Card
              key={card.id}
              card={card}
              dimmed={!isCardVisible(card)}
              onClick={() => onCardClick(card, column)}
              onDelete={() => onDeleteCard(card.id)}
            />
          ))}
        </div>
      </SortableContext>

      <div className="col-footer">
        {addingCard ? (
          <div className="add-card-form">
            <textarea
              ref={addRef}
              className="add-card-input"
              value={newCardTitle}
              onChange={e => setNewCardTitle(e.target.value)}
              placeholder="Card title…"
              rows={2}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitCard() }
                if (e.key === 'Escape') { e.stopPropagation(); setAddingCard(false); setNewCardTitle('') }
              }}
            />
            <div className="add-card-actions">
              <button className="btn-primary" style={{ fontSize: 12, padding: '5px 11px' }} onClick={submitCard}>
                Add
              </button>
              <button className="btn-ghost" onClick={() => { setAddingCard(false); setNewCardTitle('') }}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            className="add-card-btn"
            onClick={() => setAddingCard(true)}
            aria-label={`Add card to ${column.title}`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add card
          </button>
        )}
      </div>
    </section>
  )
}
