'use client'
import { useReducer, useState, useEffect, useCallback } from 'react'
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors,
  closestCorners,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { DEFAULT_STATE, createBoard, createColumn, createCard, genId, COLUMN_COLORS } from '@/lib/data'
import Navbar    from '@/components/Navbar'
import Column    from '@/components/Column'
import CardModal from '@/components/CardModal'
import { CardOverlay } from '@/components/Card'

const STORAGE_KEY = 'kanbanflow-v1'

function reducer(state, action) {
  switch (action.type) {
    case 'INIT': return action.state

    case 'CREATE_BOARD': {
      const board = createBoard({ title: 'New Board', columns: [
        createColumn({ title: 'To Do',       color: '#60a5fa' }),
        createColumn({ title: 'In Progress', color: '#fbbf24' }),
        createColumn({ title: 'Done',        color: '#34d399' }),
      ]})
      return { ...state, activeBoardId: board.id, boards: [...state.boards, board] }
    }

    case 'SELECT_BOARD':
      return { ...state, activeBoardId: action.id }

    case 'DELETE_BOARD': {
      const remaining = state.boards.filter(b => b.id !== action.id)
      const nextActive = remaining.find(b => b.id !== action.id)?.id ?? remaining[0]?.id
      return { ...state, boards: remaining, activeBoardId: nextActive ?? state.activeBoardId }
    }

    case 'RENAME_BOARD':
      return { ...state, boards: state.boards.map(b => b.id === action.id ? { ...b, title: action.title } : b) }

    case 'ADD_COLUMN': {
      const color = COLUMN_COLORS[Math.floor(Math.random() * COLUMN_COLORS.length)]
      const col   = createColumn({ title: 'New Column', color })
      return {
        ...state,
        boards: state.boards.map(b =>
          b.id === state.activeBoardId ? { ...b, columns: [...b.columns, col] } : b
        ),
      }
    }

    case 'DELETE_COLUMN':
      return {
        ...state,
        boards: state.boards.map(b =>
          b.id === state.activeBoardId
            ? { ...b, columns: b.columns.filter(c => c.id !== action.id) }
            : b
        ),
      }

    case 'RENAME_COLUMN':
      return {
        ...state,
        boards: state.boards.map(b =>
          b.id === state.activeBoardId
            ? { ...b, columns: b.columns.map(c => c.id === action.id ? { ...c, title: action.title } : c) }
            : b
        ),
      }

    case 'ADD_CARD': {
      const card = createCard({ title: action.title })
      return {
        ...state,
        boards: state.boards.map(b =>
          b.id === state.activeBoardId
            ? { ...b, columns: b.columns.map(c => c.id === action.colId ? { ...c, cards: [...c.cards, card] } : c) }
            : b
        ),
      }
    }

    case 'UPDATE_CARD':
      return {
        ...state,
        boards: state.boards.map(b =>
          b.id === state.activeBoardId
            ? { ...b, columns: b.columns.map(c => ({ ...c, cards: c.cards.map(card => card.id === action.card.id ? action.card : card) })) }
            : b
        ),
      }

    case 'DELETE_CARD':
      return {
        ...state,
        boards: state.boards.map(b =>
          b.id === state.activeBoardId
            ? { ...b, columns: b.columns.map(c => ({ ...c, cards: c.cards.filter(card => card.id !== action.id) })) }
            : b
        ),
      }

    case 'MOVE_CARD': {
      const { cardId, fromColId, toColId, toIndex } = action
      const board = state.boards.find(b => b.id === state.activeBoardId)
      const fromCol = board.columns.find(c => c.id === fromColId)
      const card    = fromCol.cards.find(c => c.id === cardId)
      const newCols = board.columns.map(col => {
        if (col.id === fromColId && col.id === toColId) {
          const withoutCard = col.cards.filter(c => c.id !== cardId)
          const insertAt    = toIndex ?? withoutCard.length
          const newCards    = [...withoutCard]
          newCards.splice(insertAt, 0, card)
          return { ...col, cards: newCards }
        }
        if (col.id === fromColId) return { ...col, cards: col.cards.filter(c => c.id !== cardId) }
        if (col.id === toColId) {
          const insertAt = toIndex ?? col.cards.length
          const newCards = [...col.cards]
          newCards.splice(insertAt, 0, card)
          return { ...col, cards: newCards }
        }
        return col
      })
      return { ...state, boards: state.boards.map(b => b.id === state.activeBoardId ? { ...b, columns: newCols } : b) }
    }

    case 'REORDER_CARDS': {
      const { colId, oldIdx, newIdx } = action
      return {
        ...state,
        boards: state.boards.map(b =>
          b.id === state.activeBoardId
            ? { ...b, columns: b.columns.map(c => c.id === colId ? { ...c, cards: arrayMove(c.cards, oldIdx, newIdx) } : c) }
            : b
        ),
      }
    }

    default: return state
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export default function Home() {
  const [state,    dispatch] = useReducer(reducer, DEFAULT_STATE)
  const [hydrated, setHydrated] = useState(false)
  const [activeCard,   setActiveCard]   = useState(null)
  const [activeColId,  setActiveColId]  = useState(null)
  const [modalData,    setModalData]    = useState(null)

  useEffect(() => {
    const saved = load()
    if (saved) dispatch({ type: 'INIT', state: saved })
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state, hydrated])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const activeBoard = state.boards.find(b => b.id === state.activeBoardId)

  const findCardLocation = useCallback((cardId) => {
    for (const col of (activeBoard?.columns ?? [])) {
      const idx = col.cards.findIndex(c => c.id === cardId)
      if (idx !== -1) return { col, idx }
    }
    return null
  }, [activeBoard])

  const onDragStart = ({ active }) => {
    const loc = findCardLocation(active.id)
    if (loc) {
      setActiveCard(loc.col.cards[loc.idx])
      setActiveColId(loc.col.id)
    }
  }

  const onDragOver = ({ active, over }) => {
    if (!over || !activeCard) return
    const overIsCard   = !!findCardLocation(over.id)
    const overIsColumn = activeBoard?.columns.some(c => c.id === over.id)
    const fromLoc      = findCardLocation(active.id)
    if (!fromLoc) return

    if (overIsCard) {
      const toLoc = findCardLocation(over.id)
      if (!toLoc) return
      if (fromLoc.col.id === toLoc.col.id) return
      dispatch({ type: 'MOVE_CARD', cardId: active.id, fromColId: fromLoc.col.id, toColId: toLoc.col.id, toIndex: toLoc.idx })
    } else if (overIsColumn && fromLoc.col.id !== over.id) {
      dispatch({ type: 'MOVE_CARD', cardId: active.id, fromColId: fromLoc.col.id, toColId: over.id, toIndex: undefined })
    }
  }

  const onDragEnd = ({ active, over }) => {
    setActiveCard(null)
    setActiveColId(null)
    if (!over) return

    const fromLoc = findCardLocation(active.id)
    const toLoc   = findCardLocation(over.id)
    if (fromLoc && toLoc && fromLoc.col.id === toLoc.col.id && fromLoc.idx !== toLoc.idx) {
      dispatch({ type: 'REORDER_CARDS', colId: fromLoc.col.id, oldIdx: fromLoc.idx, newIdx: toLoc.idx })
    }
  }

  const openModal = (card, column) => setModalData({ card, column })
  const closeModal = () => setModalData(null)

  const totalCards = activeBoard?.columns.reduce((s, c) => s + c.cards.length, 0) ?? 0
  const doneCol    = activeBoard?.columns.find(c => c.title.toLowerCase() === 'done')
  const doneCount  = doneCol?.cards.length ?? 0

  if (!hydrated) return null

  return (
    <main className="kanban-shell">
      <Navbar
        boards={state.boards}
        activeBoardId={state.activeBoardId}
        onSelectBoard={(id)      => dispatch({ type: 'SELECT_BOARD', id })}
        onNewBoard={() => dispatch({ type: 'CREATE_BOARD' })}
        onDeleteBoard={(id)      => dispatch({ type: 'DELETE_BOARD', id })}
        onRenameBoard={(id, title) => dispatch({ type: 'RENAME_BOARD', id, title })}
      />

      <div className="stats-bar" aria-label="Board statistics">
        <div className="stat-item">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="3"/>
          </svg>
          <strong>{activeBoard?.columns.length ?? 0}</strong> columns
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
          </svg>
          <strong>{totalCards}</strong> total cards
        </div>
        {doneCount > 0 && (
          <>
            <div className="stat-divider" />
            <div className="stat-item" style={{ color: 'var(--green)' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <strong>{doneCount}</strong> done
            </div>
          </>
        )}
        <div style={{ marginLeft: 'auto' }}>
          <button
            className="btn-ghost"
            onClick={() => dispatch({ type: 'ADD_COLUMN' })}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add column
          </button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        <div className="kanban-body">
          {!activeBoard || activeBoard.columns.length === 0 ? (
            <div className="empty-board anim-fade-in">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--t4)" strokeWidth="1.5">
                <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
                <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
              </svg>
              <h2>No columns yet</h2>
              <p>Add a column to get started</p>
              <button className="btn-primary" style={{ marginTop: 8 }} onClick={() => dispatch({ type: 'ADD_COLUMN' })}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Add first column
              </button>
            </div>
          ) : (
            <div className="kanban-board">
              {activeBoard.columns.map(col => (
                <Column
                  key={col.id}
                  column={col}
                  activeCardId={activeCard?.id}
                  onAddCard={(colId, title) => dispatch({ type: 'ADD_CARD', colId, title })}
                  onCardClick={openModal}
                  onDeleteColumn={(id) => dispatch({ type: 'DELETE_COLUMN', id })}
                  onRenameColumn={(id, title) => dispatch({ type: 'RENAME_COLUMN', id, title })}
                />
              ))}
              <button className="add-col-btn" onClick={() => dispatch({ type: 'ADD_COLUMN' })}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Add column
              </button>
            </div>
          )}
        </div>

        <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.18,0.67,0.6,1.22)' }}>
          {activeCard ? <CardOverlay card={activeCard} /> : null}
        </DragOverlay>
      </DndContext>

      {modalData && (
        <CardModal
          card={modalData.card}
          columnTitle={modalData.column.title}
          onSave={(updated) => { dispatch({ type: 'UPDATE_CARD', card: updated }); closeModal() }}
          onDelete={() => { dispatch({ type: 'DELETE_CARD', id: modalData.card.id }); closeModal() }}
          onClose={closeModal}
        />
      )}
    </main>
  )
}
