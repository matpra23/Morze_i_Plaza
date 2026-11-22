# Heller Inżynier: przeniesienie prototypu do Astro i cutover (2026-11-22)

Pytanie: jak przenieść klikany prototyp `tmp/prototyp-mobilny` do aplikacji Astro i wdrożyć ją na produkcję (decyzja `E1-D20`). Odpowiedź Hellera bez zmian poniżej.

## 1. Rekomendacja

Przenieść prototyp prawie 1:1 do Astro (droga B+). Układ, nawigacja na hashach, teksty i zachowanie zostają takie, jakie użytkownik przeklikał i jakie przeszły QA. Zmienia się tylko to, na czym to stoi:
- komponenty `.astro` i moduły TypeScript zamiast `index.html` i `app.js`;
- zdjęcia przez `getImage` zamiast `przygotuj.cjs`;
- jeden słownik w `src/i18n/*.ts` zamiast `teksty.json`;
- dane z `opinie/*.json` importowane przy buildzie zamiast `serwer.cjs` i `/api/*` (E1-D6);
- fonty z Fonts API zamiast Google Fonts (D2).

Wdrożenie: Dockerfile Node (`tini`, `USER node`, `PORT=80`, HEALTHCHECK) w miejsce `nginx:alpine`. Nazwa usługi, sieć i port zostają, więc nie trzeba zmieniać `docker-compose.yml` ani Cloudflare (to drugie wynika z README, nie sprawdzono w panelu, sonda S2). Kolejność jest taka:
1. Canary na serwerze.
2. Bramka QA na canary.
3. Merge `--no-ff` do `main`, push i deploy z `--wait`.

Cofnięcie ma dwa poziomy: obraz `nginx-backup` (sekundy) i `git revert -m 1` (trwałe).

Projekt jest wewnętrzny, więc zmiana nie dotyka zakresu umownego ani wyceny.

## 2. Możliwości

1. **B+ (rekomendowana).** Port 1:1 do Astro, dane inline, TS podzielony na moduły.
   - Skutek: produkcja pokazuje to, co użytkownik klikał, na stosie z D2 (TS strict, lint, limit 500 linii, jedno źródło prawdy).
   - Koszt: największa część to CSS (391 gęstych linii, po Prettierze pewnie ponad 500, więc podział na komponenty) i `app.js` (400 linii, przepisanie na TS strictest).
   - Ryzyko: regresje, które łapie przeniesiony Playwright (116 + 55 asercji).
   - Wsteczna zgodność: adresy `.html` i slugi trzeba zachować lub przekierować (E1-D21).
2. **B pełne.** Przepisanie na wielostronicowy Astro (`/morze/`, `/plaza/`, `/opinie/` jako prawdziwe strony, routing przez History API albo View Transitions).
   - Zaleta: zachowuje E1-D1 i slugi, lepsze SEO.
   - Wada: zmienia zachowanie zaliczone w QA, więc wymaga nowej bramki QA i przepisania testów. Jest wyraźnie droższe.
   - Wniosek: nie, bo użytkownik zatwierdził prototyp (E1-D20).
3. **C.** Prototyp w obecnej postaci (`serwer.cjs`, `przygotuj.cjs`, `teksty.json`) w obrazie Node.
   - Najtaniej, ale łamie D2 (Google Fonts, brak TS i lintu), E1-D6 (`/api/*` zamiast importu) i SSOT (dwa słowniki, dwa zestawy zdjęć). Odrzucić.
4. **A.** Zostać przy aplikacji z E1-T15. Odrzucona przez użytkownika w E1-D20, wspominam tylko dla kompletności.

## 3. Zadania do backlogu

Numeracja: ostatni wiersz w backlogu to E1-T23. E1-T24..E1-T32 występują tylko w planie `docs/heller/2026-11-22-poprawki-qa-prototyp-inzynier.md` (potwierdza to `docs/backlog.md:77`), więc nowe zadania zaczynam od E1-T33. Ostatnie `E1-D` to E1-D20, więc nowa decyzja ma numer E1-D21.

