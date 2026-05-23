'use client'
import { useRef, useEffect } from 'react'
import { LABEL_CONFIG, PRIORITY_CONFIG } from '@/lib/data'

export default function Toolbar({
  search, setSearch, filterLabel, setFilterLabel,
  filterPriority, setFilterPriority,
  totalCards, doneCount,
  onAddColumn, searchRef,
}) {
  const hasFilter = search || filterLabel || filterPriority
  const pct = totalCards > 0 ? Math.round((doneCount / totalCards) * 100) : 0

  return (
    <div className="toolbar" role="toolbar" aria-label="Board controls">
      <div className="toolbar-search">
        <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          ref={searchRef}
          className="search-input"
          type="text"
          placeholder="Search cards…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          aria-label="Search cards"
        />
        {search && (
          <button className="search-clear" onClick={() => setSearch('')} aria-label="Clear search">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        )}
      </div>

      <div className="toolbar-filters">
        <div className="filter-group">
          <span className="filter-label-txt">Label</span>
          {Object.entries(LABEL_CONFIG).map(([key, cfg]) => (
            <button
              key={key}
              className={`filter-chip${filterLabel === key ? ' active' : ''}`}
              style={filterLabel === key ? { color: cfg.color, borderColor: cfg.color, background: cfg.bg } : { color: 'var(--t3)', borderColor: 'var(--border)' }}
              onClick={() => setFilterLabel(filterLabel === key ? null : key)}
            >
              {cfg.label}
            </button>
          ))}
        </div>

        <div className="toolbar-divider" />

        <div className="filter-group">
          <span className="filter-label-txt">Priority</span>
          {Object.entries(PRIORITY_CONFIG).map(([key, cfg]) => (
            <button
              key={key}
              className={`filter-chip${filterPriority === key ? ' active' : ''}`}
              style={filterPriority === key ? { color: cfg.color, borderColor: cfg.color, background: `${cfg.color}18` } : { color: 'var(--t3)', borderColor: 'var(--border)' }}
              onClick={() => setFilterPriority(filterPriority === key ? null : key)}
            >
              {cfg.icon} {cfg.label}
            </button>
          ))}
        </div>

        {hasFilter && (
          <button
            className="filter-clear"
            onClick={() => { setSearch(''); setFilterLabel(null); setFilterPriority(null) }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
            Clear
          </button>
        )}
      </div>

      <div className="toolbar-right">
        {totalCards > 0 && (
          <div className="progress-pill" title={`${doneCount} of ${totalCards} cards done`}>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="progress-txt">{pct}%</span>
          </div>
        )}
        <button className="btn-ghost" onClick={onAddColumn}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Column
        </button>
      </div>
    </div>
  )
}
