export const LABEL_CONFIG = {
  bug:         { label: 'Bug',         color: '#f87171', bg: 'rgba(248,113,113,0.15)' },
  feature:     { label: 'Feature',     color: '#60a5fa', bg: 'rgba(96,165,250,0.15)'  },
  improvement: { label: 'Improvement', color: '#34d399', bg: 'rgba(52,211,153,0.15)'  },
  design:      { label: 'Design',      color: '#f472b6', bg: 'rgba(244,114,182,0.15)' },
  docs:        { label: 'Docs',        color: '#fbbf24', bg: 'rgba(251,191,36,0.15)'  },
  testing:     { label: 'Testing',     color: '#a78bfa', bg: 'rgba(167,139,250,0.15)' },
}

export const PRIORITY_CONFIG = {
  low:    { label: 'Low',    color: '#6b7280', icon: '▽' },
  medium: { label: 'Medium', color: '#60a5fa', icon: '◇' },
  high:   { label: 'High',   color: '#fbbf24', icon: '◈' },
  urgent: { label: 'Urgent', color: '#f87171', icon: '⬆' },
}

export const COLUMN_COLORS = [
  '#6366f1', '#8b5cf6', '#a78bfa', '#60a5fa', '#34d399',
  '#fbbf24', '#f87171', '#f472b6', '#fb923c',
]

let _id = Date.now()
export const genId = () => `${++_id}`

export function createCard(overrides = {}) {
  return {
    id: genId(),
    title: '',
    description: '',
    label: null,
    priority: 'medium',
    dueDate: null,
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

export function createColumn(overrides = {}) {
  return {
    id: genId(),
    title: 'New Column',
    color: COLUMN_COLORS[Math.floor(Math.random() * COLUMN_COLORS.length)],
    cards: [],
    ...overrides,
  }
}

export function createBoard(overrides = {}) {
  return {
    id: genId(),
    title: 'New Board',
    columns: [],
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

const sampleCards = {
  backlog: [
    createCard({ id: 'c1', title: 'Research competitor onboarding flows', label: 'design',  priority: 'low',    dueDate: '2026-06-10' }),
    createCard({ id: 'c2', title: 'Set up error monitoring with Sentry',   label: 'feature', priority: 'medium', dueDate: '2026-06-05' }),
    createCard({ id: 'c3', title: 'Write API documentation for v2',        label: 'docs',    priority: 'low',    dueDate: null         }),
  ],
  todo: [
    createCard({ id: 'c4', title: 'Implement dark mode toggle',            label: 'feature',     priority: 'medium', dueDate: '2026-05-28' }),
    createCard({ id: 'c5', title: 'Fix sidebar collapse on mobile',        label: 'bug',         priority: 'high',   dueDate: '2026-05-25' }),
    createCard({ id: 'c6', title: 'Add keyboard shortcuts overlay',        label: 'improvement', priority: 'low',    dueDate: null         }),
  ],
  inProgress: [
    createCard({ id: 'c7', title: 'Refactor authentication middleware',    label: 'improvement', priority: 'high',   dueDate: '2026-05-24' }),
    createCard({ id: 'c8', title: 'Build drag-and-drop card reordering',  label: 'feature',     priority: 'urgent', dueDate: '2026-05-23' }),
  ],
  review: [
    createCard({ id: 'c9',  title: 'Update onboarding email templates',   label: 'design',  priority: 'medium', dueDate: '2026-05-26' }),
    createCard({ id: 'c10', title: 'Add unit tests for payment module',   label: 'testing', priority: 'high',   dueDate: '2026-05-27' }),
  ],
  done: [
    createCard({ id: 'c11', title: 'Migrate database to PostgreSQL 16',   label: 'improvement', priority: 'high',   dueDate: null }),
    createCard({ id: 'c12', title: 'Design new landing page hero section', label: 'design',      priority: 'medium', dueDate: null }),
    createCard({ id: 'c13', title: 'Fix CORS issue on /api/upload',        label: 'bug',         priority: 'urgent', dueDate: null }),
  ],
}

const defaultBoard = createBoard({
  id: 'board-default',
  title: 'Product Roadmap',
  columns: [
    createColumn({ id: 'col-backlog',  title: 'Backlog',      color: '#6b7280', cards: sampleCards.backlog    }),
    createColumn({ id: 'col-todo',     title: 'To Do',        color: '#60a5fa', cards: sampleCards.todo       }),
    createColumn({ id: 'col-inprog',  title: 'In Progress',  color: '#fbbf24', cards: sampleCards.inProgress }),
    createColumn({ id: 'col-review',  title: 'Review',       color: '#a78bfa', cards: sampleCards.review     }),
    createColumn({ id: 'col-done',    title: 'Done',         color: '#34d399', cards: sampleCards.done       }),
  ],
})

export const DEFAULT_STATE = {
  activeBoardId: defaultBoard.id,
  boards: [defaultBoard],
}
