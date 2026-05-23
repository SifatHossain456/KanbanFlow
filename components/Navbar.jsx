'use client'
import { useState, useRef, useEffect } from 'react'

export default function Navbar({ boards, activeBoardId, onSelectBoard, onNewBoard, onDeleteBoard, onRenameBoard, onShowShortcuts }) {
  const [open,       setOpen]       = useState(false)
  const [renamingId, setRenamingId] = useState(null)
  const [renameVal,  setRenameVal]  = useState('')
  const dropRef  = useRef(null)
  const renRef   = useRef(null)

  const activeBoard = boards.find(b => b.id === activeBoardId)

  useEffect(() => { if (renamingId) renRef.current?.focus() }, [renamingId])

  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const startRename = (e, board) => {
    e.stopPropagation()
    setRenamingId(board.id)
    setRenameVal(board.title)
  }

  const commitRename = (id) => {
    const t = renameVal.trim()
    if (t) onRenameBoard(id, t)
    setRenamingId(null)
  }

  return (
    <nav className="navbar" role="banner">
      <div className="logo-mark" aria-hidden>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
          <rect x="3" y="3" width="7" height="7" rx="1.5"/>
          <rect x="14" y="3" width="7" height="7" rx="1.5"/>
          <rect x="3" y="14" width="7" height="7" rx="1.5"/>
          <rect x="14" y="14" width="7" height="7" rx="1.5"/>
        </svg>
      </div>
      <span className="logo-text">KanbanFlow</span>

      <div className="navbar-divider" />

      <div className="board-selector" ref={dropRef}>
        <button
          className="board-btn"
          onClick={() => setOpen(o => !o)}
          aria-haspopup="listbox"
          aria-expanded={open}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--t3)" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
          </svg>
          <span className="board-btn-title">{activeBoard?.title ?? 'Select board'}</span>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--t3)" strokeWidth="2.5" style={{ flexShrink: 0, marginLeft: 2 }}>
            <polyline points={open ? '18 15 12 9 6 15' : '6 9 12 15 18 9'}/>
          </svg>
        </button>

        {open && (
          <div className="board-drop anim-scale-in" role="listbox">
            {boards.map(board => {
              const count = board.columns.reduce((s, c) => s + c.cards.length, 0)
              return (
                <div
                  key={board.id}
                  className={`board-drop-item${board.id === activeBoardId ? ' active' : ''}`}
                  role="option"
                  aria-selected={board.id === activeBoardId}
                  onClick={() => { onSelectBoard(board.id); setOpen(false) }}
                >
                  {renamingId === board.id ? (
                    <input
                      ref={renRef}
                      className="board-rename-input"
                      value={renameVal}
                      onChange={e => setRenameVal(e.target.value)}
                      onClick={e => e.stopPropagation()}
                      onBlur={() => commitRename(board.id)}
                      onKeyDown={e => {
                        if (e.key === 'Enter')  { e.stopPropagation(); commitRename(board.id) }
                        if (e.key === 'Escape') { e.stopPropagation(); setRenamingId(null) }
                      }}
                    />
                  ) : (
                    <>
                      <span className="board-drop-title">{board.title}</span>
                      <span className="board-drop-count">{count}</span>
                      <button className="board-drop-action" title="Rename" onClick={e => startRename(e, board)}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      {boards.length > 1 && (
                        <button
                          className="board-drop-action danger"
                          title="Delete board"
                          onClick={e => { e.stopPropagation(); onDeleteBoard(board.id) }}
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                          </svg>
                        </button>
                      )}
                    </>
                  )}
                </div>
              )
            })}

            <div className="board-drop-sep" />
            <button
              className="board-drop-new"
              onClick={() => { onNewBoard(); setOpen(false) }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              New board
              <span className="kbd">B</span>
            </button>
          </div>
        )}
      </div>

      <div className="navbar-right">
        <button className="btn-icon navbar-icon-btn" onClick={onShowShortcuts} title="Keyboard shortcuts (?)">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="6" width="20" height="12" rx="2"/>
            <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>
          </svg>
        </button>
      </div>
    </nav>
  )
}
