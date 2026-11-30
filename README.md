# Apartamenty Łeba - Website Project

[Visit the Website](https://morzeiplaza.com/)

## Decyzje wspólne

Indeks decyzji dotyczących wielu obszarów. Źródłem jest wiersz decyzji w [backlogu](docs/backlog.md).

- `D3`: strona jest hostowana na GitHub Pages (workflow `pages.yml`) zamiast na serwerze domowym.
- `D4`: DNS domeny jest w home.pl; Cloudflare (DNS, tunel, proxy) nie jest używany.
- `D5`: serwer domowy usunięty od razu, bez czekania 48 godzin na propagację DNS, bo poza sezonem letnim strona nie jest używana.
- `D2`: stos strony to Astro 7, TypeScript strict, zależności z npm, fonty self-hosted; część o `@astrojs/node` zastąpiona przez `D3` (build statyczny).
- `D1`: zastąpione przez `D3`, `D4`, `D5` (było: self-hosted runner na serwerze domowym).
- `E1-D20`: na produkcji jest prototyp `tmp/prototyp-mobilny` przeniesiony do aplikacji Astro; cutover `E1-T12` 2026-11-23.
- `E1-D21`: na produkcji są odstępstwa prototypu: podstrony jako hashe (`/#morze` itd.), stare adresy tylko przekierowują, sitemap 3 adresy; pinezka prosto do slajdu; natywne pola dat zamiast flatpickr; bez miniatury mapy na komputerze.
- `E1-D22`: polityka prywatności (`E1-T11`) nie blokuje wdrożenia; dodamy ją, gdy użytkownik poda dane administratora.
- `E1-D23`: prototyp przeniesiony drogą B+, portem prawie 1:1 na komponenty `.astro` i moduły TS, z `getImage`, jednym słownikiem `src/i18n`, danymi `opinie/*.json` importowanymi przy buildzie i fontami z Fonts API.
- `E1-D24`: zastąpione przez `D3` (było: build zdjęć w Dockerze z `@img/sharp-wasm32`); zostało tylko webp.
- `E1-D25`: port prototypu poszedł na `main` (2026-11-23) bez canary i bez bramki QA obok produkcji; przed pushem lokalnie e2e 116/116 i 55/55 oraz `check`, `test`, `lint`, `build`.

Karty decyzji:

- [wdrozenie](docs/decyzje/wdrozenie.md): czytaj, gdy zmieniasz hosting, DNS domeny, GitHub Pages albo CI/CD (workflow publikacji i synchronizacji).
- [front](docs/decyzje/front.md): czytaj, gdy zmieniasz wygląd, teksty, języki, mapę, zdjęcia, stare adresy i przekierowania, kalendarz albo formularz rezerwacji.
- [widocznosc](docs/decyzje/widocznosc.md): czytaj, gdy zakładasz albo zmieniasz wizytówkę w Mapach Google (Profil Firmy w Google) albo pinezkę projektu.
- [jednorazowe](docs/decyzje/jednorazowe.md): czytaj, gdy szukasz, jak przebiegła zamknięta sprawa (np. kolejność i zabezpieczenia cutovera `E1-T12`).

## Gdzie co jest

| Ścieżka | Zawartość |
| --- | --- |
| `docs/backlog.md` | Bieżący backlog (`E0 Prace bieżące`, `E1 Przebudowa na Node.js`): zadania, status z dowodami, decyzje z powodami, blokery |
| `docs/decyzje/` | Karty decyzji (indeks wyżej) |
| `docs/heller/` | Raporty konsultacji Hellera Inżyniera (przebudowa na Node.js: `2026-11-22-przebudowa-node-inzynier.md`; poprawki po bramce QA prototypu: `2026-11-22-poprawki-qa-prototyp-inzynier.md`; przeniesienie prototypu do aplikacji i cutover: `2026-11-22-przeniesienie-prototypu-cutover-inzynier.md`) |
| `docs/qa-prototyp-2026-11-22/backlog.md` | Rejestr bramki QA prototypu (`E1-T23`) |
| `INSTRUKCJA_PODPIECIA.md` | Podpięcie Apify i iCal z Booking.com (sekrety GitHub Actions) |
| `.github/workflows/sync-calendar.yml` | Synchronizacja kalendarzy i opinii z Booking.com co 6 h; commituje `opinie/availability.json` i `opinie/opinie.json` z `[skip ci]` |
| `.github/workflows/pages.yml` | Build i publikacja strony na GitHub Pages (sekcja „Wdrożenie”) |
| `scripts/` | `sync-calendar.js`, `sync-reviews.js` (wołane przez workflow synchronizacji) |
| `src/` | Strona Astro (`D2`): jedna strona `pages/[...lang]/index.astro` na `/`, `/en/`, `/de/` z widokami na hashach (`/#morze`, `/#plaza`, `/#opinie`, `/#galeria-morze`, `/#galeria-plaza`); `/morze/`, `/plaza/`, `/opinie/` (i EN, DE) oraz `.html` to przekierowania generowane w `astro.config.mjs` (`E1-D21`); `pages/sitemap.xml.ts`, `pages/robots.txt.ts`; komponenty `AppHeader`, `Stage`, `TabBar`, `ApartmentSlide`, `GalleryView`, `ReviewsView`, `MapDialog`, `BookingDialog`, `ContactDialog`, `InfoDialog`, `PhotoDialog`, `SlideBackground`, `Sprite`, `SpriteIcon`; skrypty klienta `scripts/*.ts`; style `styles/{tokens,shell,controls,pages,dialogs,booking,desktop}.css`; `layouts/Base.astro`; słowniki `i18n/`; `lib/{route,booking-form,booking-dates,images}.ts`; dane `data/` (`contact.ts`, `apartments.ts`, `reviews.ts`); zdjęcia `assets/` |
| `public/` | Pliki pod stałymi adresami: `CNAME` (zostaje, ale przy źródle GitHub Actions GitHub Pages go ignoruje; domena jest w ustawieniach Pages, `E0-T7`), `favicon.ico`, `materiały/`, `zdjecia/qr.png` |
| `opinie/` | `availability.json`, `opinie.json` z synchronizacji; strona importuje je przy buildzie (`E1-D6`) |
| `tests/e2e/` | Testy Playwright (`npm run test:e2e`, `E1-T40`) |

## Uruchomienie lokalne

Kod Astro jest na `main`; Node `>=22.23.4` (`engines` w `package.json`). Po `npm install`:

| Komenda | Działanie |
| --- | --- |
| `npm run dev` | Serwer deweloperski Astro |
| `npm run build` | Build statyczny do `dist/` (to samo publikuje GitHub Pages; zdjęcia tylko webp) |
| `npm run preview` | `astro preview`: podgląd zbudowanego `dist/` na http://localhost:4321 |
| `npm run check` | `astro check` (TypeScript strict) |
| `npm test` | Vitest: parytet kluczy słowników, logika dat rezerwacji, router na hashach, formularz rezerwacji |
| `npm run lint` | ESLint i `prettier --check` |
| `npm run test:e2e` | Testy Playwright z `tests/e2e/` na prototypie albo na zbudowanej stronie (`npm run preview`, np. `E2E_URL=http://localhost:4321/`); adres `E2E_URL` (zakończony `/`, domyślnie `http://localhost:4401/`), przeglądarka `E2E_CHROMIUM` (w praktyce wymagana; na tym komputerze `%LOCALAPPDATA%\ms-playwright\chromium-1248\chrome-win64\chrome.exe`); zrzuty w `tmp/e2e-shots/` |

## Overview
A modern, responsive website showcasing rental apartments in Łeba. The project includes an interactive landing page with a photo carousel and dedicated galleries for each apartment.

## Main Features

### Home Page
- Interactive image slider featuring the building and apartment interiors
- Responsive contact panels with dynamic positioning
- Button linking to tourist attractions (opens in a new tab)
- Navigation to individual apartment galleries
- Fully optimized for mobile devices
- Smooth animations and transitions

### Photos
- Separate galleries for Apartment Morze and Apartment Plaża
- Hover zoom effect on photos
- Interactive return button to the homepage
- Responsive design for various screen sizes
- Optimized modal viewer for image display

### Reviews
- Dedicated page for customer reviews
- Responsive layout with styled components
- Optimized loading and presentation

## Implementation

### Technologie
Astro 7 (build statyczny, `output: 'static'`, `D3`), TypeScript strict, Leaflet + OpenStreetMap (ładowany po otwarciu mapy), Vitest, Playwright (e2e), ESLint, Prettier (`D2`). Do 2026-11-23 na `main` działała stara strona statyczna (HTML, CSS, JavaScript, Flickity.js); jej wersja to tag `pre-redesign` (`268c30e`).

### Project Structure
Sekcja „Gdzie co jest” na początku pliku.

## Code
- Grouped selectors for better performance
- Updated CSS syntax
- Media query optimization
- Modular and maintainable structure

## Performance Enhancements
- Responsive images with appropriate attributes
- Fast loading due to optimized CSS and assets
- Core Web Vitals improvements
- Reduced First Contentful Paint
- Browser cache optimization

## SEO
- Clean, semantic HTML structure
- SEO-friendly URLs
- Optimized meta tags for better indexing
- Image and asset compression

## Compatibility
- Support for modern browsers
- Fallbacks for older browser versions
- Responsive across all screen sizes and resolutions

## Hosting i dostęp

- Hosting: GitHub Pages w publicznym repo `matpra23/Morze_i_Plaza` (API 2026-11-30: `visibility: public`), domena własna `morzeiplaza.com` (`D3`). Źródło publikacji: GitHub Actions (`build_type=workflow`), domena w ustawieniach Pages ustawiona przez API (`cname=morzeiplaza.com`). 2026-11-30 źródło było od 18:21 do 20:12 UTC „Deploy from a branch” (`build_type: legacy`) po zapisie domeny w UI; przywrócone przez API (`E0-T7`, pułapka 7). Pliki `CNAME` (`public/CNAME` i główny z commitu `cfd885f`) zostają, ale przy źródle GitHub Actions GitHub Pages je ignoruje (`E0-T7`).
- DNS: w home.pl, serwery nazw home.pl (`dns.home.pl`, `dns2.home.pl`, `dns3.home.pl`); rekordy: 4 x A dla `@` (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) i CNAME `www` -> `matpra23.github.io`; bez Cloudflare (`D4`).
- HTTPS: certyfikat Let's Encrypt wydaje i odnawia GitHub; `www` i `http` przekierowują 301 na `https://morzeiplaza.com/`.
- Lokalny `.env` i `tmp/` są w `.gitignore`.
- Lokalny klon na komputerze dev: `origin` = `https://matpra23@github.com/matpra23/Morze_i_Plaza.git`, upstream `main` -> `origin/main`. Aktywnym kontem `gh` jest `office-worker-sbs` (inne projekty), a `matpra23` jest zalogowany w `gh` jako drugie konto. Repo ma własny helper poświadczeń (`git config --local`): `credential.https://github.com.helper` = `""`, a potem `!f() { test "$1" = get && echo username=matpra23 && echo "password=$(gh auth token -u matpra23)"; }; f`. Globalny helper (GCM `manager`) nie ma poświadczeń `matpra23`, a `gh auth git-credential` daje token tylko aktywnego konta (`E0-T3`).

## Wdrożenie

- Workflow `.github/workflows/pages.yml` startuje przy pushu na `main`, po workflow „Sync Booking.com Data (Calendars & Reviews)” (`workflow_run`, tylko conclusion `success`, `E0-D2`) i ręcznie. Job `build` na `ubuntu-latest` (Node 24): `npm ci`, `npm run build`, upload `dist`; job `deploy`: `actions/deploy-pages`.
- Ręczne wdrożenie: w lokalnym folderze `GH_TOKEN=$(gh auth token -u matpra23) gh workflow run pages.yml`.
- Z pushów wdraża tylko push na `main` (także merge PR na GitHubie). Push na inną gałąź i commit z `[skip ci]` niczego nie wdrażają. Commit tylko dokumentacji kończ `[skip ci]`.
- Komendy `gh` w lokalnym folderze wymagają prefiksu `GH_TOKEN=$(gh auth token -u matpra23)`, bo aktywne konto `office-worker-sbs` dostaje `HTTP 404` na tym repo.

## Pułapki

1. Publicznie serwowany jest tylko build Astro (`dist`), a nie całe repo; plik pod stałym adresem musi leżeć w `public/`.
2. Commity synchronizacji mają `[skip ci]`, dlatego `pages.yml` ma osobny trigger `workflow_run` (`E0-D2`).
3. Na komputerze dev push działa przez token `matpra23` z `gh auth token -u matpra23`. Wylogowanie `matpra23` z `gh` zepsuje push i fetch; przełączanie aktywnego konta `gh` na nie nie wpływa.
4. Każdy `<Picture>` z `astro:assets` musi mieć `fallbackFormat="webp"`. Bez tego Astro robi zapasowy `<img>` w PNG w pełnej rozdzielczości oryginału (pliki do 17 MB, katalog `_astro` 201 MB zamiast 19 MB) (`E1-D8`).
5. Wpis w `redirects` w `astro.config.mjs` dla adresu, który ma prerenderowany plik (np. `/index.html`), build pomija bez błędu (`E1-D7`). Pozostałe przekierowania build statyczny zapisuje jako strony HTML, które przekierowują w przeglądarce, więc serwer zwraca 200, a nie 301 (np. `/morze/`); adres kończący się na `.html` (np. `/galeriamorze/galerymorze.html`) GitHub Pages najpierw przekierowuje 301 na tę samą ścieżkę z `/` na końcu.
6. Push zmian w `.github/workflows/` wymaga zakresu `workflow` w tokenie `gh` konta `matpra23` (dodany 2026-11-22). Bez niego GitHub odrzuca push: „refusing to allow an OAuth App to create or update workflow … without `workflow` scope”.
7. Zapis domeny w Settings → Pages przez UI może przełączyć źródło na „Deploy from a branch” (`build_type: legacy`) i dodać commit „Create CNAME”; wtedy każdy push na `main` uruchamia Jekylla na surowym repo, który przy powodzeniu opublikowałby README zamiast strony Astro. Domenę ustawiaj przez API razem ze źródłem: `GH_TOKEN=$(gh auth token -u matpra23) gh api -X PUT repos/matpra23/Morze_i_Plaza/pages -f build_type=workflow -f cname=morzeiplaza.com` (`E0-T7`).