Kolejność pracy: E1-T40 (testy najpierw, uruchamiane na prototypie, na Astro czerwone) → E1-D21 → E1-T33, E1-T34, E1-T35 → E1-T36..E1-T39 → E1-T41 → E1-T10 i E1-S2 (równolegle z portem) → E1-T11 → E1-QA → E1-T12.

### Korekty istniejących wierszy

| ID | Typ | Nazwa / User Story | Kryteria Akceptacji | MoSCoW | Wycena | Zależy od | Status | Uwagi |
|---|---|---|---|---|---|---|---|---|
| E1-S2 (korekta) | Spike | Czy obraz Node z `E1-T10` buduje się i działa na serwerze domowym jako canary? | Build z lockfile z Windows przechodzi na serwerze (zapisany czas i szczytowe RAM; drugi build krótszy dzięki cache mount); `node -e "require('sharp')"` w obrazie działa; kontener jako `USER node` na porcie 80 (zapisana wartość `ip_unprivileged_port_start`); `docker stop` poniżej 3 s; canary `morzeiplaza-canary` w sieci `web_isolated` z `127.0.0.1:18080:80` zwraca 200 dla `/`, `/en/`, `/de/`, `/index.html`, `/sitemap.xml`; odczytany `/DATA/AppData/morzeiplaza/docker-compose.yml` (nazwa obrazu, sieci, init, restart) i cel Public Hostname; canary usunięty | — | — | E1-T10 (było: D1, D2) | TODO | Pierwszy przebieg na aplikacji z E1-T15, drugi na finalnej w E1-QA. Kod na serwer przez `git archive redesign` i ssh do katalogu tymczasowego, bez dotykania `app/` (pułapka 5). Ciepły cache warstw skraca późniejszy build produkcyjny. |
| E1-T10 (korekta) | Zadanie | Docker i deploy | Dockerfile wieloetapowy `node:24-alpine` (budowanie i `npm ci --omit=dev` w obrazie końcowym), `tini` jako ENTRYPOINT, `ENV HOST=0.0.0.0 PORT=80`, `USER node`, HEALTHCHECK `wget` na `127.0.0.1:80/`; `.dockerignore` z `node_modules dist .astro tmp zdjecia` (`src`, `opinie`, `public` zostają); cache mount na `node_modules/.astro`; `deploy.yml`: `up -d --build --wait web` i smoke test treści `/`, `/en/`, `/de/` (nie tylko HTTP 200) | — | — | D1, D2, E1-D20 | TODO | `Dockerfile:1-3` to nadal nginx. Uważać na: `workflow_run` po każdej synchronizacji (co 6 h) przebudowuje obraz, a zmiana `opinie/*.json` unieważnia warstwę `COPY . .`, więc bez cache mount każdy build przetwarza zdjęcia od zera na 2 rdzeniach. Zmiana `docker-compose.yml`: brak. |
| E1-T11 (korekta) | Zadanie | Polityka prywatności z informacją o kafelkach OSM | Strona lub okno PL/EN/DE z informacją o przesyłaniu adresu IP do kafelków OSM (wynika z `E1-D2`), dane administratora i kontakt; link w widocznym miejscu prototypu (np. w Informacjach); wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE) | — | — | E1-D2, E1-T36 | TODO | W repo nie ma żadnego pliku o polityce (grep: brak trafień w `.astro/.ts/.html/.json`), prototyp nie ma na nią miejsca. Wymaga danych administratora od użytkownika. Wg `E1-D2` jest to warunek wdrożenia (bramka dla E1-T12). Teksty EN i DE od Claude (`E1-D5`). |
| E1-QA (korekta) | Kontrola jakości | Bramka jakości na buildzie Astro uruchomionym jako canary (skill `bramka-qa`) | 3 języki na 375 px; hreflang; `/index.html` 200 z canonical (`E1-D7`); `.html` i stare slugi przekierowują; kalendarz i opinie z danych; Playwright 116/116 i 55/55 zielony na canary; przy starcie zero żądań do `tile.openstreetmap.org`, Leaflet i `fonts.googleapis.com`; `check`, `test`, `lint`, `prettier --check`, `build` zielone | — | — | E1-T10, E1-S2, E1-T11, E1-T33..E1-T41 | TODO | Nie na prototypie, tylko na kontenerze z finalnym obrazem. |
| E1-T12 (korekta) | Zadanie | Cutover | Sekwencja z sekcji 4: tag `pre-redesign`, obraz `nginx-backup`, `git merge origin/main` do `redesign`, `merge --no-ff` na `main`, push, monitoring deployu, smoke z zewnątrz, opisany i sprawdzony plan cofnięcia; README (stos, struktura, pułapka 3) i `docs/decyzje/wdrozenie.md` | — | — | E1-QA, E1-T11 | TODO | Bez przerwy znaczy tu: kilka sekund przy podmianie jednego kontenera o stałym `container_name`. Zero przerwy wymagałoby dwóch kontenerów i zmiany w Cloudflare (YAGNI). |

