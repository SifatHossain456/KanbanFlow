'use client'
import { memo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { LABEL_CONFIG, PRIORITY_CONFIG } from '@/lib/data'

function dueDateClass(date) {
  if (!date) return ''
  const diff = (new Date(date) - new Date()) / 86400000
  if (diff < 0)  return 'overdue'
  if (diff < 2)  return 'soon'
  return ''
}

function formatDue(date) {
  if (!date) return null
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function ChecklistBar({ checklist }) {
  if (!checklist?.length) return null
  const done  = checklist.filter(i => i.done).length
  const total = checklist.length
  const pct   = Math.round((done / total) * 100)
  return (
    <div className="card-checklist">
      <div className="card-checklist-bar">
        <div className="card-checklist-fill" style={{ width: `${pct}%`, background: pct === 100 ? 'var(--green)' : 'var(--accent)' }} />
      </div>
      <span className="card-checklist-count" style={{ color: pct === 100 ? 'var(--green)' : 'var(--t3)' }}>
        {done}/{total}
      </span>
    </div>
  )
}

const Card = memo(function Card({ card, onClick, onDelete, dimmed }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: card.id, data: { type: 'card', card } })

  const label    = card.label    ? LABEL_CONFIG[card.label]       : null
  const priority = card.priority ? PRIORITY_CONFIG[card.priority] : null
  const dueClass = dueDateClass(card.dueDate)

  const style = { transform: CSS.Transform.toString(transform), transition }

  return (
    <article
      ref={setNodeRef}
      style={{ ...style, opacity: isDragging ? 0.4 : dimmed ? 0.2 : 1, pointerEvents: dimmed ? 'none' : undefined }}
      {...attributes}
      {...listeners}
      role="listitem"
      className={`kanban-card${isDragging ? ' dragging' : ''}`}
      onClick={onClick}
      aria-label={card.title}
    >
      {card.coverColor && <div className="card-cover" style={{ background: card.coverColor }} />}

      <div className="card-body">
        <div className="card-top">
          {priority && (
            <span className="card-priority" style={{ color: priority.color }} title={priority.label}>
              {priority.icon}
            </span>
          )}
          <h3 className="card-title">
            {card.title || <em style={{ color: 'var(--t3)', fontWeight: 400, fontStyle: 'normal' }}>Untitled</em>}
          </h3>
          <button
            className="card-quick-del"
            onClick={e => { e.stopPropagation(); onDelete() }}
            aria-label="Delete card"
            title="Delete"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {card.description && (
          <p className="card-desc">{card.description}</p>
        )}

        <ChecklistBar checklist={card.checklist} />

        {(label || card.dueDate) && (
          <div className="card-meta">
            {label && (
              <span className="card-label" style={{ color: label.color, background: label.bg }}>
                {label.label}
              </span>
            )}
            {card.dueDate && (
              <span className={`card-due ${dueClass}`}>
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                {formatDue(card.dueDate)}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  )
})

export default Card

export function CardOverlay({ card }) {
  const label    = card.label    ? LABEL_CONFIG[card.label]       : null
  const priority = card.priority ? PRIORITY_CONFIG[card.priority] : null
  const dueClass = dueDateClass(card.dueDate)

  return (
    <article className="kanban-card drag-overlay">
      {card.coverColor && <div className="card-cover" style={{ background: card.coverColor }} />}
      <div className="card-body">
        <div className="card-top">
          {priority && <span className="card-priority" style={{ color: priority.color }}>{priority.icon}</span>}
          <h3 className="card-title">{card.title || 'Untitled'}</h3>
        </div>
        {card.description && <p className="card-desc">{card.description}</p>}
        <ChecklistBar checklist={card.checklist} />
        {(label || card.dueDate) && (
          <div className="card-meta">
            {label && <span className="card-label" style={{ color: label.color, background: label.bg }}>{label.label}</span>}
            {card.dueDate && (
              <span className={`card-due ${dueClass}`}>
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                {formatDue(card.dueDate)}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
