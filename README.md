# Apartamenty Łeba - Website Project

[Visit the Website](https://morzeiplaza.com/)

## Decyzje wspólne

Indeks decyzji dotyczących wielu obszarów. Źródłem jest wiersz decyzji w [backlogu](docs/backlog.md).

- `D1`: zmiany wdrażamy przez self-hosted runner GitHub Actions na serwerze domowym (push na `main` -> `git pull --ff-only` + `docker compose up -d --build web`).
- `D2`: stos strony to Astro 7 + `@astrojs/node` (standalone, strony prerenderowane); prace na gałęzi `redesign` do cutovera (`E1-T12`), do tego czasu produkcja na `main` zostaje na nginx.

Karty decyzji:

- [wdrozenie](docs/decyzje/wdrozenie.md): czytaj, gdy zmieniasz hosting, tunel Cloudflare, Docker, compose albo CI/CD.
- [front](docs/decyzje/front.md): czytaj, gdy zmieniasz wygląd, teksty, języki, mapę, kalendarz albo formularz rezerwacji.

## Gdzie co jest

| Ścieżka | Zawartość |
| --- | --- |
| `docs/backlog.md` | Bieżący backlog (`E0 Prace bieżące`, `E1 Przebudowa na Node.js`): zadania, status z dowodami, decyzje z powodami, blokery |
| `docs/decyzje/` | Karty decyzji (indeks wyżej) |
| `docs/heller/` | Raporty konsultacji Hellera Inżyniera (przebudowa na Node.js: `2026-11-22-przebudowa-node-inzynier.md`) |
| `INSTRUKCJA_PODPIECIA.md` | Podpięcie Apify i iCal z Booking.com (sekrety GitHub Actions) |
| `.github/workflows/sync-calendar.yml` | Synchronizacja kalendarzy i opinii z Booking.com co 6 h; commituje `opinie/availability.json` i `opinie/opinie.json` z `[skip ci]` |
| `.github/workflows/deploy.yml` | Wdrożenie na serwer domowy (sekcja „Wdrożenie”) |
| `scripts/` | `sync-calendar.js`, `sync-reviews.js` (wołane przez workflow synchronizacji) |
| `Dockerfile`, `.dockerignore` | Obraz `nginx:alpine` ze stroną |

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
- HTML5
- CSS3 (Flexbox, Grid, CSS variables)
- JavaScript
- Flickity.js

### Project Structure
```
website-apartamenty/
├── index.html
├── style.css
├── index.js
├── galeriamorze/
│   ├── index.html
│   ├── galerymorze.css
│   ├── script.js
│   └── morze-zdjecia/
├── galeriaplaza/
│   ├── index.html
│   ├── galeryplaza.css
│   ├── script.js
│   └── plaza-zdjecia/
├── opinie/
│   ├── opinie.html
│   ├── opinie.css
│   └── script.js
└── zdjecia/
├── glowna/
└── opinie/
```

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
  - `docker-compose.yml` (poza repo, właściciel root): usługa `web` (build `./app`, `nginx:alpine`, kontener `morzeiplaza-web`, port 80 tylko w sieci) i usługa `cloudflared` (kontener `cloudflared-tunnel`, `tunnel --no-autoupdate run`, token ze zmiennej `TUNNEL_TOKEN`); obie w sieci `web_isolated`.
  - `.env` (chmod 600): `TUNNEL_TOKEN`.
  - `app/`: klon tego repo; `gh` na serwerze zalogowany jako `matpra23`.
- Cloudflare Tunnel zarządzany z panelu Cloudflare: Public Hostname `morzeiplaza.com` i `www.morzeiplaza.com` -> `http://morzeiplaza-web:80`.
- Lokalny `.env` (w `.gitignore`): `HOME_SERVER_HOST`, `HOME_SERVER_SSH_USER`, `HOME_SERVER_SSH_PASSWORD`, `CLOUDFLARE_TUNNEL_TOKEN`. `tmp/` jest wykluczony lokalnie w `.git/info/exclude`.
- Lokalny klon na komputerze dev: `origin` = `https://matpra23@github.com/matpra23/Morze_i_Plaza.git`, upstream `main` -> `origin/main`. Aktywnym kontem `gh` jest `office-worker-sbs` (inne projekty), a `matpra23` jest zalogowany w `gh` jako drugie konto. Repo ma własny helper poświadczeń (`git config --local`): `credential.https://github.com.helper` = `""`, a potem `!f() { test "$1" = get && echo username=matpra23 && echo "password=$(gh auth token -u matpra23)"; }; f`. Globalny helper (GCM `manager`) nie ma poświadczeń `matpra23`, a `gh auth git-credential` daje token tylko aktywnego konta (`E0-T3`).

## Wdrożenie

- Self-hosted runner GitHub Actions `homeserver` (v2.338.2, `~/actions-runner` na serwerze, usługa systemd `actions.runner.matpra23-Morze_i_Plaza.homeserver`, enabled).
- Workflow `.github/workflows/deploy.yml` startuje przy pushu na `main`, po workflow „Sync Booking.com Data (Calendars & Reviews)” (`workflow_run`, tylko conclusion `success`) i ręcznie. Kroki w `/DATA/AppData/morzeiplaza`: `git -C app pull --ff-only`, `docker compose up -d --build web`, potem `curl` na `https://morzeiplaza.com/`.
- Ręczne wdrożenie: w lokalnym folderze `GH_TOKEN=$(gh auth token -u matpra23) gh workflow run deploy.yml` albo na serwerze te same dwie komendy w `/DATA/AppData/morzeiplaza`.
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
3. Wszystko w repo poza wpisami w `.dockerignore` (`.git`, `.github`, `.gitignore`, `README.md`, `Dockerfile`, `docs`) jest publicznie serwowane przez nginx.
4. Commity synchronizacji mają `[skip ci]`, dlatego deploy ma osobny trigger `workflow_run` (`E0-D2`).
5. Na serwerze nie edytuj plików w `app/`, bo `git pull --ff-only` w deployu się wtedy zatrzyma.
6. Na komputerze dev push działa przez token `matpra23` z `gh auth token -u matpra23`. Wylogowanie `matpra23` z `gh` zepsuje push i fetch; przełączanie aktywnego konta `gh` na nie nie wpływa.
7. Samo `docker compose stop web` cofnie najbliższy deploy (push na `main` albo synchronizacja co 6 h przez `workflow_run`), bo deploy robi `docker compose up -d --build web`. Do zatrzymania użyj tabeli z sekcji „Zatrzymanie i wznowienie strony”.
