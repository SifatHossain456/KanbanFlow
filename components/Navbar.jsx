'use client'
import { useState, useRef, useEffect } from 'react'

export default function Navbar({ boards, activeBoardId, onSelectBoard, onNewBoard, onDeleteBoard, onRenameBoard }) {
  const [open,        setOpen]        = useState(false)
  const [renamingId,  setRenamingId]  = useState(null)
  const [renameVal,   setRenameVal]   = useState('')
  const dropdownRef = useRef(null)
  const renameRef   = useRef(null)

  const activeBoard = boards.find(b => b.id === activeBoardId)

  useEffect(() => {
    if (renamingId) renameRef.current?.focus()
  }, [renamingId])

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false)
    }
    if (open) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  const startRename = (e, board) => {
    e.stopPropagation()
    setRenamingId(board.id)
    setRenameVal(board.title)
  }

  const commitRename = (id) => {
    const t = renameVal.trim()
    if (t && t !== boards.find(b => b.id === id)?.title) onRenameBoard(id, t)
    setRenamingId(null)
  }

  const totalCards = boards.find(b => b.id === activeBoardId)
    ?.columns.reduce((s, c) => s + c.cards.length, 0) ?? 0

  return (
    <nav className="navbar" role="banner">
      <div className="logo-icon" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
          <rect x="3" y="3" width="7" height="7" rx="1.5"/>
          <rect x="14" y="3" width="7" height="7" rx="1.5"/>
          <rect x="3" y="14" width="7" height="7" rx="1.5"/>
          <rect x="14" y="14" width="7" height="7" rx="1.5"/>
        </svg>
      </div>
      <span className="logo-text">KanbanFlow</span>

      <div style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />

      <div className="board-selector" ref={dropdownRef}>
        <button
          className="board-selector-btn"
          onClick={() => setOpen(o => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--t3)" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
          </svg>
          <span>{activeBoard?.title ?? 'Select board'}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--t3)" strokeWidth="2.5" style={{ flexShrink: 0 }}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        {open && (
          <div className="board-dropdown anim-scale-in" role="listbox" aria-label="Boards">
            {boards.map(board => (
              <div
                key={board.id}
                className={`board-dropdown-item${board.id === activeBoardId ? ' active' : ''}`}
                role="option"
                aria-selected={board.id === activeBoardId}
                onClick={() => { onSelectBoard(board.id); setOpen(false) }}
              >
                {renamingId === board.id ? (
                  <input
                    ref={renameRef}
                    className="rename-input"
                    value={renameVal}
                    onChange={(e) => setRenameVal(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onBlur={() => commitRename(board.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter')  { e.stopPropagation(); commitRename(board.id) }
                      if (e.key === 'Escape') { e.stopPropagation(); setRenamingId(null)    }
                    }}
                  />
                ) : (
                  <>
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {board.title}
                    </span>
                    <span className="board-count-badge">
                      {board.columns.reduce((s, c) => s + c.cards.length, 0)}
                    </span>
                    <button
                      className="btn-icon"
                      style={{ padding: '2px 5px', marginRight: -2 }}
                      title="Rename"
                      onClick={(e) => startRename(e, board)}
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                    {boards.length > 1 && (
                      <button
                        className="del-btn"
                        title="Delete board"
                        onClick={(e) => { e.stopPropagation(); onDeleteBoard(board.id) }}
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                      </button>
                    )}
                  </>
                )}
              </div>
            ))}

            <div className="board-dropdown-divider" />

            <button
              className="board-dropdown-item"
              style={{ color: 'var(--accent-2)', justifyContent: 'center', gap: 6 }}
              onClick={() => { onNewBoard(); setOpen(false) }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              New board
            </button>
          </div>
        )}
      </div>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 12, color: 'var(--t3)', fontWeight: 600 }}>
          {totalCards} card{totalCards !== 1 ? 's' : ''}
        </span>
      </div>
    </nav>
  )
}
