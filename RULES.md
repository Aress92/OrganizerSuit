# Zarządca Suite — RULES

Zasady pracy dla repozytorium łączącego finanse i zarządzanie w jednym produkcie. Dokument ma być traktowany jako „kontrakt zespołowy”.

## 1. Repo i workflow

### 1.1 Branching
- `main` — zawsze releasowalny.
- `dev` (opcjonalnie) — integracja przed wydaniem.
- Feature branche: `feat/<obszar>-<opis>` (np. `feat/finance-import`).
- Fix branche: `fix/<opis>`.

### 1.2 Commity (Conventional Commits)
Format:
- `feat(scope): ...`
- `fix(scope): ...`
- `refactor(scope): ...`
- `docs(scope): ...`
- `test(scope): ...`
- `chore(scope): ...`

Scope przykłady: `finance`, `management`, `shared`, `db`, `tauri`, `ui`.

### 1.3 PR
PR musi zawierać:
- opis „dlaczego”,
- checklistę testów (manual + automaty),
- screenshoty zmian UI (jeśli dotyczy).

## 2. Standardy frontend (React + TS)

### 2.1 TypeScript
- `strict: true` (docelowo).
- Nie używamy `any` bez uzasadnienia i komentarza.
- DTO między UI i backendem: osobne typy + walidacja (Zod).

### 2.2 Struktura kodu
- `src/features/<module>/` — wszystko domenowe.
- `src/lib/tauri/` — wrappery na `invoke`.
- `src/components/` — wspólne komponenty UI (shadcn + custom).

### 2.3 Styling / UI
- shadcn/ui jako baza; **nie duplikujemy** stylów komponentów bez potrzeby.
- Tailwind: preferuj utility classes; jeśli rośnie złożoność → komponent/wrapper.
- Tematy: tokeny w jednym miejscu (np. `src/styles/theme.css` lub konfiguracja shadcn).

### 2.4 Stan i dane
- Dane z backendu idą przez warstwę `api` (nie wywołujemy `invoke` w komponentach widoków).
- Cache/invalidation: jedna strategia (np. TanStack Query) — brak „ręcznych” cache’y per ekran.

### 2.5 Testy
- Logika domenowa (formatowanie, obliczenia raportów) → testy jednostkowe.
- UI smoke: minimum testów e2e (Playwright) dla krytycznych flow (np. dodanie transakcji, plan dnia).

## 3. Standardy backend (Rust / Tauri)

### 3.1 Komendy
- Nazwy stabilne, wersjonowane gdy trzeba (np. `finance_create_transaction_v2` tylko przy łamaniu kompatybilności).
- Każda komenda:
  - waliduje input,
  - nie panikuje,
  - zwraca spójny typ błędu (np. `AppError`).

### 3.2 SQL i repozytoria
- **Zawsze** parametryzowane zapytania (brak string-concat SQL).
- Repozytoria DB nie zawierają logiki biznesowej (ta jest w `services/`).
- Migracje w repo i automatyczny „migrate on startup”.

### 3.3 Lint/format
- `cargo fmt` obowiązkowo.
- `cargo clippy -- -D warnings` w CI.

### 3.4 Pliki i uprawnienia
- Operacje plikowe tylko przez kontrolowane ścieżki (app data dir / plik wskazany przez użytkownika).
- Minimalne scopy Tauri (least privilege).

## 4. Bezpieczeństwo i prywatność

### 4.1 Dane lokalne
- Domyślnie dane tylko lokalnie.
- Backup opcjonalnie szyfrowany hasłem.
- Sekrety (jeśli wystąpią) → systemowy keychain, nie plain text w DB.

### 4.2 Input validation
- Walidacja po stronie UI (Zod) + po stronie backendu (Rust).
- Granice: kwoty, daty, długości opisów, nazwy kategorii, itp.

### 4.3 Supply chain
- Lockfile (npm/bun) trzymamy w repo.
- Update zależności w osobnych PR-ach.
- Brak niezweryfikowanych binarek w repo.

## 5. Wydajność i UX
- Nie blokujemy UI: długie operacje (import, raporty) → progress + możliwość anulowania.
- Zapytania raportowe: indeksy w DB, agregacje po stronie SQL gdy możliwe.

## 6. Definicja „Done”
Feature uznany za skończony jeśli:
- działa end-to-end (UI → DB),
- ma testy dla logiki krytycznej,
- nie psuje lint/format,
- ma aktualizację PRD/ARCHITECTURE jeśli zmienia założenia.

