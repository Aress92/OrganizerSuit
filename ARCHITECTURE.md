# Zarządca Suite — ARCHITECTURE

> Cel: jedna aplikacja desktopowa **offline-first**, która łączy obszary **Zarządzanie (zadania / projekty / dzień)** oraz **HomeFinance (finanse domowe)** w jednym spójnym UI/UX i stacku technologicznym jak w `zarz-dca-dnia` (Vite + React + TypeScript + shadcn/ui + Tailwind + Tauri/Rust).

## 1. Kontekst i założenia

### Źródła funkcji (merge)
- **Zarządzanie**: zadania dzienne, projekty, priorytety, checklisty, notatki, proste raportowanie/filtry, workflow „plan dnia → realizacja → podsumowanie”.
- **HomeFinance**: transakcje przychód/wydatek, kategorie, budżety, dashboard, raporty, offline i lokalna baza SQLite. (W HomeFinance v0.1 była to aplikacja WPF/.NET z warstwami Core/Data/Desktop i EF Core + SQLite.)

### Zasada nadrzędna
**„Wygląd i sposób budowania”** po stronie UI i aplikacji desktop ma być taki jak w `zarz-dca-dnia`:
- frontend webowy (React + TS, komponenty shadcn, Tailwind),
- shell desktop (Tauri + Rust) i lokalne API przez komendy Tauri,
- lokalne dane (SQLite) oraz eksport/backup.

## 2. Architektura wysokopoziomowa

```
┌──────────────────────────────────────────────────────────────┐
│                      UI (React + TS)                          │
│  shadcn/ui + Tailwind | routing | forms | state | charts       │
└───────────────▲───────────────────────────────┬───────────────┘
                │ invoke(cmd, payload)           │ local events
┌───────────────┴───────────────────────────────▼───────────────┐
│                    Tauri Shell (Rust)                          │
│  Commands (API) | Plugins | Auth(local) | File IO | Updater     │
└───────────────▲───────────────────────────────┬───────────────┘
                │ SQL (parametryzowane)          │ migrations
┌───────────────┴───────────────────────────────▼───────────────┐
│                         SQLite DB                               │
│  tables + indexes + views | WAL | backups | import/export       │
└────────────────────────────────────────────────────────────────┘
```

## 3. Podział na moduły (bounded contexts)

### 3.1. `management` (Zarządzanie)
- Zadania (tasks), listy, priorytety, statusy.
- Dzień (daily plan): „plan dnia”, checklisty, time blocks (opcjonalnie), podsumowanie.
- Projekty (projects): zadania w kontekście projektu, kamienie milowe (opcjonalnie), etykiety.
- Notatki (notes): szybkie notatki, powiązania do dnia/projektu.

### 3.2. `finance` (HomeFinance)
- Transakcje (transactions): data, kwota, waluta, typ (income/expense/transfer), kategoria, opis, tagi.
- Kategorie (categories): drzewo (opcjonalnie), ikona/kolor.
- Budżety (budgets): miesięczne, per kategoria i globalne.
- Raporty (reports): miesiąc/rok, trendy, kategorie, bilans, budżet vs realizacja.
- Import/eksport: CSV/JSON, import z bazy HomeFinance (mapowanie).

### 3.3. `shared`
- Ustawienia (settings): preferencje (waluta domyślna, start tygodnia, tryb dark/light, język).
- Słowniki (enum-y), walidacje, utilsy, „ID/Time/Date helpers”.
- System zdarzeń (domain events) i logowanie.

## 4. Proponowana struktura repo

> Konwencja: monorepo w stylu Tauri: `src` (frontend) + `src-tauri` (backend).

```
/
├─ src/
│  ├─ app/                 # bootstrap, routing, layout
│  ├─ features/
│  │  ├─ management/
│  │  ├─ finance/
│  │  └─ shared/
│  ├─ components/          # shadcn/ui + własne wrappery
│  ├─ lib/                 # api, hooks, utils
│  ├─ styles/              # tailwind + theme tokens
│  └─ assets/
├─ src-tauri/
│  ├─ src/
│  │  ├─ commands/         # endpointy (Tauri commands)
│  │  ├─ db/               # repozytoria, migracje, query
│  │  ├─ domain/           # modele domenowe, reguły
│  │  ├─ services/         # use-casy: finance/management
│  │  └─ main.rs
│  ├─ migrations/          # SQL migrations (up/down)
│  └─ tauri.conf.json
├─ docs/
│  ├─ ARCHITECTURE.md
│  ├─ PRD.md
│  └─ RULES.md
└─ tools/
   └─ scripts/             # export/import, release helpers
```

## 5. Warstwy i odpowiedzialności

