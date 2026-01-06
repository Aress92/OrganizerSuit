# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**OrganizerSuit** is an offline-first desktop application combining task/project management with personal finance tracking. Built with React + TypeScript frontend and Tauri/Rust backend with SQLite database.

## Commands

```bash
# Frontend
npm run dev          # Start dev server on port 1420
npm run build        # Production build
npm run lint         # Run ESLint

# Testing
npm run test         # Run tests in watch mode
npm run test:run     # Run tests once
npm run test:coverage # Run tests with coverage report

# Tauri (Desktop App)
npm run tauri:dev    # Start Tauri dev mode (frontend + backend)
npm run tauri:build  # Build desktop installer

# Rust (in src-tauri/)
cargo check          # Check compilation
cargo build          # Build backend
cargo fmt            # Format code
cargo clippy         # Lint Rust code
```

## Architecture

### Stack
- **Frontend**: Vite + React 18 + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Tauri 2 + Rust + SQLite (rusqlite + r2d2)
- **State**: TanStack Query for async data, React Hook Form + Zod for forms
- **Routing**: React Router v6

### Directory Structure
```
├── src/                      # React Frontend
│   ├── components/
│   │   ├── ui/              # shadcn/ui primitives
│   │   ├── layout/          # AppLayout, sidebar
│   │   └── shared/          # Reusable components
│   ├── pages/               # Route components
│   ├── lib/
│   │   ├── tauri-api.ts     # Tauri invoke wrapper + types
│   │   ├── queries/         # React Query hooks
│   │   ├── validations.ts   # Zod form schemas
│   │   └── utils.ts         # Helpers
│   ├── contexts/            # ThemeContext
│   └── test/                # Test setup and mocks
│
└── src-tauri/                # Rust Backend
    ├── src/
    │   ├── lib.rs           # Main entry, command registration
    │   ├── error.rs         # AppError type
    │   ├── db/              # Connection pool, migrations
    │   ├── domain/          # Entity models (DTOs)
    │   │   ├── management/  # Task, Project, DailyPlan, Note
    │   │   └── finance/     # Transaction, Category, Budget
    │   ├── repositories/    # Data access layer (SQL)
    │   ├── services/        # Business logic
    │   └── commands/        # Tauri command handlers
    └── migrations/          # SQL schema files
```

## Tauri Commands API

### Management
- `mgmt_list_tasks`, `mgmt_create_task`, `mgmt_update_task`, `mgmt_delete_task`
- `mgmt_list_projects`, `mgmt_create_project`, `mgmt_update_project`, `mgmt_delete_project`
- `mgmt_get_daily_plan`, `mgmt_save_daily_plan`, `mgmt_update_plan_item_done`
- `mgmt_list_notes`, `mgmt_create_note`, `mgmt_update_note`, `mgmt_delete_note`

### Finance
- `finance_list_transactions`, `finance_create_transaction`, `finance_update_transaction`, `finance_delete_transaction`
- `finance_list_categories`, `finance_create_category`, `finance_update_category`, `finance_delete_category`
- `finance_list_budgets`, `finance_create_budget`, `finance_update_budget`, `finance_delete_budget`
- `finance_get_dashboard`, `finance_get_report`
- `finance_export_csv`, `finance_import_homefinance`

### Shared
- `shared_get_setting`, `shared_set_setting`, `shared_get_all_settings`
- `shared_backup_database`, `shared_restore_database`, `shared_get_app_info`

## Key Conventions

### Frontend
- Path alias: `@/` maps to `src/`
- Use `api` from `@/lib/tauri-api` for backend calls
- Use React Query hooks from `@/lib/queries/` in components
- Never call `invoke()` directly in components

### Backend (Rust)
- All SQL must be parameterized (`?1`, `?2`, never string concat)
- Commands return `AppResult<T>` (never panic)
- Naming: `mgmt_*`, `finance_*`, `shared_*`
- Run `cargo fmt` and `cargo clippy` before committing

### Commit Convention
Use Conventional Commits: `feat(scope): ...`, `fix(scope): ...`
Scopes: `finance`, `management`, `shared`, `db`, `tauri`, `ui`

## Database Schema

SQLite database at `%APPDATA%/com.organizersuit.app/OrganizerSuit.db`

**Management tables**: `projects`, `tasks`, `daily_plans`, `daily_plan_items`, `notes`
**Finance tables**: `categories`, `transactions`, `budgets`
**Shared tables**: `settings`, `schema_version`, `_migrations`

Migrations in `src-tauri/migrations/` run automatically on startup.

## Current Status

- Backend: Fully implemented (all 40+ Tauri commands working)
- Frontend: All 11 pages integrated with real API via React Query hooks
- Testing: Vitest configured with 67+ tests, Tauri API mocks in `src/test/`
- CI/CD: GitHub Actions workflow (`.github/workflows/ci.yml`) for lint, test, build