### Nowe wiersze

| ID | Typ | Nazwa / User Story | Kryteria Akceptacji | MoSCoW | Wycena | Zależy od | Status | Uwagi |
|---|---|---|---|---|---|---|---|---|
| E1-D21 | Decyzja | Odstępstwa prototypu od starszych decyzji, które wchodzą na produkcję | Zapis w `docs/decyzje/front.md` (karty `E1-D1`, `E1-D2`, `E1-D13`, `E1-D20`): (a) nawigacja na hashach (`/#morze`, `/#plaza`, `/#opinie`, `/#galeria-morze`, `/#galeria-plaza`), stare slugi `/morze/` itd. przekierowują, sitemap ma 3 adresy; (b) klik w pinezkę przechodzi prosto do slajdu, bez karty ze zdjęciem (`E1-D2`); (c) natywne pola dat zamiast flatpickr; (d) bez miniatury mapy na komputerze (`E1-D13`, domyślnie) | — | — | E1-D20 | TODO | Wymaga akceptacji użytkownika (jedno pytanie, domyślnie „tak”). Zmienia `E1-D1` (te same slugi), `E1-T9` (cele przekierowań), `E1-D2` (karta pinezki). |
| E1-T40 | Zadanie | Testy Playwright prototypu przeniesione do repozytorium | `tmp/pw/prototyp.js` i `prototyp-desktop.js` trafiają do `tests/e2e/` (wersjonowane; `tmp/` jest w `.gitignore`); bez twardej ścieżki `chromium-1248` (zmienna `E2E_CHROMIUM`), adres z `E2E_URL`; helper `mockAvailability(page, data)`; skrypt `npm run test:e2e`; na prototypie 116/116 i 55/55 | — | — | E1-D20 | TODO | Jednocześnie testy „najpierw czerwone” dla E1-T36..E1-T39. `playwright-core` jako devDependency. Fikstura `**/api/dostepnosc` zmienia się po przejściu na dane inline (E1-T39). |
| E1-T33 | Zadanie | Jeden słownik tekstów dla aplikacji | Klucze `p.*`, `f.*` z `teksty.json` w `src/i18n/pl.ts`, `en.ts`, `de.ts` (typ z `pl.ts`); teksty prototypu nadpisują kolizje; helper `clientStrings(lang)` zwraca podzbiór dla skryptu klienta; `i18n.test.ts` (parytet kluczy) i `npm test` zielone | — | — | E1-D20 | TODO | Klucze `f.*` to biernik po „Uzupełnij:”. Teksty DE i EN czekają na sprawdzenie użytkownika (`E1-D5`). |
| E1-T34 | Zadanie | Zdjęcia przez Astro zamiast `przygotuj.cjs` | `src/lib/images.ts` z wariantami jak w `przygotuj.cjs` (galeria 900 i 1600 px q68; tła 1920 oraz 900×1600 cover; miniatura 112; logo 64); wszystko `format: 'webp'`, zero PNG; preload hero z `media` jak `index.html:11-13` prototypu; `dist/client/_astro` nie większy niż ok. 25 MB | — | — | E1-D20 | TODO | `E1-D8` / pułapka 8. Źródła już są w `src/assets/` (`galeria/`, `hero/`). Zmierzyć czas buildu (sonda S5). |
| E1-T35 | Zadanie | Tokeny, fonty i kolor Morza | `src/styles/global.css:13` ma granat `#003b95` (`--sea` = `--primary`, `E1-D16`), bez zieleni „sukcesu”; Montserrat i Roboto Slab z Fonts API (self-hosted), zero żądań do `fonts.googleapis.com` / `gstatic`; rozmiary i zawijanie nagłówków jak w prototypie na 320, 375, 961 px w PL, EN, DE | — | — | E1-D20 | TODO | Fonty z Fonts API mogą się minimalnie różnić metrycznie od Google Fonts, stąd sprawdzenie zawijania. |
| E1-T36 | Zadanie | Powłoka, nawigacja i slajdy | `src/pages/[...lang]/index.astro` renderuje powłokę z prototypu (header `E1-D15`, dolny pasek, router na hashach, start, slajdy Morze i Plaża) dla `/`, `/en/`, `/de/`; DOM i klasy zgodne z prototypem; logika czysta (parsowanie hasha) w `src/lib/` z testem vitest; moduły TS poniżej 500 linii; wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE) | — | — | E1-T33, E1-T34, E1-T35, E1-D21 | TODO | Zastępuje `Header.astro`, `HomeCarousel.astro` (swipe `E1-T5`), `BookingBadge.astro`. Wymiary i kolejność jak w prototypie, bo asercje Playwright polegają na selektorach prototypu. |
| E1-T37 | Zadanie | Galerie, podgląd zdjęcia i opinie | Galerie `#galeria-morze`, `#galeria-plaza`, lightbox, widok `#opinie` z `opinie/opinie.json` (import przy buildzie, `E1-D6`); ocena z jednego importu; wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE) | — | — | E1-T36 | TODO | Zastępuje `Gallery.astro`, `src/pages/[...lang]/opinie.astro:3`. |
| E1-T38 | Zadanie | Mapa Leaflet ładowana na żądanie | Leaflet jako `await import('leaflet')` dopiero po otwarciu okna mapy (CSS razem z modułem); kafelki OSM w jasnych kolorach (`E1-D10`); pinezki Morze granat, Plaża zieleń, współrzędne z `src/data/contact.ts:7`; klik w pinezkę zamyka okno i przechodzi do slajdu; stan ładowania i błędu jak w prototypie; wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE) | — | — | E1-T36 | TODO | Zastępuje `MapSlide.astro:81-82` (import statyczny na starcie) i `MapPopupCards.astro`. Moduł `leaflet` zwraca przestrzeń nazw z `default`, więc zamiast `[L]` użyć `{ default: L }`. |
| E1-T39 | Zadanie | Formularz rezerwacji i kalendarz | Natywne pola dat; `isBusy` zastąpione przez `src/lib/booking-dates.ts` (`isDayDisabled`, istniejące testy bez zmian); dane `opinie/availability.json` inline w stronie (`<script type="application/json">`); wysyłka `mailto:` z adresem z `contact.email`; walidacja jak w prototypie; `flatpickr` usunięty z `package.json`; wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE) | — | — | E1-T36, E1-D21 | TODO | Zastępuje `BookingModal.astro:97-135`. Fikstura w testach: podmiana treści skryptu JSON w odpowiedzi dokumentu (`route.fetch()` i replace). Jeśli to kosztowne, zamiast inline statyczny `/api/dostepnosc.json` z lazy fetch (zmienia się tylko adres w fiksturze). |
| E1-T41 | Zadanie | Stare adresy, SEO i sprzątanie | `/index.html` 200 z canonical `/` (`E1-D7`); `/morze.html`, `/plaza.html`, `/opinie.html` oraz `/morze/`, `/plaza/`, `/opinie/` (i EN, DE) prowadzą do `/#...`; hreflang i `x-default` na `/`, `/en/`, `/de/`; `sitemap.xml` z 3 adresami; usunięte nieużywane komponenty, `flatpickr` i klucze; limit 500 linii zachowany | — | — | E1-T36..E1-T39, E1-D21 | TODO | Nie ustalono, czy `redirects` w Astro przyjmuje cel z fragmentem (sonda S7); jeśli nie, mała strona z `meta refresh` i `location.replace`. Zmiana `pages` w `src/i18n/index.ts` zmienia typ `Page`, więc poprawić użycia. |