### 5.1 Frontend (React)
- **UI components**: shadcn/ui + własne komponenty domenowe (np. TransactionTable, DayPlanBoard).
- **State**:
  - UI state (filtry, panele): np. Zustand lub Context.
  - Server state (dane): TanStack Query (cache, invalidacja) + adapter `tauriApi`.
- **Forms & validation**: React Hook Form + Zod (schema jako „single source of truth”).
- **Routing**: (preferowane) React Router lub TanStack Router; moduły jako „route groups”.

### 5.2 Backend (Rust, Tauri commands)
- Komendy: cienka warstwa API, walidacja wejścia, autoryzacja lokalna (opcjonalnie), wywołanie use-case.
- Use-casy: `finance_*`, `management_*` (tworzenie/edycja/usuwanie, raporty, import/eksport).
- Repozytoria DB: izolacja SQL, zawsze parametryzowane zapytania.
- Logowanie: poziomy (info/warn/error), diagnostyka importu/backupów.

## 6. Dane: SQLite

### 6.1 Storage
- Jedna baza na profil użytkownika: np. `%APPDATA%/ZarzadcaSuite/ZarzadcaSuite.db` (Windows) / odpowiedniki na Linux/macOS.
- Tryb **WAL** (wydajność i odporność na crash).
- Backup: spójny snapshot (checkpoint WAL) + eksport do ZIP.

### 6.2 Minimalny model danych (MVP)
**Management**
- `projects(id, name, status, created_at, updated_at)`
- `tasks(id, project_id?, title, status, priority, due_date?, estimate_minutes?, created_at, updated_at)`
- `daily_plans(id, date, summary?, created_at, updated_at)`
- `daily_plan_items(id, daily_plan_id, task_id?, title, order_no, done, notes?)`
- `notes(id, scope_type, scope_id?, title?, body, created_at, updated_at)`

**Finance**
- `accounts(id, name, currency, type, opening_balance, created_at, updated_at)` (opcjonalnie w MVP; można zacząć od „default account”)
- `categories(id, name, type, color?, icon?, parent_id?)`
- `transactions(id, date, amount, currency, type, category_id?, account_id?, description?, created_at, updated_at)`
- `budgets(id, month, year, category_id?, limit_amount, currency)`
- `tags(id, name)` + `transaction_tags(transaction_id, tag_id)` (opcjonalnie)

**Shared**
- `settings(key, value_json)`

### 6.3 Migracje
- Migracje SQL w `src-tauri/migrations/`:
  - numerowane: `0001_init.sql`, `0002_add_budgets.sql`, ...
  - test: migracja w górę/dół w CI.

## 7. Integracje i import z HomeFinance

### 7.1 Import z HomeFinance (SQLite)
HomeFinance v0.1 tworzył bazę SQLite w `%APPDATA%/HomeFinance/HomeFinance.db`.
Plan importu:
1. Użytkownik wskazuje plik `.db` (dialog systemowy).
2. Backend otwiera DB w trybie read-only i wykrywa schemat.
3. Mapowanie:
   - kategorie → `categories`
   - transakcje → `transactions`
   - budżety → `budgets` (jeśli istnieją)
4. Walidacja + raport importu (ile rekordów, konflikty, duplikaty).
5. Zapis do docelowej bazy Zarządca Suite w transakcji SQL.

### 7.2 Eksport
- CSV/JSON dla transakcji i zadań (separatnie).
- Backup całości: ZIP (db + settings + opcjonalnie attachments).

## 8. Bezpieczeństwo architektury (Tauri)
- Minimalny zakres uprawnień: tylko potrzebne pluginy i scopy plików.
- Brak zdalnej telemetrii w MVP.
- Dane lokalne: opcjonalne szyfrowanie backupów hasłem (np. AES-GCM), a hasło przechowywane w systemowym keychain.

## 9. Observability i diagnostyka
- Log plikowy + rotacja.
- „Debug panel” w UI (dla dev): wersje, ścieżki, status DB, wyniki migracji.

## 10. Build & Release
- Build: `npm|bun run build` + `tauri build`.
- Instalator Windows: NSIS (jak sugerują języki repo).
- Semver, changelog, opcjonalnie updater (Tauri Updater) w późniejszym etapie.

---

## Załącznik: kontrakty API (MVP)

### Finance
- `finance_list_transactions(filters)`
- `finance_create_transaction(dto)` / `finance_update_transaction(id, dto)` / `finance_delete_transaction(id)`
- `finance_list_categories()` / CRUD kategorii
- `finance_get_dashboard(month, year)`
- `finance_get_report(range)`

### Management
- `mgmt_list_tasks(filters)` + CRUD
- `mgmt_list_projects()` + CRUD
- `mgmt_get_daily_plan(date)` / `mgmt_save_daily_plan(date, items)`
- `mgmt_notes_*`

