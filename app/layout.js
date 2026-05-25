import './globals.css'

export const metadata = {
  title: { default: 'KanbanFlow — Drag & Drop Kanban Board', template: '%s — KanbanFlow' },
  description: 'Beautiful drag-and-drop kanban board. Manage your tasks visually with columns, cards, labels and WIP limits.',
  keywords: ['kanban', 'task management', 'productivity', 'drag and drop', 'project board'],
  openGraph: {
    title: 'KanbanFlow — Drag & Drop Kanban Board',
    description: 'Manage your tasks visually with drag-and-drop kanban boards, WIP limits, and rich card details.',
    type: 'website',
    siteName: 'KanbanFlow',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KanbanFlow — Drag & Drop Kanban Board',
    description: 'Beautiful drag-and-drop kanban board for managing tasks and projects.',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