## 4. Kluczowe informacje dla wykonawcy

### Pliki

- **Dodać lub przepisać:** `src/pages/[...lang]/index.astro`, nowe komponenty w `src/components/` (header, dolny pasek, start, slajd, galeria, lightbox, opinie, okno mapy, formularz rezerwacji), moduły TS i logika testowalna w `src/lib/`, `src/lib/images.ts`, `tests/e2e/*`.
- **Zmienić:** `src/i18n/{pl,en,de,index}.ts`, `src/layouts/Base.astro` (canonical, hreflang i preload hero zostają), `src/styles/global.css:13`, `src/data/apartments.ts` (skróty i nazwy z prototypu `APTS` w jedno miejsce), `astro.config.mjs` (przekierowania), `package.json`, `Dockerfile`, `.dockerignore`, `.github/workflows/deploy.yml`.
- **Usunąć po porcie:** `Header.astro`, `HomeCarousel.astro`, `MapSlide.astro`, `MapPopupCards.astro`, `BookingBadge.astro`, `BookingModal.astro`, `Gallery.astro` (jeśli niewykorzystane), `morze.astro`, `plaza.astro`, `opinie.astro`.
- **Zostawić bez zmian:** `scripts/`, `.github/workflows/sync-calendar.yml` (`E0-D2`), `opinie/*.json` (zmieniane tylko przez synchronizację).

