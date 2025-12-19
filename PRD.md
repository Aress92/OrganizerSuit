# Zarządca Suite — PRD (Product Requirements Document)

Data: 2025-12-19  
Produkt: **Zarządca Suite** (desktop, offline-first)  
Repo źródłowe (legacy): `HomeFinance_v0.1` + `zarz-dca-dnia`

## 1. Cel produktu

### 1.1 Problem
Użytkownik prowadzi:
- planowanie dnia i zadań w jednym narzędziu,
- finanse domowe w drugim narzędziu,
co generuje tarcie: dwa różne interfejsy, dwa modele danych, brak wspólnego „kontekstu” (np. koszt projektu, wydatki w danym tygodniu vs obciążenie zadaniami).

### 1.2 Cel
Jedna aplikacja, która:
- zachowuje ergonomię i wygląd „Zarządzania”,
- zawiera komplet finansów z HomeFinance,
- daje wspólny dashboard i raporty (czas + pieniądze).

### 1.3 KPI (na MVP)
- Czas dodania transakcji < 10s (keyboard-friendly).
- Plan dnia do ułożenia w < 2 min (drag&drop / szybkie dodawanie).
- Import danych z HomeFinance: > 99% rekordów poprawnie przeniesionych (bez utraty).
- Uruchomienie app < 2s na typowym PC (po warm cache).

## 2. Użytkownicy i persony

1) **„Ogarniacz dnia”**  
Plan dnia, priorytety, checklisty, proste raporty postępu.

2) **„Kontroler domowego budżetu”**  
Szybko wpisuje transakcje, analizuje kategorie, budżety i trendy.

3) **„Łączący konteksty”** (power user)  
Chce widzieć koszt projektów, miesięczne cele i wpływ planu dnia na finanse.

## 3. Zakres

### 3.1 MVP (v0.1 Suite)
**Management**
- Zadania: CRUD + status + priorytet + termin.
- Plan dnia (per data): lista pozycji, kolejność, odhaczanie, notatka.
- Projekty: CRUD, przypisanie zadań do projektu.
- Notatki: CRUD, powiązanie do dnia/projektu.

**Finance**
- Transakcje: CRUD, typ (income/expense), kategoria, opis, data.
- Kategorie: CRUD (flat na MVP).
- Dashboard: saldo (miesiąc), suma przychodów/wydatków, top kategorie.
- Raport miesięczny: wykresy/summary per kategoria.
- Import z HomeFinance: import SQLite (read-only) + mapowanie podstawowe.
- Eksport CSV transakcji.

**Shared**
- Ustawienia: waluta domyślna, motyw (dark/light), format daty.
- Backup DB (kopiowanie + ZIP) + restore.

### 3.2 Poza MVP (v0.2+)
- Budżety miesięczne per kategoria + alerty.
- Konta/portfele i transfery.
- Etykiety (tagi) i zaawansowane filtry.
- Wydatki powiązane z projektami (cost tracking per project).
- Updater, release notes, podpisywanie binarek.

### 3.3 Non-goals (na teraz)
- Chmura/synchronizacja multi-device.
- Współdzielenie projektów między użytkownikami.
- Integracje bankowe (PSD2) w MVP.

## 4. Wymagania funkcjonalne (szczegółowo)

### 4.1 Management — Zadania
- [MGT-1] Dodaj zadanie (tytuł wymagany).
- [MGT-2] Edytuj: status, priorytet, termin, projekt.
- [MGT-3] Filtrowanie: status, projekt, termin (dziś/tydzień/opóźnione).
- [MGT-4] Szybkie tworzenie (Ctrl+K / quick add) — opcjonalnie.

### 4.2 Management — Plan dnia
- [DAY-1] Ekran dnia: lista pozycji (task lub „ad-hoc” item).
- [DAY-2] Zmiana kolejności (drag & drop).
- [DAY-3] Odhaczanie + notatka do pozycji.
- [DAY-4] Podsumowanie dnia (free text).

### 4.3 Finance — Transakcje
- [FIN-1] Dodaj transakcję: data, kwota, typ, kategoria (opcjonalnie), opis (opcjonalnie).
- [FIN-2] Edytuj i usuń transakcję.
- [FIN-3] Lista transakcji z filtrem (zakres dat, typ, kategoria).
- [FIN-4] Import z HomeFinance DB (SQLite).

### 4.4 Finance — Kategorie
- [CAT-1] CRUD kategorii (nazwa unikalna w obrębie typu).
- [CAT-2] Typ kategorii: income/expense.
- [CAT-3] Kolor/ikona (opcjonalnie na MVP).

### 4.5 Raporty i dashboard
- [RPT-1] Dashboard miesięczny: sumy + bilans.
- [RPT-2] Raport miesięczny wg kategorii.
- [RPT-3] Eksport CSV transakcji z filtrami.

### 4.6 Backup/restore
- [BCK-1] Backup bazy do ZIP (z timestampem).
- [BCK-2] Restore z ZIP (walidacja wersji schematu).
- [BCK-3] Konflikty: przy restore użytkownik świadomie nadpisuje dane.

## 5. Wymagania niefunkcjonalne

### 5.1 Offline-first
Wszystko działa bez internetu. Internet tylko dla opcjonalnego update.

### 5.2 Bezpieczeństwo
- Dane lokalne, bez telemetrii.
- Minimalne uprawnienia plikowe.
- Parametryzowane zapytania SQL.
- Logi bez wrażliwych danych (kwoty mogą być, ale bez opisów jeśli user włączy „privacy mode”).

### 5.3 Jakość i testowalność
- Warstwa domenowa testowalna (obliczenia raportów, walidacje).
- Automatyczne testy krytycznych flow (min. smoke e2e).

### 5.4 Wydajność
- Lista transakcji do 50k rekordów ma działać płynnie (paginacja/virtualizacja).
- Raport miesięczny generuje się < 500 ms dla typowego datasetu.

## 6. UX / UI (styl Zarządzania)

- Layout „app shell”: sidebar (moduły), topbar (wyszukiwarka/quick actions), content.
- Domyślnie tryb dark (jeśli już jest w Zarządzaniu) + toggle.
- Skróty klawiszowe dla najczęstszych operacji.
- Komponenty: shadcn/ui, spójne spacing i typografia.

## 7. Ryzyka i mitigacje

- **R1: Nieznany schemat bazy HomeFinance** → import w trybie „best effort”: wykrywanie tabel/kolumn, mapowanie z fallbackiem i raport.
- **R2: Rozrost zakresu** → twardy MVP i feature-flag na rzeczy „v0.2+”.
- **R3: Performance raportów** → indeksy i agregacje SQL + cache wyników per miesiąc.

## 8. Plan dostarczenia (proponowany)

### Milestone 1 — Core shell
- Tauri + React app shell, routing, theme.
- SQLite + migracje, pierwsze komendy.

### Milestone 2 — Management MVP
- tasks/projects/daily plan/notes.

### Milestone 3 — Finance MVP
- transactions/categories/dashboard/report + CSV export.

### Milestone 4 — Integracja i data migration
- import z HomeFinance DB + backup/restore.

### Milestone 5 — Stabilizacja i release
- testy, build pipeline, NSIS installer, tag/release.

