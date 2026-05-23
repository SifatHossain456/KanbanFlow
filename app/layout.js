import './globals.css'

export const metadata = {
  title: 'KanbanFlow',
  description: 'Beautiful drag-and-drop kanban board',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