### Szkic Dockerfile

```1:17:Dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN --mount=type=cache,target=/app/node_modules/.astro npm run build

FROM node:24-alpine
RUN apk add --no-cache tini
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=80
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s CMD wget -qO- http://127.0.0.1:80/ >/dev/null || exit 1
ENTRYPOINT ["/sbin/tini","--"]
CMD ["node","dist/server/entry.mjs"]
```

### Fragment deploy.yml

```21:30:.github/workflows/deploy.yml
// ... existing code ...
          git -C app pull --ff-only
          docker compose up -d --build --wait web
// ... existing code ...
      - name: Sprawdź stronę przez tunel
        # sprawdzić zawartość /en/ i /de/ (np. lang="en"), nie tylko HTTP 200
```

### Kolejność wdrożenia

1. **Przed cutoverem, bez wpływu na produkcję.**
   - `git tag pre-redesign origin/main` i push tagu.
   - Na serwerze: `docker compose images web` (nazwa obrazu), potem `docker tag <obraz>:latest morzeiplaza-web:nginx-backup`.
   - Canary (E1-S2) przez `git archive` i ssh.
2. **Cutover (E1-T12).**
   - W `redesign`: `git fetch && git merge origin/main`. Przy konfliktach pliki `opinie/*.json` bierzemy z `origin/main`, a stara strona znika.
   - Uruchomić `npm run check`, `npm test`, `npm run lint`, `prettier --check .`, `npm run build` i e2e na `astro preview`.
   - Na `main`: `git pull --ff-only`, `git merge --no-ff redesign` (bez konfliktów), `git push origin main`.
   - Jeśli push odrzucony (synchronizacja dopisała commit): `git fetch` i powtórzyć krok merge.
3. **Deploy.**
   - Workflow robi `pull --ff-only` i build, a stary kontener cały czas serwuje.
   - Potem `up -d --build --wait` podmienia kontener (kilka sekund) i uruchamia się smoke test.
   - Pierwszy build jest cieplejszy dzięki canary.
4. **Weryfikacja z zewnątrz:** PL, EN, DE, `/index.html`, `/morze.html` (301 lub przekierowanie), `/sitemap.xml`, opinie, kalendarz, formularz (bez wysyłki), `cf-cache-status`.
5. **Cofnięcie, dwa poziomy.**
   - Natychmiast (sekundy): na serwerze `docker tag morzeiplaza-web:nginx-backup <obraz>:latest && docker compose up -d --no-build web`. Nie dotyka `app/`.
   - Trwale: `git revert -m 1 <merge>` i push na `main`. Bez tego następna synchronizacja (`workflow_run`) przebuduje Astro i nadpisze cofnięcie obrazem.
