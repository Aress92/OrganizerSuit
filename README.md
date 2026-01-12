# OrganizerSuit

A desktop application combining task/project management with personal finance tracking. Built with modern technologies, fully offline and privacy-focused.

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey)
![License](https://img.shields.io/badge/license-MIT-green)

## Features

### Task Management
- **Tasks** - Create, edit, and track tasks with priorities (low/medium/high) and statuses (todo/in progress/done)
- **Projects** - Organize tasks into projects with progress tracking
- **Daily Plan** - Plan your day with a checklist, drag & drop ordering, and daily summaries
- **Notes** - Quick notes linked to days, projects, or standalone

### Personal Finance
- **Transactions** - Track income and expenses with categories
- **Categories** - Customizable categories with icons and colors
- **Budgets** - Set monthly budgets per category with progress tracking
- **Dashboard** - Monthly overview with charts and statistics
- **Reports** - Detailed monthly reports by category with visualizations

### Additional Features
- **Multi-window** - Main app + floating task widget (always on top)
- **System Tray** - Minimize to tray, quick access menu
- **Dark/Light Theme** - Toggle between themes
- **Internationalization** - Polish and English language support
- **Keyboard Shortcuts** - Fast navigation and actions
- **Import/Export** - Import from HomeFinance, export to CSV
- **Backup & Restore** - Full database backup and restore

## Screenshots

*Coming soon*

## Installation

### Windows Installer
Download the latest installer from [Releases](https://github.com/AdrianBesworski/OrganizerSuit/releases):
- `OrganizerSuit_0.1.0_x64-setup.exe` (NSIS installer)
- `OrganizerSuit_0.1.0_x64_en-US.msi` (MSI installer)

### Requirements
- Windows 10/11 (64-bit)
- Microsoft Edge WebView2 Runtime (installed automatically if missing)

## Development

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Rust](https://rustup.rs/) (latest stable)
- [Tauri CLI](https://tauri.app/)

### Setup
```bash
# Clone the repository
git clone https://github.com/AdrianBesworski/OrganizerSuit.git
cd OrganizerSuit

# Install dependencies
npm install

# Run in development mode
npm run tauri:dev

# Build for production
npm run tauri:build
```

### Commands
| Command | Description |
|---------|-------------|
| `npm run dev` | Start frontend dev server |
| `npm run tauri:dev` | Start Tauri in dev mode |
| `npm run tauri:build` | Build production installer |
| `npm run test` | Run tests in watch mode |
| `npm run test:run` | Run tests once |
| `npm run lint` | Run ESLint |

## Tech Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **TanStack Query** - Async state management
- **React Router** - Routing
- **React Hook Form + Zod** - Form handling and validation
- **Recharts** - Charts and visualizations
- **i18next** - Internationalization

### Backend
- **Tauri 2** - Desktop framework
- **Rust** - Backend language
- **SQLite** - Local database (rusqlite + r2d2)

## Architecture

```
src/                      # React Frontend
├── components/
│   ├── ui/              # shadcn/ui primitives
│   ├── layout/          # AppLayout, Sidebar, TopBar
│   ├── widget/          # Widget window components
│   └── shared/          # Reusable components
├── pages/               # Route components
├── lib/
│   ├── tauri-api.ts     # Tauri API wrapper
│   ├── queries/         # React Query hooks
│   └── validations.ts   # Zod schemas
├── contexts/            # React contexts
└── i18n/                # Translations

src-tauri/               # Rust Backend
├── src/
│   ├── commands/        # Tauri command handlers
│   ├── domain/          # Entity models
│   ├── repositories/    # Data access layer
│   ├── services/        # Business logic
│   └── db/              # Database connection & migrations
└── migrations/          # SQL migration files
```

## Data Storage

All data is stored locally in SQLite database:
- Location: `%APPDATA%/com.organizersuit.app/OrganizerSuit.db`
- No cloud sync, no telemetry - your data stays on your device

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+N` | New task / transaction |
| `Ctrl+P` | New daily plan item |
| `Ctrl+D` | Go to Dashboard |
| `Ctrl+T` | Go to Tasks |
| `Ctrl+F` | Go to Finance |
| `Ctrl+K` | Global search |
| `Escape` | Close dialog |

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Tauri](https://tauri.app/) - Desktop app framework
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Lucide](https://lucide.dev/) - Icons

---

**[Polski / Polish version](README.pl.md)**
