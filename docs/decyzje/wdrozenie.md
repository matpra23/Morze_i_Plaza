# Decyzje: wdrożenie

Czytaj, gdy zmieniasz hosting, tunel Cloudflare, Docker, `docker-compose.yml` albo CI/CD.

## Obowiązuje

- **Gdy wdrażasz zmianę na serwer domowy:** self-hosted runner GitHub Actions `homeserver`; push na `main` -> `git pull --ff-only` + `docker compose up -d --build web`; bez GHCR i Watchtowera (`D1`)
- **Gdy zapisujesz token tunelu Cloudflare:** tylko w `/DATA/AppData/morzeiplaza/.env` jako `TUNNEL_TOKEN`, nie w `docker-compose.yml` (`E0-D1`)
- **Gdy zmieniasz workflow synchronizacji albo deployu:** deploy startuje też przez `workflow_run` po udanej synchronizacji Booking.com; `[skip ci]` w commitach synchronizacji zostaje (`E0-D2`)
- **Gdy zmieniasz `Dockerfile` albo obraz strony:** do cutovera (`E1-T12`) produkcja na `main` zostaje na `nginx:alpine`; obraz Node (Astro, `D2`) powstaje na gałęzi `redesign` (`E1-S2`, `E1-T10`)
- **Gdy wdrażasz nowy front na produkcję:** kolejno przeniesienie prototypu do aplikacji (`E1-T40`, `E1-T33`..`E1-T39`, `E1-T41`, droga `E1-D23`), `E1-T10`, cutover `E1-T12` (merge `redesign` do `main`, sekwencja i plan cofnięcia w sekcji 4 planu `docs/heller/2026-11-22-przeniesienie-prototypu-cutover-inzynier.md`); nie wypychaj `redesign` na `main` przed `E1-T10`, bo `Dockerfile` (`nginx:alpine`, `COPY .`) bez `index.html` daje 403 na morzeiplaza.com (`E1-D20`)
- **Gdy wdrażasz port prototypu na `main`:** bez canary `morzeiplaza-canary` i bez bramki `bramka-qa` obok produkcji; przed pushem port przechodzi lokalnie e2e 116/116 i 55/55 oraz `check`, `test`, `lint`, `build`; zabezpieczenia: tag `pre-redesign` (`268c30e`), obraz `morzeiplaza-web:nginx-backup` (`3f1da337759e`), `--wait` i smoke test w `deploy.yml`, kontrola z zewnątrz po deployu (`E1-D25`)
- **Gdy planujesz wdrożenie, a polityki prywatności jeszcze nie ma:** polityka nie blokuje wdrożenia; `E1-T11` nie jest zależnością `E1-QA` ani `E1-T12` i czeka na dane administratora od użytkownika (`E1-D22`)
- **Gdy budujesz albo uruchamiasz obraz Node:** tunel Cloudflare kieruje na `http://morzeiplaza-web:80` (log cloudflared, config version=2), więc kontener musi nazywać się `morzeiplaza-web` i słuchać na porcie 80; compose nie ma `init`, więc obraz ma `tini` (bez niego `docker stop` trwa 11,18 s) (`E1-S2`, `E1-T10`)
- **Gdy zmieniasz build zdjęć albo `Dockerfile`:** `getImage` przy buildzie w Dockerze z `@img/sharp-wasm32` (CPU serwera bez x86-64-v2), tylko webp, bez `RUN --mount=type=cache` (Docker bez buildx); wystarcza cache warstw (`E1-D24`)

## Zastąpione

Brak.

## Do potwierdzenia

Brak.