6. **Po wdrożeniu:** usunąć canary, zostawić `nginx-backup` na tydzień, zaktualizować README i `docs/decyzje/*`.

### Klasyfikacja kolizji

| Kolizja | Klasyfikacja | Rozstrzygnięcie domyślne |
|---|---|---|
| E1-D6 (dane z `opinie/*.json`) | Wynika z backlogu, nie pytać | Import przy buildzie; `/api/*` i `serwer.cjs` znikają |
| D2 fonty | Wynika z decyzji, nie pytać | Fonts API; QA wyjątek „Google Fonts” przestaje istnieć |
| E1-D15 header | Wynika z backlogu (prototyp `E1-T19` jest wzorem) | `Header.astro` zastępowany |
| Kolor Morza | Wynika z `E1-D16` | `global.css:13` na `#003b95` |
| E1-D13 miniatura na komputerze | Pytanie nieblokujące | Domyślnie bez miniatury, jak w prototypie; dodanie później jest addytywne |
| Hash a slugi (`E1-D1`, `E1-T9`) | Naprawdę do decyzji | Domyślnie hash plus przekierowania (E1-D21) |
| Pinezka bez karty (`E1-D2`) | Naprawdę do decyzji | Domyślnie wg prototypu (E1-D21) |
| Natywne daty a flatpickr | Wynika z E1-D20 (wzorem prototyp), zapisać w E1-D21 | Natywne, `flatpickr` usunięty |
| Polityka prywatności (`E1-D2`, E1-T11) | Wiążące przed wdrożeniem | Bramka dla E1-T12; wymaga danych administratora |

### Konwencje

- Teksty prototypu nadpisują klucze aplikacji.
- Hover nie zmienia geometrii.
- Cele dotyku co najmniej 44 px.
- Logika czysta w `src/lib/` z vitest, DOM w `<script>` komponentów.
- TS strictest, ESLint, `prettier --check .` (CSS dzielić na komponenty, każdy plik poniżej 500 linii).
- Bez CDN i Google Fonts.
- Zdjęcia tylko w `webp` (`E1-D8`).
- PL bez prefiksu, `/en/`, `/de/` (`E1-D1`).
- Nie edytować `app/` na serwerze (pułapka 5).

### Sondy (pytanie i sposób sprawdzenia)

