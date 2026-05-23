'use client'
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
  const d = new Date(date)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function Card({ card, onClick, isDragOverlay }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: card.id, data: { type: 'card', card } })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const label    = card.label    ? LABEL_CONFIG[card.label]       : null
  const priority = card.priority ? PRIORITY_CONFIG[card.priority] : null
  const dueClass = dueDateClass(card.dueDate)

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`kanban-card${isDragging ? ' dragging' : ''}${isDragOverlay ? ' drag-overlay' : ''}`}
      onClick={onClick}
      aria-label={card.title}
    >
      <div className="card-top">
        <h3 className="card-title">{card.title || <span style={{ color: 'var(--t3)', fontStyle: 'italic', fontWeight: 400 }}>Untitled</span>}</h3>
        {priority && (
          <span className="card-priority" style={{ color: priority.color }} title={priority.label}>
            {priority.icon}
          </span>
        )}
      </div>

      {card.description && (
        <p className="card-desc-preview">{card.description}</p>
      )}

      {(label || card.dueDate) && (
        <div className="card-meta" style={{ marginTop: card.description ? '8px' : '0' }}>
          {label && (
            <span
              className="card-label"
              style={{ color: label.color, background: label.bg }}
            >
              {label.label}
            </span>
          )}
          {card.dueDate && (
            <span className={`card-due ${dueClass}`}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {formatDue(card.dueDate)}
            </span>
          )}
        </div>
      )}
    </article>
  )
}

export function CardOverlay({ card }) {
  const label    = card.label    ? LABEL_CONFIG[card.label]       : null
  const priority = card.priority ? PRIORITY_CONFIG[card.priority] : null
  const dueClass = dueDateClass(card.dueDate)

  return (
    <article className="kanban-card drag-overlay" aria-hidden>
      <div className="card-top">
        <h3 className="card-title">{card.title || 'Untitled'}</h3>
        {priority && (
          <span className="card-priority" style={{ color: priority.color }}>{priority.icon}</span>
        )}
      </div>
      {card.description && <p className="card-desc-preview">{card.description}</p>}
      {(label || card.dueDate) && (
        <div className="card-meta" style={{ marginTop: card.description ? '8px' : '0' }}>
          {label && (
            <span className="card-label" style={{ color: label.color, background: label.bg }}>
              {label.label}
            </span>
          )}
          {card.dueDate && (
            <span className={`card-due ${dueClass}`}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {formatDue(card.dueDate)}
            </span>
          )}
        </div>
      )}
    </article>
  )
}
