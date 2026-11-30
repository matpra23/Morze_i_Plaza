# Decyzje: wdrożenie

Czytaj, gdy zmieniasz hosting, DNS domeny, GitHub Pages albo CI/CD (workflow publikacji i synchronizacji).

## Obowiązuje

- **Gdy wdrażasz zmianę:** strona jest na GitHub Pages; `.github/workflows/pages.yml` buduje ją (`npm ci`, `npm run build` na `ubuntu-latest`) i publikuje `dist` po pushu na `main`, po udanej synchronizacji Booking.com i ręcznie; źródło Pages „GitHub Actions” (`build_type=workflow`), nie „Deploy from a branch”; domena jest w ustawieniach Pages i ustawiasz ją przez API razem z `build_type=workflow`, a pliki `CNAME` (także `public/CNAME`) GitHub Pages ignoruje (`D3`, `D5`, `E0-T5`, `E0-T6`, `E0-T7`)
- **Gdy ustawiasz DNS albo proxy domeny:** DNS `morzeiplaza.com` w home.pl, hosting GitHub Pages, CI/CD GitHub Actions; Cloudflare znika w całości (DNS, tunel, proxy), nie proponować go jako DNS ani proxy (`D4`)
- **Gdy zmieniasz workflow synchronizacji albo publikacji:** `pages.yml` startuje też przez `workflow_run` po udanej synchronizacji Booking.com; `[skip ci]` w commitach synchronizacji zostaje (`E0-D2`)
- **Gdy planujesz wdrożenie, a polityki prywatności jeszcze nie ma:** polityka nie blokuje wdrożenia; `E1-T11` nie jest zależnością `E1-QA` ani `E1-T12` i czeka na dane administratora od użytkownika (`E1-D22`)

## Zastąpione

- **Gdy wdrażasz zmianę na serwer domowy:** self-hosted runner GitHub Actions `homeserver`; push na `main` -> `git pull --ff-only` + `docker compose up -d --build web` (`D1`); zastąpione 2026-11-29 przez `D3`, `D4`, `D5`: runner i serwer usunięte (`E0-T6`)
- **Gdy zapisujesz token tunelu Cloudflare:** tylko w `/DATA/AppData/morzeiplaza/.env` jako `TUNNEL_TOKEN` (`E0-D1`); zastąpione 2026-11-29 przez `D4`: bez tunelu
- **Gdy zmieniasz `Dockerfile` albo obraz strony:** produkcja na obrazie Node `node:24-alpine` z `@astrojs/node`, `deploy.yml` z healthcheckiem i cofnięciem do obrazu `nginx-backup` (`D2`, `E1-T10`, `E1-T12`); zastąpione 2026-11-29 przez `D3`, `D5`: strona statyczna na Pages, bez Dockera i adaptera Node
- **Gdy budujesz albo uruchamiasz obraz Node:** tunel na `http://morzeiplaza-web:80`, `tini` w obrazie (`E1-S2`, `E1-T10`); zastąpione 2026-11-29 przez `D3`, `D4`, `D5`
- **Gdy zmieniasz build zdjęć albo `Dockerfile`:** `getImage` w Dockerze z `@img/sharp-wasm32` (CPU serwera bez x86-64-v2), bez cache mount (`E1-D24`); zastąpione 2026-11-29 przez `D3`: build w GitHub Actions; tylko webp zostaje (`E1-D8`)

## Do potwierdzenia

Brak.