| Nr | Pytanie | Jak sprawdzić |
|---|---|---|
| S1 | Jaka jest nazwa obrazu, sieci i opcji usługi `web` w compose? | `docker compose config` i `docker compose images web` w `/DATA/AppData/morzeiplaza` |
| S2 | Jaki jest cel Public Hostname w Cloudflare? | Panel Zero Trust lub `docker logs cloudflared \| grep -i ingress`; oczekiwane `http://morzeiplaza-web:80` |
| S3 | Czy `USER node` zbinduje port 80? | `docker run --rm --user node node:24-alpine sh -c 'cat /proc/sys/net/ipv4/ip_unprivileged_port_start; node -e "require(\"http\").createServer().listen(80,()=>{console.log(\"ok\");process.exit()})"'`. Awaryjnie: `sysctls` w compose albo `PORT=8080` plus zmiana celu w Cloudflare |
| S4 | Czy SIGTERM kończy kontener szybko? | `time docker stop morzeiplaza-canary`; oczekiwane poniżej 3 s, bez `tini` ok. 10 s |
| S5 | Ile trwa build na serwerze i ile pamięci zużywa? | `/usr/bin/time -v docker build`, `docker stats --no-stream`, `free -m`, `df -h /var/lib/docker`; drugi build po zmianie JSON. Awaryjnie `NODE_OPTIONS=--max-old-space-size=1536` |
| S6 | Czy lockfile z Windows ma wpisy `sharp` dla musl? | `npm ls sharp @img/sharp-linuxmusl-x64` w etapie build; `node -e "require('sharp')"` w obrazie |
| S7 | Czy `redirects` Astro obsługuje cel z fragmentem `/#morze`? | `npm run build` i `Get-Content dist/client/morze/index.html`; plan B to strona z `meta refresh` |
| S8 | Czy `/index.html` zwraca 200, a `/morze.html` i `/en` zachowują się jak nginx? | `curl -I` na canary |
| S9 | Czy nagłówki cache są poprawne? | `curl -I` na `_astro/<plik>` (kod adaptera ustawia `immutable`) i na HTML; `cf-cache-status` z zewnątrz |
| S10 | Czy start nie ładuje Leaflet ani kafelków? | Playwright: zero żądań do `tile.openstreetmap.org` i chunku Leaflet przed otwarciem mapy, po otwarciu są |
| S11 | Czy fonty z Fonts API nie zmieniają układu? | Playwright: brak żądań do Google Fonts; zrzuty 320, 375, 961 px w PL, EN, DE (header DE 961-1099 px jest znanym wyjątkiem z QA) |
| S12 | Czy po Prettierze któryś plik ma ponad 500 linii? | `wc -l` na `src/**/*.{astro,ts,css}` po porcie |
| S13 | Czy stara strona na `main` ma politykę prywatności? | `git ls-tree -r origin/main --name-only \| findstr /i polityk` i linki na `https://morzeiplaza.com/` |
| S14 | Które pliki będą w konflikcie przy merge? | `git merge --no-commit --no-ff origin/main` w kopii roboczej i `git merge --abort` |
| S15 | Jaka gałąź jest wyciągnięta w `app/`? | `git -C app branch --show-current`; powinna być `main` |

## 5. Dowody

### Fakty sprawdzone

- `Dockerfile:1-3` to nadal `nginx:alpine` z `COPY .`.
- `.github/workflows/deploy.yml:7-9` (trigger `workflow_run` po synchronizacji), `:18`, `:24-25` (`git pull --ff-only`, `up -d --build web`), `:28` (smoke test tylko `curl /`).
- Synchronizacja co 6 h commituje z `[skip ci]` (`sync-calendar.yml`, cron `0 */6 * * *`), a deploy startuje z `workflow_run`.
- `node_modules/@astrojs/node/dist/serve-static.js:157-160`: adapter sam ustawia `Cache-Control: public, max-age=31536000, immutable` dla `/_astro/`.
- Grep w `node_modules/@astrojs/node/dist` i `dist/server/entry.mjs` nie znalazł obsługi SIGTERM. W `entry.mjs:9593` jest tylko `unhandledRejection`. Node jako PID 1 bez obsługi sygnału nie reaguje na SIGTERM, więc potrzebny `tini`.
- `src/components/BookingModal.astro:97-135` używa flatpickr, `:98` importuje `availability.json`, `:119` buduje zbiór zajętych dni.
- `src/components/MapSlide.astro:81-82` ładuje Leaflet statycznie na starcie.
- `src/components/BookingBadge.astro:2` i `src/pages/[...lang]/opinie.astro:3` importują `opinie.json`.
- `tmp/prototyp-mobilny/public/app.js:177` dynamicznie ładuje Leaflet z `/leaflet/`. `:181` używa kafelków OSM. `:190-193`: klik w pinezkę zamyka okno i wywołuje `go(id)`, bez karty. `E1-D2` (`docs/decyzje/front.md:9`) wymaga karty ze zdjęciem.
- `tmp/prototyp-mobilny/public/index.html:8-10`: Google Fonts, co jest niezgodne z D2.
- `.prettierignore:1-11` ignoruje `public/`, `tmp/`, `docs/`, `*.md`. `tmp/` jest też w `.gitignore`, więc prototyp i testy `tmp/pw/` nie są wersjonowane.
- `src/data/contact.ts:2,7`: email i współrzędne istnieją już jako SSOT.
- `src/pages/sitemap.xml.ts:6-16` buduje wpisy z `pages × langs`.
- `docs/backlog.md:54,65,66,70,77,78,79`: obecne wiersze E1-S2, E1-T10, E1-T11, E1-T16, E1-T23, E1-QA, E1-T12 (wszystkie TODO poza T16 i T23). `:77` potwierdza, że E1-T24..T32 są tylko w planie.
- `docs/decyzje/front.md:7,9,16,17,18,22,36,39`: decyzje D2, `E1-D2`, `E1-D6`, `E1-D7`, `E1-D16`, `E1-D20` i punkty „Do potwierdzenia”.
- `opinie/availability.json:3-8`: dni zablokowane od 2026-11-21, zgodnie z `E0-D3`.
- Brak jakiegokolwiek pliku o polityce prywatności w repo.

