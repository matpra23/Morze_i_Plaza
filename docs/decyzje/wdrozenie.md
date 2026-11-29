# Decyzje: wdrożenie

Czytaj, gdy zmieniasz hosting, tunel Cloudflare, Docker, `docker-compose.yml` albo CI/CD.

## Obowiązuje

- **Gdy wdrażasz zmianę na serwer domowy:** self-hosted runner GitHub Actions `homeserver`; push na `main` -> `git pull --ff-only` + `docker compose up -d --build web`; bez GHCR i Watchtowera (`D1`)
- **Gdy zapisujesz token tunelu Cloudflare:** tylko w `/DATA/AppData/morzeiplaza/.env` jako `TUNNEL_TOKEN`, nie w `docker-compose.yml` (`E0-D1`)
- **Gdy zmieniasz workflow synchronizacji albo deployu:** deploy startuje też przez `workflow_run` po udanej synchronizacji Booking.com; `[skip ci]` w commitach synchronizacji zostaje (`E0-D2`)
- **Gdy zmieniasz `Dockerfile` albo obraz strony:** produkcja od 2026-11-23 działa na obrazie Node `node:24-alpine` (`D2`, `E1-T10`, `E1-T12`); `deploy.yml` czeka na healthcheck (`--wait --wait-timeout 120`) i sprawdza `<html lang>` PL/EN/DE przez tunel; cofnięcie do obrazu `nginx-backup`: `README.md`, sekcja „Wdrożenie”
- **Gdy planujesz wdrożenie, a polityki prywatności jeszcze nie ma:** polityka nie blokuje wdrożenia; `E1-T11` nie jest zależnością `E1-QA` ani `E1-T12` i czeka na dane administratora od użytkownika (`E1-D22`)
- **Gdy budujesz albo uruchamiasz obraz Node:** tunel Cloudflare kieruje na `http://morzeiplaza-web:80` (log cloudflared, config version=2), więc kontener musi nazywać się `morzeiplaza-web` i słuchać na porcie 80; compose nie ma `init`, więc obraz ma `tini` (bez niego `docker stop` trwa 11,18 s) (`E1-S2`, `E1-T10`)
- **Gdy zmieniasz build zdjęć albo `Dockerfile`:** `getImage` przy buildzie w Dockerze z `@img/sharp-wasm32` (CPU serwera bez x86-64-v2), tylko webp, bez `RUN --mount=type=cache` (Docker bez buildx); wystarcza cache warstw (`E1-D24`)
- **Gdy ustawiasz DNS albo proxy domeny:** DNS `morzeiplaza.com` w home.pl, hosting GitHub Pages, CI/CD GitHub Actions; Cloudflare znika w całości (DNS, tunel, proxy), nie proponować go jako DNS ani proxy (`D4`)

## Zastąpione

Brak.

## Do potwierdzenia

- **Gdy zmieniasz hosting:** od 2026-11-29 strona działa z GitHub Pages (`.github/workflows/pages.yml`), DNS jest w home.pl, a serwer domowy jest zatrzymany odwracalnie (`docker compose stop`, `deploy.yml` wyłączony w GitHub) (`D3`, `D4`, `E0-T5`); linie o serwerze domowym, tunelu, runnerze i obrazie Docker obowiązują do usunięcia serwera i zastępuje je `E0-T6`
- **Gdy usuwasz serwer domowy albo upraszczasz repo:** kroki i warunek (48 godzin od zmiany serwerów nazw i zgoda użytkownika) są w `E0-T6`; nieodwracalne są dopiero usunięcie danych na serwerze i runnera
