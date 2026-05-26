'use client'
import { useReducer, useState, useEffect, useCallback, useRef } from 'react'
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors, closestCorners,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { DEFAULT_STATE, createBoard, createColumn, createCard, COLUMN_COLORS } from '@/lib/data'
import Navbar    from '@/components/Navbar'
import Toolbar   from '@/components/Toolbar'
import Column    from '@/components/Column'
import CardModal from '@/components/CardModal'
import ToastContainer, { useToast } from '@/components/Toast'
import { CardOverlay } from '@/components/Card'

const STORAGE_KEY = 'kanbanflow-v2'

// ─── Helpers ────────────────────────────────────────────────────────────────

function mapActiveBoard(state, fn) {
  return {
    ...state,
    boards: state.boards.map(b => b.id === state.activeBoardId ? fn(b) : b),
  }
}

function mapColumns(board, fn) {
  return { ...board, columns: board.columns.map(fn) }
}

function mapCards(col, fn) {
  return { ...col, cards: col.cards.map(fn) }
}

// ─── Reducer ────────────────────────────────────────────────────────────────

function reducer(state, action) {
  switch (action.type) {
    case 'INIT': return action.state

    case 'CREATE_BOARD': {
      const board = createBoard({
        title: 'New Board',
        columns: [
          createColumn({ title: 'To Do',       color: '#60a5fa' }),
          createColumn({ title: 'In Progress', color: '#fbbf24' }),
          createColumn({ title: 'Done',        color: '#34d399' }),
        ],
      })
      return { activeBoardId: board.id, boards: [...state.boards, board] }
    }

    case 'SELECT_BOARD':
      return { ...state, activeBoardId: action.id }

    case 'DELETE_BOARD': {
      const remaining = state.boards.filter(b => b.id !== action.id)
      const nextId    = remaining.find(b => b.id !== action.id)?.id ?? remaining[0]?.id
      return { boards: remaining, activeBoardId: nextId ?? state.activeBoardId }
    }

    case 'RENAME_BOARD':
      return { ...state, boards: state.boards.map(b => b.id === action.id ? { ...b, title: action.title } : b) }

    case 'ADD_COLUMN': {
      const color = COLUMN_COLORS[Math.floor(Math.random() * COLUMN_COLORS.length)]
      return mapActiveBoard(state, b => ({ ...b, columns: [...b.columns, createColumn({ color })] }))
    }

    case 'DELETE_COLUMN':
      return mapActiveBoard(state, b => ({ ...b, columns: b.columns.filter(c => c.id !== action.id) }))

    case 'RENAME_COLUMN':
      return mapActiveBoard(state, b => mapColumns(b, c => c.id === action.id ? { ...c, title: action.title } : c))

    case 'SET_WIP_LIMIT':
      return mapActiveBoard(state, b => mapColumns(b, c => c.id === action.id ? { ...c, wipLimit: action.limit } : c))

    case 'TOGGLE_COLLAPSE':
      return mapActiveBoard(state, b => mapColumns(b, c => c.id === action.id ? { ...c, collapsed: !c.collapsed } : c))

    case 'ADD_CARD': {
      const card = createCard({ title: action.title })
      return mapActiveBoard(state, b => mapColumns(b, c => c.id === action.colId ? { ...c, cards: [...c.cards, card] } : c))
    }

    case 'UPDATE_CARD':
      return mapActiveBoard(state, b => mapColumns(b, c => mapCards(c, card => card.id === action.card.id ? action.card : card)))

    case 'DELETE_CARD':
      return mapActiveBoard(state, b => mapColumns(b, c => ({ ...c, cards: c.cards.filter(card => card.id !== action.id) })))

    case 'MOVE_CARD': {
      const { cardId, fromColId, toColId, toIndex } = action
      const board   = state.boards.find(b => b.id === state.activeBoardId)
      const fromCol = board.columns.find(c => c.id === fromColId)
      const card    = fromCol?.cards.find(c => c.id === cardId)
      if (!card) return state

      const newCols = board.columns.map(col => {
        if (col.id === fromColId && col.id === toColId) {
          const without = col.cards.filter(c => c.id !== cardId)
          const at      = toIndex ?? without.length
          const next    = [...without]
          next.splice(at, 0, card)
          return { ...col, cards: next }
        }
        if (col.id === fromColId) return { ...col, cards: col.cards.filter(c => c.id !== cardId) }
        if (col.id === toColId) {
          const at   = toIndex ?? col.cards.length
          const next = [...col.cards]
          next.splice(at, 0, card)
          return { ...col, cards: next }
        }
        return col
      })
      return { ...state, boards: state.boards.map(b => b.id === state.activeBoardId ? { ...b, columns: newCols } : b) }
    }

    case 'REORDER_CARDS': {
      const { colId, oldIdx, newIdx } = action
      return mapActiveBoard(state, b => mapColumns(b, c =>
        c.id === colId ? { ...c, cards: arrayMove(c.cards, oldIdx, newIdx) } : c
      ))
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

// ─── Shortcuts overlay ──────────────────────────────────────────────────────

function ShortcutsOverlay({ onClose }) {
  const shortcuts = [
    ['/','Focus search'],['N','Add card to first column'],['B','New board'],
    ['?','Toggle shortcuts'],['Esc','Close / clear search'],
    ['Enter','Submit card or save modal'],['Dbl-click column title','Rename'],
  ]
  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal aria-label="Keyboard shortcuts">
      <div className="shortcuts-panel anim-scale-in" onClick={e => e.stopPropagation()}>
        <div className="shortcuts-header">
          <h2>Keyboard shortcuts</h2>
          <button className="btn-icon" onClick={onClose} aria-label="Close shortcuts">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="shortcuts-list">
          {shortcuts.map(([key, desc]) => (
            <div key={key} className="shortcut-row">
              <span className="kbd">{key}</span>
              <span className="shortcut-desc">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Main ───────────────────────────────────────────────────────────────────

export default function Home() {
  const [state,    dispatch]     = useReducer(reducer, DEFAULT_STATE)
  const [hydrated, setHydrated]  = useState(false)
  const [activeCard, setActiveCard]   = useState(null)
  const [modalData,  setModalData]    = useState(null)
  const [toasts,     setToasts]       = useState([])
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [search,         setSearch]        = useState('')
  const [filterLabel,    setFilterLabel]   = useState(null)
  const [filterPriority, setFilterPriority] = useState(null)
  const searchRef = useRef(null)
  const addToast  = useToast(setToasts)

  useEffect(() => {
    const saved = load()
    if (saved) dispatch({ type: 'INIT', state: saved })
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch {}
    }
  }, [state, hydrated])

  const activeBoard = state.boards.find(b => b.id === state.activeBoardId)

  const isCardVisible = useCallback((card) => {
    if (search && !card.title.toLowerCase().includes(search.toLowerCase()) &&
        !card.description?.toLowerCase().includes(search.toLowerCase())) return false
    if (filterLabel    && card.label    !== filterLabel)    return false
    if (filterPriority && card.priority !== filterPriority) return false
    return true
  }, [search, filterLabel, filterPriority])

  const hasFilter = !!(search || filterLabel || filterPriority)

  useEffect(() => {
    const handler = (e) => {
      const tag = e.target.tagName
      if (['INPUT', 'TEXTAREA'].includes(tag) || e.target.isContentEditable) return

      if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
      } else if (e.key === '?') {
        setShowShortcuts(s => !s)
      } else if (e.key === 'Escape') {
        if (modalData)      { setModalData(null) }
        else if (showShortcuts) { setShowShortcuts(false) }
        else if (search)    { setSearch('') }
        else if (hasFilter) { setFilterLabel(null); setFilterPriority(null) }
      } else if (e.key === 'n' && !modalData && !showShortcuts) {
        const firstCol = activeBoard?.columns.find(c => !c.collapsed)
        if (firstCol) {
          dispatch({ type: 'ADD_CARD', colId: firstCol.id, title: 'New card' })
          addToast('Card added', 'success')
        }
      } else if (e.key === 'b' && !modalData && !showShortcuts) {
        dispatch({ type: 'CREATE_BOARD' })
        addToast('New board created', 'success')
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [modalData, showShortcuts, search, hasFilter, activeBoard, addToast])

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  const findCardLocation = useCallback((cardId) => {
    for (const col of (activeBoard?.columns ?? [])) {
      const idx = col.cards.findIndex(c => c.id === cardId)
      if (idx !== -1) return { col, idx }
    }
    return null
  }, [activeBoard])

  const onDragStart = ({ active }) => {
    const loc = findCardLocation(active.id)
    if (loc) setActiveCard(loc.col.cards[loc.idx])
  }

  const onDragOver = ({ active, over }) => {
    if (!over || !activeCard) return
    const fromLoc = findCardLocation(active.id)
    if (!fromLoc) return

    const overIsCard = !!findCardLocation(over.id)
    const overIsCol  = activeBoard?.columns.some(c => c.id === over.id)

    if (overIsCard) {
      const toLoc = findCardLocation(over.id)
      if (!toLoc || fromLoc.col.id === toLoc.col.id) return
      dispatch({ type: 'MOVE_CARD', cardId: active.id, fromColId: fromLoc.col.id, toColId: toLoc.col.id, toIndex: toLoc.idx })
    } else if (overIsCol && fromLoc.col.id !== over.id) {
      dispatch({ type: 'MOVE_CARD', cardId: active.id, fromColId: fromLoc.col.id, toColId: over.id })
    }
  }

  const onDragEnd = ({ active, over }) => {
    setActiveCard(null)
    if (!over) return
    const fromLoc = findCardLocation(active.id)
    const toLoc   = findCardLocation(over.id)
    if (fromLoc && toLoc && fromLoc.col.id === toLoc.col.id && fromLoc.idx !== toLoc.idx) {
      dispatch({ type: 'REORDER_CARDS', colId: fromLoc.col.id, oldIdx: fromLoc.idx, newIdx: toLoc.idx })
    }
  }

  const handleDeleteCard = useCallback((cardId) => {
    const board    = state.boards.find(b => b.id === state.activeBoardId)
    const snapshot = JSON.parse(JSON.stringify(board))
    dispatch({ type: 'DELETE_CARD', id: cardId })
    if (modalData?.card?.id === cardId) setModalData(null)
    addToast('Card deleted', 'info', () => dispatch({ type: 'INIT', state: { ...state, boards: state.boards.map(b => b.id === state.activeBoardId ? snapshot : b) } }))
  }, [state, modalData, addToast])

  const handleDeleteColumn = useCallback((colId) => {
    const board    = state.boards.find(b => b.id === state.activeBoardId)
    const snapshot = JSON.parse(JSON.stringify(board))
    dispatch({ type: 'DELETE_COLUMN', id: colId })
    addToast('Column deleted', 'info', () => dispatch({ type: 'INIT', state: { ...state, boards: state.boards.map(b => b.id === state.activeBoardId ? snapshot : b) } }))
  }, [state, addToast])

  const handleDeleteBoard = useCallback((id) => {
    dispatch({ type: 'DELETE_BOARD', id })
    addToast('Board deleted', 'info')
  }, [addToast])

  const totalCards  = activeBoard?.columns.reduce((s, c) => s + c.cards.length, 0) ?? 0
  const doneCol     = activeBoard?.columns.findLast?.(c => c.title.toLowerCase().includes('done')) ?? activeBoard?.columns[activeBoard.columns.length - 1]
  const doneCount   = doneCol?.cards.length ?? 0

  if (!hydrated) return null

  return (
    <main className="kanban-shell">
      <Navbar
        boards={state.boards}
        activeBoardId={state.activeBoardId}
        onSelectBoard={id => dispatch({ type: 'SELECT_BOARD', id })}
        onNewBoard={() => { dispatch({ type: 'CREATE_BOARD' }); addToast('New board created', 'success') }}
        onDeleteBoard={handleDeleteBoard}
        onRenameBoard={(id, title) => dispatch({ type: 'RENAME_BOARD', id, title })}
        onShowShortcuts={() => setShowShortcuts(true)}
      />

      <Toolbar
        search={search}           setSearch={setSearch}
        filterLabel={filterLabel} setFilterLabel={setFilterLabel}
        filterPriority={filterPriority} setFilterPriority={setFilterPriority}
        totalCards={totalCards}   doneCount={doneCount}
        onAddColumn={() => dispatch({ type: 'ADD_COLUMN' })}
        searchRef={searchRef}
      />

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
              <div className="empty-board-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
                  <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
                </svg>
              </div>
              <h2>No columns yet</h2>
              <p>Create your first column to start organizing work</p>
              <button className="btn-primary" style={{ marginTop: 12 }} onClick={() => dispatch({ type: 'ADD_COLUMN' })}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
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
                  isCardVisible={isCardVisible}
                  onAddCard={(colId, title) => { dispatch({ type: 'ADD_CARD', colId, title }); addToast('Card added', 'success') }}
                  onCardClick={(card, column) => setModalData({ card, column })}
                  onDeleteCard={handleDeleteCard}
                  onDeleteColumn={handleDeleteColumn}
                  onRenameColumn={(id, title) => dispatch({ type: 'RENAME_COLUMN', id, title })}
                  onSetWipLimit={(id, limit) => dispatch({ type: 'SET_WIP_LIMIT', id, limit })}
                  onToggleCollapse={id => dispatch({ type: 'TOGGLE_COLLAPSE', id })}
                />
              ))}
              <button className="add-col-ghost" onClick={() => dispatch({ type: 'ADD_COLUMN' })} aria-label="Add column">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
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
          onSave={updated => { dispatch({ type: 'UPDATE_CARD', card: updated }); setModalData(null) }}
          onDelete={() => handleDeleteCard(modalData.card.id)}
          onClose={() => setModalData(null)}
        />
      )}

      {showShortcuts && <ShortcutsOverlay onClose={() => setShowShortcuts(false)} />}

      <ToastContainer toasts={toasts} onRemove={id => setToasts(prev => prev.filter(t => t.id !== id))} />
    </main>
  )
}