### Hipotezy (nie sprawdzone)

- Że Docker ustawia `net.ipv4.ip_unprivileged_port_start=0` w kontenerach od wersji 20.10. Dwa źródła to twierdzą, a oficjalnej dokumentacji nie znalazłem. Stąd sonda S3 i dwa warianty awaryjne.
- Czas i RAM buildu na serwerze (2 rdzenie, 3,2 GB), dopóki nie zrobimy S5.
- Rozmiar CSS po Prettierze (ponad 500 linii?), S12.
- Czy synchronizacja zmienia JSON przy każdym przebiegu. Jeśli tak, build produkcyjny przebiega co 6 h.
- Czy lockfile z Windows zawiera `@img/sharp-linuxmusl-x64`.
- Zachowanie `redirects` z fragmentem i różnice metryczne fontów.

### Źródła zewnętrzne

- [Astro: adapter Node (Cache-Control dla `_astro/`, `HOST`/`PORT`)](https://github.com/withastro/docs/blob/main/src/content/docs/en/guides/integrations-guide/node.mdx)
- [Docker Forum: non-root bind port 80](https://forums.docker.com/t/non-root-user-able-to-bind-to-port-80-why/140524)
- [AWS re:Post: non-root port 80 w kontenerze](https://www.repost.aws/questions/QU1bCV9wT4T5iBrrP1c2ISfg/container-cannot-bind-to-port-80-running-as-non-root-user-on-ecs-fargate)

## 6. Otwarte pytania do użytkownika

1. **E1-D21 (zmienia decyzję).** Czy akceptujesz trzy odstępstwa prototypu od starszych decyzji:
   - adresy na hashach, a stare `/morze/`, `/plaza/`, `/opinie/` tylko przekierowują, więc z indeksu wypadają osobne adresy Morza, Plaży i Opinii;
   - klik w pinezkę idzie prosto do slajdu, bez karty ze zdjęciem;
   - natywne pola dat zamiast flatpickr, więc zajęte dni nie są zablokowane w selektorze, tylko zgłaszane po wyborze?

   Domyślnie „tak”, bo to klikałeś.
2. **Polityka prywatności (warunek wdrożenia z `E1-D2`).** Czy istnieje gdzieś na starej stronie? Jeśli nie, podaj dane administratora (imię i nazwisko lub nazwa, adres kontaktowy) i zatwierdź treść. Bez tego E1-T12 stoi.
3. **E0-D3.** Kalendarz w `availability.json` blokuje wszystkie dni do 2028-05-21. Po wdrożeniu formularz odrzuci każdą datę. Nie ustalono, czy stara strona zachowuje się tak samo. Czy Booking jest celowo zamknięty?
4. **E1-D13 (nieblokujące).** Miniatura mapy na komputerze: bez niej, jak w prototypie (domyślnie), czy dodać później?

Strict zero downtime (dwa kontenery plus zmiana w Cloudflare) wprowadzam tylko na wyraźną prośbę. Domyślnie są to sekundy.

*Pominąłem: nie uruchamiałem niczego (build, serwer, przeglądarka), więc czas, RAM i zachowanie redirectów to hipotezy z listy sond. Największe ryzyko: port 80 jako `USER node` (S3) i przebudowa obrazu co 6 h na słabym serwerze (S5), bo bez cache mount każdy deploy po synchronizacji przetwarza zdjęcia od zera.*
