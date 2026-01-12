# OrganizerSuit

Aplikacja desktopowa laczaca zarzadzanie zadaniami i projektami z kontrola finansow domowych. Zbudowana z wykorzystaniem nowoczesnych technologii, w pelni offline i z naciskiem na prywatnosc.

![Wersja](https://img.shields.io/badge/wersja-0.1.0-blue)
![Platforma](https://img.shields.io/badge/platforma-Windows-lightgrey)
![Licencja](https://img.shields.io/badge/licencja-MIT-green)

## Funkcje

### Zarzadzanie zadaniami
- **Zadania** - Tworzenie, edycja i sledzenie zadan z priorytetami (niski/sredni/wysoki) i statusami (do zrobienia/w trakcie/zrobione)
- **Projekty** - Organizacja zadan w projekty ze sledzeniem postepu
- **Plan dnia** - Planowanie dnia z checklista, przeciaganiem elementow i podsumowaniem dnia
- **Notatki** - Szybkie notatki powiazane z dniami, projektami lub samodzielne

### Finanse osobiste
- **Transakcje** - Sledzenie przychodow i wydatkow z kategoriami
- **Kategorie** - Konfigurowalne kategorie z ikonami i kolorami
- **Budzety** - Ustawianie miesiecznych budzetow per kategoria ze sledzeniem postepu
- **Dashboard** - Miesieczny przeglad z wykresami i statystykami
- **Raporty** - Szczegolowe raporty miesieczne wg kategorii z wizualizacjami

### Dodatkowe funkcje
- **Wiele okien** - Glowna aplikacja + plywajacy widget zadan (zawsze na wierzchu)
- **Zasobnik systemowy** - Minimalizacja do zasobnika, szybki dostep z menu
- **Ciemny/Jasny motyw** - Przelaczanie miedzy motywami
- **Wielojezycznosc** - Obsluga jezyka polskiego i angielskiego
- **Skroty klawiszowe** - Szybka nawigacja i akcje
- **Import/Eksport** - Import z HomeFinance, eksport do CSV
- **Kopia zapasowa** - Pelny backup i przywracanie bazy danych

## Zrzuty ekranu

*Wkrotce*

## Instalacja

### Instalator Windows
Pobierz najnowszy instalator z [Releases](https://github.com/AdrianBesworski/OrganizerSuit/releases):
- `OrganizerSuit_0.1.0_x64-setup.exe` (instalator NSIS)
- `OrganizerSuit_0.1.0_x64_en-US.msi` (instalator MSI)

### Wymagania
- Windows 10/11 (64-bit)
- Microsoft Edge WebView2 Runtime (instalowany automatycznie jesli brakuje)

## Rozwoj

### Wymagania wstepne
- [Node.js](https://nodejs.org/) (v18+)
- [Rust](https://rustup.rs/) (najnowsza stabilna wersja)
- [Tauri CLI](https://tauri.app/)

### Konfiguracja
```bash
# Sklonuj repozytorium
git clone https://github.com/AdrianBesworski/OrganizerSuit.git
cd OrganizerSuit

# Zainstaluj zaleznosci
npm install

# Uruchom w trybie deweloperskim
npm run tauri:dev

# Zbuduj wersje produkcyjna
npm run tauri:build
```

### Komendy
| Komenda | Opis |
|---------|------|
| `npm run dev` | Uruchom serwer deweloperski frontendu |
| `npm run tauri:dev` | Uruchom Tauri w trybie deweloperskim |
| `npm run tauri:build` | Zbuduj instalator produkcyjny |
| `npm run test` | Uruchom testy w trybie watch |
| `npm run test:run` | Uruchom testy jednorazowo |
| `npm run lint` | Uruchom ESLint |

## Stos technologiczny

### Frontend
- **React 18** - Biblioteka UI
- **TypeScript** - Bezpieczenstwo typow
- **Vite** - Narzedzie do budowania
- **Tailwind CSS** - Stylowanie
- **shadcn/ui** - Komponenty UI
- **TanStack Query** - Zarzadzanie stanem asynchronicznym
- **React Router** - Routing
- **React Hook Form + Zod** - Obsluga formularzy i walidacja
- **Recharts** - Wykresy i wizualizacje
- **i18next** - Wielojezycznosc

### Backend
- **Tauri 2** - Framework desktopowy
- **Rust** - Jezyk backendowy
- **SQLite** - Lokalna baza danych (rusqlite + r2d2)

## Architektura

```
src/                      # Frontend React
├── components/
│   ├── ui/              # Komponenty shadcn/ui
│   ├── layout/          # AppLayout, Sidebar, TopBar
│   ├── widget/          # Komponenty okna widgetu
│   └── shared/          # Komponenty wspoldzielone
├── pages/               # Komponenty stron
├── lib/
│   ├── tauri-api.ts     # Wrapper API Tauri
│   ├── queries/         # Hooki React Query
│   └── validations.ts   # Schematy Zod
├── contexts/            # Konteksty React
└── i18n/                # Tlumaczenia

src-tauri/               # Backend Rust
├── src/
│   ├── commands/        # Handlery komend Tauri
│   ├── domain/          # Modele encji
│   ├── repositories/    # Warstwa dostepu do danych
│   ├── services/        # Logika biznesowa
│   └── db/              # Polaczenie z baza i migracje
└── migrations/          # Pliki migracji SQL
```

## Przechowywanie danych

Wszystkie dane sa przechowywane lokalnie w bazie SQLite:
- Lokalizacja: `%APPDATA%/com.organizersuit.app/OrganizerSuit.db`
- Brak synchronizacji w chmurze, brak telemetrii - Twoje dane pozostaja na Twoim urzadzeniu

## Skroty klawiszowe

| Skrot | Akcja |
|-------|-------|
| `Ctrl+N` | Nowe zadanie / transakcja |
| `Ctrl+P` | Nowy element planu dnia |
| `Ctrl+D` | Przejdz do Dashboardu |
| `Ctrl+T` | Przejdz do Zadan |
| `Ctrl+F` | Przejdz do Finansow |
| `Ctrl+K` | Wyszukiwanie globalne |
| `Escape` | Zamknij okno dialogowe |

## Wspolpraca

Zapraszamy do wspolpracy! Mozesz zglosic Pull Request.

1. Zforkuj repozytorium
2. Utworz galaz funkcji (`git checkout -b feature/super-funkcja`)
3. Zatwierdz zmiany (`git commit -m 'feat: dodaj super funkcje'`)
4. Wypchnij na galaz (`git push origin feature/super-funkcja`)
5. Otworz Pull Request

## Licencja

Ten projekt jest licencjonowany na podstawie licencji MIT - szczegoly w pliku [LICENSE](LICENSE).

## Podziekowania

- [Tauri](https://tauri.app/) - Framework aplikacji desktopowych
- [shadcn/ui](https://ui.shadcn.com/) - Komponenty UI
- [Lucide](https://lucide.dev/) - Ikony

---

**[English version](README.md)**
