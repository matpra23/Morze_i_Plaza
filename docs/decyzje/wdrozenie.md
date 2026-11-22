# Decyzje: wdrożenie

Czytaj, gdy zmieniasz hosting, tunel Cloudflare, Docker, `docker-compose.yml` albo CI/CD.

## Obowiązuje

- **Gdy wdrażasz zmianę na serwer domowy:** self-hosted runner GitHub Actions `homeserver`; push na `main` -> `git pull --ff-only` + `docker compose up -d --build web`; bez GHCR i Watchtowera (`D1`)
- **Gdy zapisujesz token tunelu Cloudflare:** tylko w `/DATA/AppData/morzeiplaza/.env` jako `TUNNEL_TOKEN`, nie w `docker-compose.yml` (`E0-D1`)
- **Gdy zmieniasz workflow synchronizacji albo deployu:** deploy startuje też przez `workflow_run` po udanej synchronizacji Booking.com; `[skip ci]` w commitach synchronizacji zostaje (`E0-D2`)
- **Gdy zmieniasz `Dockerfile` albo obraz strony:** do cutovera (`E1-T12`) produkcja na `main` zostaje na `nginx:alpine`; obraz Node (Astro, `D2`) powstaje na gałęzi `redesign` (`E1-S2`, `E1-T10`)

## Zastąpione

Brak.

## Do potwierdzenia

Brak.
