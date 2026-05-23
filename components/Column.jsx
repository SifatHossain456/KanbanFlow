'use client'
import { useState, useRef, useEffect } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import Card from './Card'

export default function Column({ column, onAddCard, onCardClick, onDeleteColumn, onRenameColumn, activeCardId }) {
  const [addingCard,   setAddingCard]   = useState(false)
  const [newCardTitle, setNewCardTitle] = useState('')
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleVal,     setTitleVal]     = useState(column.title)
  const textareaRef = useRef(null)
  const titleInputRef = useRef(null)

  const { setNodeRef, isOver } = useDroppable({ id: column.id, data: { type: 'column' } })

  useEffect(() => {
    if (addingCard) textareaRef.current?.focus()
  }, [addingCard])

  useEffect(() => {
    if (editingTitle) titleInputRef.current?.focus()
  }, [editingTitle])

  const submitCard = () => {
    const t = newCardTitle.trim()
    if (t) onAddCard(column.id, t)
    setNewCardTitle('')
    setAddingCard(false)
  }

  const handleTitleKey = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      commitTitle()
    }
    if (e.key === 'Escape') {
      setTitleVal(column.title)
      setEditingTitle(false)
    }
  }

  const commitTitle = () => {
    const t = titleVal.trim()
    if (t && t !== column.title) onRenameColumn(column.id, t)
    else setTitleVal(column.title)
    setEditingTitle(false)
  }

  const cardIds = column.cards.map(c => c.id)

  return (
    <section
      className={`kanban-col${isOver ? ' drag-over' : ''}`}
      aria-label={`${column.title} column`}
    >
      <header className="col-header">
        <div className="col-dot" style={{ background: column.color }} />
        {editingTitle ? (
          <input
            ref={titleInputRef}
            className="col-title-input"
            value={titleVal}
            onChange={(e) => setTitleVal(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={handleTitleKey}
          />
        ) : (
          <h2
            className="col-title"
            onDoubleClick={() => setEditingTitle(true)}
            title="Double-click to rename"
          >
            {column.title}
          </h2>
        )}
        <span className="col-count">{column.cards.length}</span>
        <button
          className="btn-icon"
          onClick={() => onDeleteColumn(column.id)}
          aria-label={`Delete ${column.title} column`}
          title="Delete column"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </header>

      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="col-cards" role="list">
          {column.cards.length === 0 && !addingCard && (
            <div className="empty-col">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="3"/>
                <line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="13" y2="13"/>
              </svg>
              <p>No cards yet</p>
            </div>
          )}
          {column.cards.map(card => (
            <Card
              key={card.id}
              card={card}
              onClick={() => onCardClick(card, column)}
              isDragging={activeCardId === card.id}
            />
          ))}
        </div>
      </SortableContext>

      <div className="col-footer">
        {addingCard ? (
          <div className="add-card-form">
            <textarea
              ref={textareaRef}
              className="add-card-input"
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Card title…"
              rows={2}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitCard() }
                if (e.key === 'Escape') { setAddingCard(false); setNewCardTitle('') }
              }}
            />
            <div className="add-card-actions">
              <button className="btn-primary" style={{ fontSize: 12, padding: '5px 11px' }} onClick={submitCard}>
                Add card
              </button>
              <button
                className="btn-ghost"
                onClick={() => { setAddingCard(false); setNewCardTitle('') }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button className="btn-ghost" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setAddingCard(true)}>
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
