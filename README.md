# KanbanFlow — Keyboard-First Task Board

A fast, keyboard-driven Kanban board that lives in your browser. Drag cards between columns, use keyboard shortcuts for everything, and have your data persist in `localStorage` — no account, no server.

## Features

- **Drag & drop** — reorder cards within columns and move them across columns
- **Keyboard shortcuts** — `N` new card, `?` shortcuts overlay, `Escape` close modal
- **Card modal** — rich card editor with title, description, labels, and due date
- **Persistent storage** — all data saved to `localStorage`, survives page refresh
- **Responsive** — works on mobile with touch drag support

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 App Router |
| Styling | Tailwind CSS v4 |
| Drag & Drop | Native HTML5 drag-and-drop API |
| Persistence | `localStorage` |

## Getting Started

```bash
git clone https://github.com/SifatHossain456/kanbanflow.git
cd kanbanflow
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables required.

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `N` | New card in first column |
| `?` | Toggle shortcuts overlay |
| `Escape` | Close modal |

## License

MIT
