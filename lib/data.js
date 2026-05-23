export const LABEL_CONFIG = {
  bug:         { label: 'Bug',         color: '#f87171', bg: 'rgba(248,113,113,0.14)' },
  feature:     { label: 'Feature',     color: '#60a5fa', bg: 'rgba(96,165,250,0.14)'  },
  improvement: { label: 'Improvement', color: '#34d399', bg: 'rgba(52,211,153,0.14)'  },
  design:      { label: 'Design',      color: '#f472b6', bg: 'rgba(244,114,182,0.14)' },
  docs:        { label: 'Docs',        color: '#fbbf24', bg: 'rgba(251,191,36,0.14)'  },
  testing:     { label: 'Testing',     color: '#a78bfa', bg: 'rgba(167,139,250,0.14)' },
}

export const PRIORITY_CONFIG = {
  low:    { label: 'Low',    color: '#6b7280', icon: '▽' },
  medium: { label: 'Medium', color: '#60a5fa', icon: '◇' },
  high:   { label: 'High',   color: '#fbbf24', icon: '◈' },
  urgent: { label: 'Urgent', color: '#f87171', icon: '⬆' },
}

export const COVER_COLORS = [
  '#6d5ffc', '#4da6ff', '#22d3a5',
  '#f59e0b', '#f56565', '#ec4899',
  '#fb923c', '#a78bfa',
]

export const COLUMN_COLORS = [
  '#6366f1','#8b5cf6','#a78bfa','#60a5fa','#34d399',
  '#fbbf24','#f87171','#f472b6','#fb923c',
]

let _id = Date.now()
export const genId = () => `${++_id}`

export const createCheckItem = (text) => ({ id: genId(), text, done: false })

export function createCard(overrides = {}) {
  return {
    id: genId(),
    title: '',
    description: '',
    label: null,
    priority: 'medium',
    dueDate: null,
    coverColor: null,
    checklist: [],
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
    wipLimit: null,
    collapsed: false,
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

const defaultBoard = createBoard({
  id: 'board-default',
  title: 'Product Launch',
  columns: [
    createColumn({
      id: 'col-backlog', title: 'Backlog', color: '#6b7280',
      cards: [
        createCard({ id: 'c1', title: 'Redesign settings page',   label: 'design',   priority: 'medium', dueDate: '2026-06-20' }),
        createCard({ id: 'c2', title: 'Write API documentation',  label: 'docs',     priority: 'low'    }),
        createCard({ id: 'c3', title: 'Add dark mode toggle',     label: 'feature',  priority: 'low',   description: 'Support system preference and manual override via settings panel.' }),
      ],
    }),
    createColumn({
      id: 'col-todo', title: 'To Do', color: '#60a5fa',
      cards: [
        createCard({ id: 'c4', title: 'Set up error monitoring',  label: 'improvement', priority: 'medium', dueDate: '2026-06-05' }),
        createCard({ id: 'c5', title: 'Improve onboarding flow',  label: 'design',      priority: 'high',   dueDate: '2026-05-30',
          checklist: [
            { id: 'ch1', text: 'Audit current flow', done: true },
            { id: 'ch2', text: 'Redesign step 1–3',  done: true },
            { id: 'ch3', text: 'User testing round', done: false },
            { id: 'ch4', text: 'Ship to production', done: false },
          ],
        }),
      ],
    }),
    createColumn({
      id: 'col-inprog', title: 'In Progress', color: '#fbbf24', wipLimit: 3,
      cards: [
        createCard({ id: 'c6', title: 'Fix search ranking bug',   label: 'bug',     priority: 'urgent', dueDate: '2026-05-26',
          coverColor: '#f56565',
          description: 'Results are weighted incorrectly when query has special characters.',
          checklist: [
            { id: 'ch5', text: 'Reproduce reliably', done: true },
            { id: 'ch6', text: 'Identify root cause', done: true },
            { id: 'ch7', text: 'Write fix + tests',   done: false },
          ],
        }),
        createCard({ id: 'c7', title: 'Dashboard metrics API',   label: 'feature', priority: 'high',   dueDate: '2026-06-01',
          coverColor: '#6d5ffc',
          description: 'Expose /api/metrics endpoint with caching and role-based access.',
        }),
      ],
    }),
    createColumn({
      id: 'col-review', title: 'Review', color: '#a78bfa',
      cards: [
        createCard({ id: 'c8', title: 'Payment webhook handler',  label: 'feature',     priority: 'high' }),
        createCard({ id: 'c9', title: 'Add CSV export feature',   label: 'improvement', priority: 'medium',
          checklist: [
            { id: 'ch8', text: 'Define export schema', done: true },
            { id: 'ch9', text: 'API endpoint',         done: true },
            { id: 'ch10', text: 'UI button + dialog',  done: true },
          ],
        }),
      ],
    }),
    createColumn({
      id: 'col-done', title: 'Done', color: '#34d399',
      cards: [
        createCard({ id: 'c10', title: 'Migrate to PostgreSQL 16',  label: 'improvement', priority: 'high'   }),
        createCard({ id: 'c11', title: 'Set up CI/CD pipeline',     label: 'improvement', priority: 'medium' }),
        createCard({ id: 'c12', title: 'Fix CORS on /api/upload',   label: 'bug',         priority: 'urgent' }),
      ],
    }),
  ],
})

export const DEFAULT_STATE = {
  activeBoardId: defaultBoard.id,
  boards: [defaultBoard],
}
