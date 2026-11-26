# Apartamenty Łeba - Website Project

[Visit the Website](https://morzeiplaza.com/)

## Decyzje wspólne

Indeks decyzji dotyczących wielu obszarów. Źródłem jest wiersz decyzji w [backlogu](docs/backlog.md).

- `D1`: zmiany wdrażamy przez self-hosted runner GitHub Actions na serwerze domowym (push na `main` -> `git pull --ff-only` + `docker compose up -d --build web`).
- `D2`: stos strony to Astro 7 + `@astrojs/node` (standalone, strony prerenderowane); od cutovera `E1-T12` (2026-11-23) na `main` i na produkcji.
- `E1-D20`: na produkcji jest prototyp `tmp/prototyp-mobilny` przeniesiony do aplikacji Astro, na obrazie Node (`E1-T10`); cutover `E1-T12` 2026-11-23.
- `E1-D21`: na produkcji są odstępstwa prototypu: podstrony jako hashe (`/#morze` itd.), stare adresy tylko przekierowują, sitemap 3 adresy; pinezka prosto do slajdu; natywne pola dat zamiast flatpickr; bez miniatury mapy na komputerze.
- `E1-D22`: polityka prywatności (`E1-T11`) nie blokuje wdrożenia; dodamy ją, gdy użytkownik poda dane administratora.
- `E1-D23`: prototyp przeniesiony drogą B+, portem prawie 1:1 na komponenty `.astro` i moduły TS, z `getImage`, jednym słownikiem `src/i18n`, danymi `opinie/*.json` importowanymi przy buildzie i fontami z Fonts API.
- `E1-D24`: zdjęcia budujemy przy buildzie w Dockerze z `@img/sharp-wasm32` (CPU serwera bez x86-64-v2), tylko webp, bez cache mount.
- `E1-D25`: port prototypu poszedł na `main` (2026-11-23) bez canary i bez bramki QA obok produkcji; przed pushem lokalnie e2e 116/116 i 55/55 oraz `check`, `test`, `lint`, `build`.

Karty decyzji:

- [wdrozenie](docs/decyzje/wdrozenie.md): czytaj, gdy zmieniasz hosting, tunel Cloudflare, Docker, compose albo CI/CD.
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
| `.github/workflows/deploy.yml` | Wdrożenie na serwer domowy (sekcja „Wdrożenie”) |
| `scripts/` | `sync-calendar.js`, `sync-reviews.js` (wołane przez workflow synchronizacji) |
| `src/` | Strona Astro (`D2`): jedna strona `pages/[...lang]/index.astro` na `/`, `/en/`, `/de/` z widokami na hashach (`/#morze`, `/#plaza`, `/#opinie`, `/#galeria-morze`, `/#galeria-plaza`); `/morze/`, `/plaza/`, `/opinie/` (i EN, DE) oraz `.html` to przekierowania generowane w `astro.config.mjs` (`E1-D21`); `pages/sitemap.xml.ts`, `pages/robots.txt.ts`; komponenty `AppHeader`, `Stage`, `TabBar`, `ApartmentSlide`, `GalleryView`, `ReviewsView`, `MapDialog`, `BookingDialog`, `ContactDialog`, `InfoDialog`, `PhotoDialog`, `SlideBackground`, `Sprite`, `SpriteIcon`; skrypty klienta `scripts/*.ts`; style `styles/{tokens,shell,controls,pages,dialogs,booking,desktop}.css`; `layouts/Base.astro`; słowniki `i18n/`; `lib/{route,booking-form,booking-dates,images}.ts`; dane `data/` (`contact.ts`, `apartments.ts`, `reviews.ts`); zdjęcia `assets/` |
| `public/` | Pliki pod stałymi adresami: `favicon.ico`, `materiały/`, `zdjecia/qr.png` |
| `opinie/` | `availability.json`, `opinie.json` z synchronizacji; strona importuje je przy buildzie (`E1-D6`) |
| `Dockerfile`, `.dockerignore` | Obraz Node `node:24-alpine` (wieloetapowy, `@img/sharp-wasm32`, `tini`, `USER node`, port 80, HEALTHCHECK) (`E1-T10`, `E1-D24`) |
| `tests/e2e/` | Testy Playwright (`npm run test:e2e`, `E1-T40`) |

## Uruchomienie lokalne

Kod Astro jest na `main` (od `E1-T12`) i na `redesign`; Node `>=22.23.4` (`engines` w `package.json`). Po `npm install`:

| Komenda | Działanie |
| --- | --- |
| `npm run dev` | Serwer deweloperski Astro |
| `npm run build` | Build do `dist/` (strony prerenderowane, zdjęcia tylko webp, `E1-D24`) |
| `npm start` | Serwer produkcyjny `node dist/server/entry.mjs` na http://localhost:4321 (port zmienia zmienna `PORT`); wymaga wcześniejszego `npm run build` |
| `npm run preview` | `astro preview` |
| `npm run check` | `astro check` (TypeScript strict) |
| `npm test` | Vitest: parytet kluczy słowników, logika dat rezerwacji, router na hashach, formularz rezerwacji |
| `npm run lint` | ESLint i `prettier --check` |
| `npm run test:e2e` | Testy Playwright z `tests/e2e/` na prototypie albo na zbudowanej aplikacji (`node dist/server/entry.mjs`, np. `E2E_URL=http://127.0.0.1:4402/`); adres `E2E_URL` (zakończony `/`, domyślnie `http://localhost:4401/`), przeglądarka `E2E_CHROMIUM` (w praktyce wymagana; na tym komputerze `%LOCALAPPDATA%\ms-playwright\chromium-1248\chrome-win64\chrome.exe`); zrzuty w `tmp/e2e-shots/` |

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
Astro 7 + `@astrojs/node` (standalone), TypeScript strict, Leaflet + OpenStreetMap (ładowany po otwarciu mapy), Vitest, Playwright (e2e), ESLint, Prettier (`D2`). Do 2026-11-23 na `main` działała stara strona statyczna (HTML, CSS, JavaScript, Flickity.js); jej wersja to tag `pre-redesign` (`268c30e`).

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

- Serwer domowy: Ubuntu 26.04.1 LTS z CasaOS, IP `192.168.100.5`, Docker 29.5.3, compose 2.40.3.
- Dostęp: `ssh user@192.168.100.5`, klucz `~/.ssh/homeserver` (na komputerze dev); hasło w lokalnym `.env` jako `HOME_SERVER_SSH_PASSWORD`. Użytkownik `user` jest w grupach `sudo` i `docker`.
- Układ na serwerze, w `/DATA/AppData/morzeiplaza/`:
  - `docker-compose.yml` (poza repo, właściciel root): usługa `web` (`build: ./app`, obraz `morzeiplaza-web:latest` z `Dockerfile`, `container_name: morzeiplaza-web`, `restart: unless-stopped`, bez `init` i bez `ports`, port 80 tylko w sieci) i usługa `cloudflared` (kontener `cloudflared-tunnel`, `tunnel --no-autoupdate run`, token ze zmiennej `TUNNEL_TOKEN`); obie w sieci `web_isolated` (w Dockerze `morzeiplaza_web_isolated`).
  - `.env` (chmod 600): `TUNNEL_TOKEN`.
  - `app/`: klon tego repo; `gh` na serwerze zalogowany jako `matpra23`.
- Cloudflare Tunnel zarządzany z panelu Cloudflare: Public Hostname `morzeiplaza.com` i `www.morzeiplaza.com` -> `http://morzeiplaza-web:80`.
- Lokalny `.env` (w `.gitignore`): `HOME_SERVER_HOST`, `HOME_SERVER_SSH_USER`, `HOME_SERVER_SSH_PASSWORD`, `CLOUDFLARE_TUNNEL_TOKEN`. `tmp/` jest w `.gitignore` (od `E1-T1`).
- Lokalny klon na komputerze dev: `origin` = `https://matpra23@github.com/matpra23/Morze_i_Plaza.git`, upstream `main` -> `origin/main`. Aktywnym kontem `gh` jest `office-worker-sbs` (inne projekty), a `matpra23` jest zalogowany w `gh` jako drugie konto. Repo ma własny helper poświadczeń (`git config --local`): `credential.https://github.com.helper` = `""`, a potem `!f() { test "$1" = get && echo username=matpra23 && echo "password=$(gh auth token -u matpra23)"; }; f`. Globalny helper (GCM `manager`) nie ma poświadczeń `matpra23`, a `gh auth git-credential` daje token tylko aktywnego konta (`E0-T3`).

## Wdrożenie

- Self-hosted runner GitHub Actions `homeserver` (v2.338.2, `~/actions-runner` na serwerze, usługa systemd `actions.runner.matpra23-Morze_i_Plaza.homeserver`, enabled).
- Workflow `.github/workflows/deploy.yml` startuje przy pushu na `main`, po workflow „Sync Booking.com Data (Calendars & Reviews)” (`workflow_run`, tylko conclusion `success`) i ręcznie. Kroki w `/DATA/AppData/morzeiplaza`: `git -C app pull --ff-only`, `docker compose up -d --build --wait --wait-timeout 120 web`, potem przez tunel sprawdzenie `<html lang="pl">`, `"en"`, `"de"` na `/`, `/en/`, `/de/`.
- Ręczne wdrożenie: w lokalnym folderze `GH_TOKEN=$(gh auth token -u matpra23) gh workflow run deploy.yml` albo na serwerze te same dwie komendy w `/DATA/AppData/morzeiplaza`.
- Cofnięcie nowego frontu (`E1-T12`): na serwerze w `/DATA/AppData/morzeiplaza` `docker tag morzeiplaza-web:nginx-backup morzeiplaza-web:latest && docker compose up -d --no-build web` (sekundy, nie dotyka `app/`); trwale `git revert -m 1 7709117` na `main` (stara strona wraca przez deploy, `pre-redesign` = `268c30e`). Bez revertu najbliższa synchronizacja (`workflow_run`) przebuduje obraz Astro.
- Z pushów wdraża tylko push na `main` (także merge PR na GitHubie). Push na inną gałąź i commit z `[skip ci]` niczego nie wdrażają. Commit tylko dokumentacji kończ `[skip ci]`.
- Komendy `gh` w lokalnym folderze wymagają prefiksu `GH_TOKEN=$(gh auth token -u matpra23)`, bo aktywne konto `office-worker-sbs` dostaje `HTTP 404` na tym repo.

## Zatrzymanie i wznowienie strony

Strona działa 24/7: compose ma `restart: unless-stopped`, a usługi `docker` i runnera są `enabled`, więc po restarcie serwera wstaje sama. Kontener zatrzymany ręcznie zostaje zatrzymany także po restarcie serwera.

| Cel | Zatrzymanie | Wznowienie |
| --- | --- | --- |
| Zdjąć stronę z internetu (kontener `web` dalej działa) | na serwerze: `cd /DATA/AppData/morzeiplaza && docker compose stop cloudflared` | `cd /DATA/AppData/morzeiplaza && docker compose start cloudflared` |
| Zatrzymać wszystko | na serwerze: `cd /DATA/AppData/morzeiplaza && docker compose stop`; w lokalnym folderze: `GH_TOKEN=$(gh auth token -u matpra23) gh workflow disable deploy.yml` | w lokalnym folderze: `GH_TOKEN=$(gh auth token -u matpra23) gh workflow enable deploy.yml`; na serwerze: `cd /DATA/AppData/morzeiplaza && docker compose start` |

Deploy nie cofa zatrzymania `cloudflared`, bo `docker compose up -d --build web` go nie uruchamia.

## Pułapki

1. Token tunelu to długi ciąg `eyJ...`, a nie UUID tunelu. UUID w `--token` daje „Provided Tunnel token is not valid” i restart w pętli.
2. `cloudflared` musi być w sieci `web_isolated`. Uruchomiony osobnym `docker run` w domyślnej sieci `bridge` nie widzi `morzeiplaza-web` („lookup morzeiplaza-web ... no such host”, strona 530).
3. Od `E1-T12` publicznie serwowane są tylko strony z buildu Astro i `dist/client`, a nie całe repo; plik pod stałym adresem musi leżeć w `public/`.
4. Commity synchronizacji mają `[skip ci]`, dlatego deploy ma osobny trigger `workflow_run` (`E0-D2`).
5. Na serwerze nie edytuj plików w `app/`, bo `git pull --ff-only` w deployu się wtedy zatrzyma.
6. Na komputerze dev push działa przez token `matpra23` z `gh auth token -u matpra23`. Wylogowanie `matpra23` z `gh` zepsuje push i fetch; przełączanie aktywnego konta `gh` na nie nie wpływa.
7. Samo `docker compose stop web` cofnie najbliższy deploy (push na `main` albo synchronizacja co 6 h przez `workflow_run`), bo deploy robi `docker compose up -d --build web`. Do zatrzymania użyj tabeli z sekcji „Zatrzymanie i wznowienie strony”.
8. Każdy `<Picture>` z `astro:assets` musi mieć `fallbackFormat="webp"`. Bez tego Astro robi zapasowy `<img>` w PNG w pełnej rozdzielczości oryginału (pliki do 17 MB, `dist/client/_astro` 201 MB zamiast 19 MB) (`E1-D8`).
9. Wpis w `redirects` w `astro.config.mjs` dla adresu, który ma prerenderowany plik (np. `/index.html`), build pomija bez błędu, więc adres zwraca 200 zamiast 301 (`E1-D7`). Cel z fragmentem (`/#morze`) działa; dla 15 przekierowań build wypisuje `file not created, response body was empty`, co jest oczekiwane; adapter node zwraca 301 dla GET i 308 dla HEAD.
10. Push zmian w `.github/workflows/` wymaga zakresu `workflow` w tokenie `gh` konta `matpra23` (dodany 2026-11-22). Bez niego GitHub odrzuca push: „refusing to allow an OAuth App to create or update workflow … without `workflow` scope”.
