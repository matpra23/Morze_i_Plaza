# Konsultacja: przebudowa morzeiplaza.com na aplikację Node.js

Nic nie zapisywałem, tylko czytałem kod, dokumentację i źródła zewnętrzne. Stan na 2026-11-22.

## 1. Rekomendacja

**Astro 7 w TypeScript strict, strony prerenderowane do statyki, serwowane przez `@astrojs/node` w trybie standalone.** Wszystkie cztery strony (landing, `morze`, `plaza`, `opinie`) są budowane w czasie builda. Tak samo dane z synchronizacji (`E0-D2` bez zmian: JSON jest zapiekany w obraz). Język jest w adresie URL (PL bez prefiksu, `/en/`, `/de/`).

Reszta ma być minimalna:
- Karuzela to CSS scroll-snap.
- Mapa to statyczny obraz z etykietami HTML.
- Rezerwacja zostaje przy `mailto` i Bookingu.
- Zdjęcia obsługuje `<Picture>` z `astro:assets`.
- Fonty są self-hosted.
- Deploy `D1` się nie zmienia, zmienia się tylko `Dockerfile`.

Praca idzie na osobnej gałęzi, bo push na `main` wdraża (`README.md:126`). Cutover to merge, a stare URL-e dostają redirecty.

Uczciwa uwaga do `D2`: dziś nic w tej stronie nie wymaga runtime Node. Dane są statyczne, a formularz to `mailto`. Adapter Node kupuje możliwość dodania endpointu (SMTP, iCal na żywo) bez zmiany stosu. Jeśli użytkownik chce „Node” tylko w sensie narzędzi, to Astro static + nginx jest prostsze (zob. P1, droga 2). Przejście między nimi to jedna linia w `astro.config.mjs`, więc to nie blokuje startu.

## 2. Możliwości, per pytanie

### P1. Stack
1. **Astro 7 + `@astrojs/node` standalone, strony prerenderowane (rekomendowane).** Działa na Node 24.19.0 (silnik Astro 7.4.x wymaga Node >=22.23.4). Daje wbudowany pipeline obrazów, i18n, `astro check`, a `_astro/*` ma immutable cache. Ryzyko: nowa major wersja, więc wzorzec `[...lang]` trzeba potwierdzić w E1-S1.
2. Astro static + nginx. To najmniejszy możliwy runtime i `Dockerfile` zmienia się tylko o etap builda. Odpada, bo użytkownik prosi o aplikację Node, a ta droga zamyka endpointy.
3. Next.js. Odpada: runtime React i serwer to przerost dla czterech stron z danymi statycznymi.
4. Express + szablony. Odpada: pipeline obrazów, i18n i bundling trzeba by pisać ręcznie.

### P2. i18n PL/EN/DE
1. **URL-e `/`, `/en/`, `/de/` (+ `/morze/`, `/plaza/`, `/opinie/` z prefiksem) i słowniki TS (rekomendowane).** PL jest źródłem typu. `en.ts` i `de.ts` mają typ `Dict` wyprowadzony z `pl.ts`, więc brak klucza to błąd kompilacji. Slugi są takie same we wszystkich językach (YAGNI). Layout wystawia `hreflang` pl/en/de plus `x-default` na PL. Sitemap i robots są ręczne (kilka linii), bez biblioteki i18n.
   - **Język domyślny:** PL, bez przekierowania po `Accept-Language`, bo to psuje SEO i zaskakuje użytkownika.
   - **localStorage:** nie używamy. Stanem jest URL, a przełącznik to zwykłe linki do odpowiednika strony. Stary `index.js` trzyma język w localStorage, ale tego nie przenosimy.
2. Wbudowany routing Astro (`i18n` w configu) z trzema drzewami stron. Jest dozwolone razem z `[...lang]`, ale może wymagać cienkich wrapperów `pages/en/index.astro`. To fallback, jeśli E1-S1 wykaże problem z `undefined` dla PL.
3. Biblioteka i18n (np. paraglide). Odpada: dodaje zależność przy trzech językach i czterech stronach.
4. Auto-redirect po przeglądarce i localStorage. Odpada: flash, konflikt z hreflang, kłopot z linkami udostępnianymi.

Uwaga do opinii: wszystkie 46 mają puste `comment`, a `title` to mieszanka etykiet Bookingu po angielsku (Exceptional, Superb, Very good) i polskich tytułów gości („Polecam!!”). Etykiety z domkniętego zbioru tłumaczymy słownikiem (z fallbackiem do oryginału). Teksty gości zostają w oryginale. Dla gościa DE wszystkie opinie będą po polsku (patrz hipotezy).

Ryzyko: kto tłumaczy DE (E1-D4). Bez native speakera niemiecki jest ryzykiem wizerunkowym.

### P3. Optymalizacja zdjęć
1. **`<Picture>` z `astro:assets`, źródła w `src/assets/` (rekomendowane).** Formaty avif + webp, `widths`, `sizes`, `loading="lazy"` wszędzie poza hero (`eager` + `fetchpriority="high"`). Wyjścia trafiają do `_astro/` z hashem, więc Cloudflare je cache'uje bez dodatkowej konfiguracji. Cache builda `node_modules/.astro` montujemy w Dockerze (BuildKit cache mount), żeby przebudowa co 6 h nie przetwarzała wszystkiego od nowa.
   - Zauważone: `zdjecia/webp/` to już WebP. `glowna.webp` ma 1920x1440, a `2.webp` (wnętrze) ma 1024x680 i wygląda na zdjęcie z Bookingu. Zysk to głównie srcset/sizes i wymiary, nie sam format. Z 1024 px nie da się wygenerować ostrzejszej wersji, więc potrzebne są oryginały (pytanie 4).
2. Skrypt `sharp` generujący warianty do repo. Odpada: duplikuje zasoby w git i jest krokiem ręcznym.
3. Cloudflare Image Resizing. Odpada: dodatkowa usługa i zależność od planu.
4. Przetwarzanie w locie przez `/_image`. Odpada: CPU serwera domowego przy zimnych żądaniach (Astro przetwarza obrazy w locie tylko dla stron on-demand).

Ryzyko: czas i pamięć builda na serwerze (avif jest wolny) oraz `sharp` na `node:alpine` przy lockfile z Windows (linuxmusl). Oba punkty to E1-S3 i E1-S2.

### P4. Kalendarz i opinie
1. **Zostaje GitHub Actions + JSON w repo, ścieżki przeniesione na `src/data/` (rekomendowane).** Sekrety (`ICAL_URL_*`, `APIFY_TOKEN`, `BOOKING_URL`) zostają w Actions. Opinie mają stanowy merge w git (`sync-reviews.js` scala po kluczu autor_data_ocena), więc ich stanem jest repo. `E0-D2` nadal obowiązuje: sync commituje z `[skip ci]`, a `deploy.yml` startuje przez `workflow_run`. **Nazwy workflow „Sync Booking.com Data (Calendars & Reviews)” nie wolno zmieniać**, bo trigger deployu zależy od niej. Endpoint `/api/availability.json` zostaje z kontraktem `{morze:[],plaza:[]}` jako prerenderowany plik.
2. Odczyt iCal na serwerze z TTL. Odpada: sekrety trafiają na serwer, jest ryzyko limitów Bookingu, a świeżość nie jest potrzebna, bo rezerwacja bezpośrednia i tak jest potwierdzana ręcznie.
3. Wolumen z JSON-ami czytany w runtime. Odpada: kosztem jest zmiana compose i drugi mechanizm dostarczania danych.

Ryzyko: pliki JSON zmienią ścieżkę, a cron na `main` przez cały czas pracy na gałęzi pisze do starej (`opinie/`). Przy cutoverze trzeba skopiować najnowsze JSON-y tuż przed merge. Sync w momencie merge może jeden cykl zapisać w złym miejscu, co naprawi następny.

Przy okazji E1-T7: w kodzie modala zauważyłem możliwe błędy (dzień wyjazdu równy dniowi kolejnego przyjazdu, przesunięcie dnia przez parsowanie dat jako UTC). Nie odtwarzałem ich w przeglądarce, więc to hipoteza do sprawdzenia.

### P5. Formularz kontaktowy
1. **Zostaje `mailto` + Booking jako ścieżka główna (rekomendowane).** Adres (`morzeiplaza@gmail.com`, `galeriaplaza/script.js:260`), telefon, Facebook i link do Bookingu są w jednym `src/data/contact.ts`. Zamiast czterech kopii modala jest jeden komponent. Dodajemy widoczny adres e-mail jako tekst z przyciskiem „kopiuj” dla gości bez skonfigurowanego klienta poczty.
2. Endpoint z SMTP. Odpada na teraz: poświadczenia SMTP na serwerze, antyspam (honeypot, limit), `checkOrigin`/`allowedDomains` za tunelem, konto pocztowe do utrzymania. Wrócić do tego, jeśli użytkownik chce mieć rejestr zapytań.
3. Zewnętrzny SaaS formularzy (Formspree itp.). Odpada: kolejna usługa i RODO.

Ryzyko `mailto`: na desktopie bez klienta poczty nic się nie dzieje (stąd kopiowanie adresu).

### P6. Mapa
1. **Statyczny obraz mapy (webp przez `<Picture>`) + znaczniki i etykiety w HTML (rekomendowane).** Zero JS, zero zewnętrznych żądań, brak ryzyka RODO. Atrybucja „© OpenStreetMap contributors” jest wymagana. Link „Wyznacz trasę” to zwykły odnośnik (`geo`/Mapy), bez embedu. Oba apartamenty są pod tym samym adresem (ul. Tysiąclecia 6a, 54.760139, 17.558056), więc dwie pinezki w żadnej skali mapy się nie rozdzielą. Proponuję jeden punkt budynku z dwiema etykietami-przyciskami (Morze, Plaża) albo schemat budynku z dwoma znacznikami. To czeka na odpowiedź użytkownika (pytanie 1). Pozycje znaczników trzymamy w danych, w procentach obrazu.
2. MapLibre GL + OpenFreeMap. Odpada: około 200 kB JS, kafelki od strony trzeciej (IP gościa), a nie ma realnej potrzeby przybliżania.
3. Leaflet + kafelki OSM. Odpada: polityka serwerów kafelków OSM (brak SLA, wymagana atrybucja), IP gościa do OSMF.
4. Google Maps embed. Odpada: zgoda na ciasteczka, klucz, koszty.

Ryzyko: skąd obraz. Kafelki OSM są na licencji z wymogiem atrybucji, więc E1-S4 ustala źródło i licencję (jednorazowy render z poprawnym User-Agent albo własny schemat SVG).

### P7. Wpływ na wdrożenie
1. **`Dockerfile` wieloetapowy `node:24-alpine`, `USER node`, `PORT=80`, `HEALTHCHECK` na `/healthz` (rekomendowane).** `.dockerignore` rozszerzony o `node_modules`, `dist`, `.astro`, `tmp`. Compose poza repo nie wymaga zmian, jeśli `web` używa `build: ./app` (README tak opisuje, ale pliku nie czytałem, patrz „nie ustalono”). Tunel dalej celuje w `http://morzeiplaza-web:80`.
   - **Port 80 dla non-root:** według wtórnych źródeł Docker >=20.10 ustawia `net.ipv4.ip_unprivileged_port_start=0` w sieci kontenera. Serwer ma Docker 29.5.3, więc powinno działać bez `sysctls` w compose. Do potwierdzenia w E1-S2. Fallback: `PORT=8080` i zmiana celu w panelu Cloudflare (wymaga użytkownika).
   - **Pułapka 3 znika:** dziś nginx publicznie serwuje wszystko poza listą z `.dockerignore`, czyli także `scripts/` i `INSTRUKCJA_PODPIECIA.md`. Po zmianie publiczne jest tylko `dist/client`. Trzeba przepisać pułapkę 3 w README.
   - **Stare adresy:** `/galeriamorze/galerymorze.html`, `/galeriaplaza/galeryplaza.html`, `/opinie/opinie.html`, `/index.html` dostają 301 przez `redirects` w configu. Ze statycznym wyjściem bez adaptera wychodzi meta-refresh, z adapterem 301. Sprawdzić `curl -I`.
   - **`materiały/` i QR:** kod nie odwołuje się do `materiały/`, `banner-qr.png`, `qr.png` (grep). Skoro nikt ich nie linkuje ze strony, mogą być linkowane z zewnątrz (wiadomości Bookingu, ulotki). Ścieżki zachować w `public/materiały/` bez zmian. Cel kodu QR trzeba zdekodować, nie ustalono.
2. Zostawić nginx do serwowania buildu (multi-stage: Astro static → nginx). To najmniejsza zmiana, ale zamyka D2 na wariant bez Node w runtime.
3. Obraz budowany w GitHub Actions i GHCR. Odpada przez `D1`.

Ryzyko: build na serwerze domowym co deploy (sync co 6 h). Cache mount ratuje czas obrazów. Brak ryzyka dla `deploy.yml`: krok `curl` na `https://morzeiplaza.com/` dalej pasuje.

### P8. Struktura i kolejność
1. **Epik E1 z czterema spike'ami, bramą R&D, dwunastoma zadaniami i QA (rekomendowane).** Szczegóły w tabeli i w punkcie 4.
2. Wszystko naraz na `main`. Odpada: każdy push wdraża do produkcji.
3. Równoległa nowa domena. Odpada: koszt i SEO, a ruch ma zostać na `morzeiplaza.com`.

## 3. Zadania do backlogu

Numeracja od ostatniego ID (`D1`, `E0-T3`). `MoSCoW` i `Wycena` ustala użytkownik. Nowa funkcjonalność (DE, mapa, przebudowa) wykracza poza obecny stan strony, więc wycenę ustala użytkownik przy każdym z zadań T.

| ID | Typ | Nazwa / User Story | Kryteria Akceptacji | Priorytet MoSCoW | Wycena | Zależy od | Status | Uwagi |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| D2 | Decyzja | Stack aplikacji: Astro 7 + `@astrojs/node` standalone, TypeScript strict, strony prerenderowane | Wpisana decyzja z powodem i odrzuconymi (Next.js, Express, Astro static + nginx); `engines.node` w `package.json` | — | — | E1-S1 | TODO | Dotyczy całego projektu (README, deploy). Pytanie do użytkownika: czy Node ma być w runtime (pyt. 2). |
| E1-D1 | Decyzja | Model i18n: PL bez prefiksu, `/en/`, `/de/`, słowniki TS, bez auto-redirectu i localStorage | Wpisana decyzja; `x-default` = PL; te same slugi we wszystkich językach | — | — | E1-S1 | TODO | |
| E1-D2 | Decyzja | Koncepcja mapy na landingu i technologia (statyczny obraz + etykiety HTML) | Użytkownik zatwierdza układ jednego punktu z dwiema etykietami albo inny; wpisane źródło obrazu i licencja | — | — | E1-S4 | TODO | Czeka na odpowiedź użytkownika (pyt. 1). Piny nie rozdzielą się przy jednym adresie. |
| E1-D3 | Decyzja | Rezerwacja i kontakt: `mailto` + Booking, bez endpointu SMTP | Wpisana decyzja; kryterium powrotu: potrzeba rejestru zapytań | — | — | — | TODO | |
| E1-D4 | Decyzja | Tłumaczenie DE: kto i jak weryfikowany | Wskazana osoba lub proces, termin | — | — | — | TODO | Zakres i koszt T2 zależą od tej decyzji. |
| E1-S1 | Spike | Szkielet Astro 7 lokalnie: `[...lang]` z `undefined` dla PL, build, preview | Na Node 24.19.0 (Windows) `npm run build` i `npm run preview` zwracają `/`, `/en/`, `/de/` i podstrony; `astro check` 0 błędów; `curl -I` starego URL z redirectem pokazuje 301 (z adapterem); jeśli `[...lang]` nie działa, zapisany fallback z cienkimi wrapperami | — | — | — | TODO | Wynik wchodzi do D2 i E1-D1. |
| E1-S2 | Spike | Docker: build na `node:24-alpine`, non-root na porcie 80, odczyt compose na serwerze | `docker build` przechodzi z lockfile z Windows (sharp linuxmusl); kontener `USER node` słucha na 80 bez zmian w compose (albo zapisany fallback 8080); `dist/server/entry.mjs` startuje z samym `dist/`; zapisane: porty, healthcheck, `read_only`, `user`, wolumeny z `/DATA/AppData/morzeiplaza/docker-compose.yml` | — | — | E1-S1 | TODO | Wymaga SSH na serwer (klucz `~/.ssh/homeserver`). |
| E1-S3 | Spike | Obrazy: budżet, avif/webp, czas builda | Raport: rozmiary przed i po dla hero i galerii, czas builda z cache i bez; propozycja budżetu strony startowej na mobile; wskazane oryginały w wyższej rozdzielczości | — | — | E1-S1 | TODO | `2.webp` ma 1024x680, więc może brakować jakości. |
| E1-S4 | Spike | Źródło obrazu mapy i licencja | Wybrany wariant (render z kafelków OSM albo własny schemat SVG), zapisana atrybucja i warunki licencji; podgląd na 375 px | — | — | — | TODO | |
| E1-RD | Brama R&D | Decyzja go/no-go po spike'ach | `D2`, `E1-D1..D4` zatwierdzone; wyniki E1-S1..S4 opisane; zakres headera ustalony; wiadomo, kto tłumaczy DE | — | — | E1-S1, E1-S2, E1-S3, E1-S4, E1-D1, E1-D2, E1-D3, E1-D4, D2 | TODO | Nie ustalono: zakres headera (pyt. użytkownika). |
| E1-T1 | Zadanie | Szkielet projektu na gałęzi `redesign` | `package.json` + lockfile, `astro.config.mjs`, `tsconfig.json` (strict), ESLint, Prettier, Vitest, `.gitattributes` z `eol=lf`; skrypty `dev`, `build`, `check`, `test`; push na gałąź nie wdraża | — | — | E1-RD | TODO | Zero zależności ponad Astro, adapter, flatpickr, Vitest, ESLint, Prettier (każda z uzasadnieniem w PR). |
| E1-T2 | Zadanie | i18n: słowniki, routing, hreflang, przełącznik języka, sitemap, robots | `src/i18n/{pl,en,de,index}.ts` z typem `Dict`; test, że `en` i `de` mają komplet kluczy `pl`; `<html lang>`; hreflang pl/en/de + x-default na każdej stronie; `sitemap.xml` z wariantami; zero tekstów na sztywno w komponentach | — | — | E1-T1 | TODO | |
| E1-T3 | Zadanie | Layout, header, footer, kontakt, Facebook, badge Bookingu | Wspólny layout; zmodyfikowany header; e-mail, telefon, Facebook i badge z `src/data/contact.ts`; fonty Montserrat i Roboto Slab self-hosted (bez Google Fonts); wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE) | — | — | E1-T2 | TODO | UI. |
| E1-T4 | Zadanie | Landing z mapą | Statyczny obraz mapy przez `<Picture>`, znaczniki i etykiety z danych (`apartments.ts`), linki do `/morze/` i `/plaza/` oraz „Wyznacz trasę”; atrybucja; wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE) | — | — | E1-D2, E1-T3 | TODO | UI. Relacja mapy do trzech slajdów do ustalenia z użytkownikiem. |
| E1-T5 | Zadanie | Karuzela 3 slajdów (Start, Morze, Plaża) bez Flickity | CSS scroll-snap, nawigacja klawiaturą, bez bibliotek; wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE) | — | — | E1-T3 | TODO | UI. Flickity ma licencję GPLv3 albo komercyjną. |
| E1-T6 | Zadanie | Strony apartamentów i galeria | `/morze/`, `/plaza/` (+ `/en/`, `/de/`); galeria z `<Picture>`; lightbox na natywnym `<dialog>` z klawiaturą; hero eager, reszta lazy; wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE) | — | — | E1-S3, E1-T3 | TODO | UI. |
| E1-T7 | Zadanie | Rezerwacja: jeden komponent modala z kalendarzem | Jeden komponent zamiast kopii w `index.js`, `galeriamorze/script.js`, `galeriaplaza/script.js`; flatpickr ładowany leniwie; dostępność z `src/data/availability.json`; `mailto` zachowany; sprawdzone i naprawione: dzień wyjazdu = dzień kolejnego przyjazdu, przesunięcie dnia przez UTC (test jednostkowy); wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE) | — | — | E1-T3, E1-T9 | TODO | UI. Zmienia zachowanie kalendarza, jeśli błędy się potwierdzą. |
| E1-T8 | Zadanie | Strona opinii i badge | `/opinie/` + warianty językowe; dane z `src/data/reviews.json`; etykiety Bookingu (Exceptional, Superb, Very good) tłumaczone słownikiem z fallbackiem; usunięty martwy fallback Google Sheets; wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE) | — | — | E1-T3, E1-T9 | TODO | UI. |
| E1-T9 | Zadanie | Dane i synchronizacja | Skrypty `scripts/sync-*.js` zapisują do `src/data/`; `sync-calendar.yml` robi `git add src/data/...`, nazwa workflow bez zmian; Node 22 i aktualne akcje; `/api/availability.json` zwraca `{morze:[],plaza:[]}` jak dziś; stary kontrakt zachowany do cutovera | — | — | E1-RD | TODO | Ścieżki zmieniać dopiero przy cutoverze (cron działa na `main`). |
| E1-T10 | Zadanie | Docker i deploy | `Dockerfile` wieloetapowy, `USER node`, `PORT=80`, `HEALTHCHECK` `/healthz`, cache mount `.astro`; `.dockerignore` rozszerzony; `deploy.yml` bez zmian poza ewentualnym czasem oczekiwania; `docker compose up -d --build web` działa na serwerze | — | — | E1-S2, E1-T1 | TODO | Wynik E1-S2 decyduje o porcie i zmianie compose. |
| E1-T11 | Zadanie | Redirecty starych URL i `materiały/` | 301 dla `/galeriamorze/galerymorze.html`, `/galeriaplaza/galeryplaza.html`, `/opinie/opinie.html`, `/index.html`; `public/materiały/` z niezmienionymi nazwami, `curl -I` zwraca 200 dla zakodowanej ścieżki; decyzja dla `qr.png` i `banner-qr.png` | — | — | E1-T1 | TODO | Lista zewnętrznych linków nie ustalona (pyt. 5). |
| E1-T12 | Zadanie | Cutover i dokumentacja | Merge `redesign` do `main`; skopiowane najnowsze JSON-y; po wdrożeniu `https://morzeiplaza.com/`, `/en/`, `/de/` zwracają 200; zaktualizowane `README.md` (Technologie, struktura, pułapka 3), `docs/backlog.md`, `docs/decyzje/wdrozenie.md`; usunięte stare pliki HTML i JS; commit dokumentacji z `[skip ci]` | — | — | E1-QA | TODO | |
| E1-QA | Kontrola jakości | Bramka jakości przed cutoverem | Lighthouse mobile bez regresji względem budżetu z E1-S3; każda strona w 3 językach na 375 px; hreflang i sitemap poprawne; redirecty 301; kalendarz i opinie z aktualnych danych; `astro check` i testy zielone; `docker build` i healthcheck zielone; formularz `mailto` działa | — | — | E1-T1, E1-T2, E1-T3, E1-T4, E1-T5, E1-T6, E1-T7, E1-T8, E1-T9, E1-T10, E1-T11 | TODO | |

## 4. Kluczowe informacje dla wykonawcy

**Docelowa struktura (szkic):**
```
src/pages/[...lang]/{index,morze,plaza,opinie}.astro   (cienkie: dane + wspólny komponent strony)
src/pages/api/availability.json.ts                     (prerenderowany)
src/pages/{robots.txt,sitemap.xml}.ts
public/{healthz,materiały/}                            (materiały bez zmiany nazw)
src/layouts/Base.astro
src/components/{Header,Footer,LangSwitch,BookingBadge,Carousel,Gallery,Lightbox,BookingModal,Map,ReviewCard}.astro
src/i18n/{pl,en,de,index}.ts
src/data/{availability.json,reviews.json,apartments.ts,contact.ts}
src/assets/{photos,map}
src/styles/{tokens,global}.css
```

**Pliki do usunięcia przy cutoverze:** `index.html`, `index.js`, `style.css`, `galeriamorze/*`, `galeriaplaza/*`, `opinie/*.html|*.js|*.css`. Przenieść `opinie/opinie.json` i `opinie/availability.json` do `src/data/`.

**Pliki do zmiany:** `Dockerfile`, `.dockerignore`, `scripts/sync-calendar.js` (linia 114: `../opinie/availability.json`), `scripts/sync-reviews.js` (ścieżka zapisu), `.github/workflows/sync-calendar.yml` (`git add` + Node + wersje akcji), `README.md`, `docs/backlog.md`, `docs/decyzje/wdrozenie.md`. `deploy.yml` bez zmian.

**Kluczowe fragmenty (szkice, nie pełne pliki):**

Typ słownika z parytetem w czasie kompilacji:
```1:6:src/i18n/pl.ts
export const pl = {
  // ... existing code ...
} as const;
export type Dict = { [K in keyof typeof pl]: string };
```
```1:4:src/i18n/en.ts
import type { Dict } from './pl';
export const en: Dict = {
  // ... existing code ...
};
```
(Zagnieżdżone słowniki wymagają rekurencyjnego typu, ale na starcie lepiej płaskie klucze.)

Config:
```1:12:astro.config.mjs
export default defineConfig({
  site: 'https://morzeiplaza.com',
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'always',
  // ... existing code ...
});
```

Runtime w kontenerze:
```1:8:Dockerfile
FROM node:24-alpine AS build
// ... existing code ...
RUN --mount=type=cache,target=/app/node_modules/.astro npm run build

FROM node:24-alpine
ENV HOST=0.0.0.0 PORT=80 NODE_ENV=production
USER node
HEALTHCHECK CMD wget -qO- http://127.0.0.1:80/healthz || exit 1
CMD ["node", "dist/server/entry.mjs"]
```

**Konwencje do utrzymania:**
- TS strict, bez `any`; pliki poniżej 500 linii; zero nowych zależności bez uzasadnienia.
- Wszystkie teksty ze słowników; kontakt, Facebook i link Bookingu tylko z `src/data/contact.ts` (jedno źródło prawdy).
- Brak zasobów zewnętrznych (CDN, Google Fonts), bo RODO. Dziś jest ich 22 wystąpienia w 7 plikach (`index.html`, `opinie.html`, `galery*.html`, pliki CSS).
- Każde zadanie UI sprawdzane na 375 px.
- `.gitattributes` z `eol=lf` (dev na Windows, produkcja na Linuksie); lockfile w repo, `npm ci` w obrazie.
- Praca na `redesign`; commity samej dokumentacji z `[skip ci]` (README:126); nie edytować plików w `app/` na serwerze (pułapka 5).
- Nie zmieniać nazwy workflow synchronizacji (`E0-D2`).

## 5. Dowody

**Fakty sprawdzone:**
- Deploy i serwer: `README.md:111-119` (serwer, compose poza repo, tunel `http://morzeiplaza-web:80`), `:124` (`workflow_run`), `:126` (z pushów wdraża tylko `main`), `:144` (pułapka 3: publicznie serwowane jest wszystko poza `.dockerignore`).
- Decyzje: `docs/backlog.md:9` (D1), `:16` (E0-D2: JSON z `opinie/` wbudowane w obraz).
- `Dockerfile`: `nginx:alpine`, `COPY . /usr/share/nginx/html`, `EXPOSE 80`. `.dockerignore`: `.git`, `.github`, `.gitignore`, `README.md`, `Dockerfile`, `docs`.
- Duplikacja: `galeriaplaza/script.js:2` (kopia `translations`), `:46-50` (brand i tytuł), `:151` (`fetch('../opinie/availability.json')`), `:260` (`mailto:morzeiplaza@gmail.com`); ten sam wzorzec w `galeriamorze/script.js` i `index.js`.
- iCal: `scripts/sync-calendar.js:32-33` (koniec wyłączny), `:114` (ścieżka zapisu), `:125-128` (fallback do poprzednich danych).
- Opinie: `opinie/opinie.json:2` (`rating` „9.6”), `:10` (pusty `comment`); grep: 46 wpisów z `date`, 46 pustych `comment`, 46 pól `country`, żadnego z kodów DE/GB/US/NL/CZ/AT/SK/LT/FR/IT/SE/DK/NO. Tytuły to mieszanka etykiet Bookingu i polskich zdań.
- Zdjęcia: `zdjecia/webp/glowna.webp` (1920x1440, wydmy i morze, nie budynek), `zdjecia/webp/2.webp` (1024x680, wnętrze).
- Grep nie znajduje odwołań do `materiały/`, `banner-qr.png`, `qr.png`, `Parking_` w kodzie strony.
- Źródła zewnętrzne:
  - [Astro: obrazy](https://docs.astro.build/en/guides/images/) (przetwarzanie w czasie builda dla stron prerenderowanych, w locie dla on-demand)
  - [Astro: on-demand rendering](https://docs.astro.build/en/guides/on-demand-rendering/)
  - [Astro: adapter Node](https://docs.astro.build/en/guides/integrations-guide/node/)
  - [Astro: konfiguracja](https://docs.astro.build/en/reference/configuration-reference/)
  - [Astro: fonty](https://docs.astro.build/en/guides/fonts/)
  - [Astro: upgrade do v7](https://docs.astro.build/en/guides/upgrade-to/v7/)
  - [package.json Astro](https://raw.githubusercontent.com/withastro/astro/main/packages/astro/package.json) (wersja 7.4.x, Node >=22.23.4)
  - [Flickity: licencja](https://flickity.metafizzy.co/license.html)
  - [OSM: polityka kafelków](https://operations.osmfoundation.org/policies/tiles/)
  - [OpenFreeMap](https://openfreemap.org/)
  - [Google: x-default](https://developers.google.com/search/blog/2023/05/x-default)
  - [IHK: Google Fonts i wyrok LG München I](https://www.ihk.de/bergische/recht-und-steuern/wettbewerbsrecht/google-fonts-5646176) (Az. 3 O 17493/20)
  - [Docker 20.10 release notes](https://docs.docker.com/engine/release-notes/20.10) i [wątek o niskich portach dla non-root](https://forums.docker.com/t/non-root-user-able-to-bind-to-port-80-why/140524/6) (źródła wtórne: wiarygodność średnia, stąd spike E1-S2)

**Hipotezy (nie fakty):**
- `mailto` wystarcza biznesowo. Nie widziałem danych o tym, ilu gości pisze tą drogą.
- Goście niemieccy są realnym celem. Wszystkie 46 opinii to goście z PL, więc to założenie użytkownika, nie wniosek z danych.
- Błędy kalendarza w modalu (UTC, dzień wyjazdu) wynikają z czytania kodu, nie z odtworzenia.
- Pliki w `materiały/` i QR są linkowane z zewnątrz (brak odwołań w kodzie), ale nie mam listy.
- Port 80 dla non-root działa bez zmian w compose (źródła wtórne).

## 6. Otwarte pytania do użytkownika

1. Koncepcja landingu przy jednym adresie: jeden punkt z dwiema etykietami, schemat budynku z dwoma znacznikami, czy co innego, i czy mapa zastępuje slajd Start, czy poprzedza karuzelę? Zmienia E1-D2, T4, T5. (Pytanie jest zadawane równolegle przez głównego agenta.)
2. Czy „aplikacja Node.js” ma być w runtime, czy wystarczy Node w buildzie (Astro static + nginx)? Zmienia `D2` i `Dockerfile`.
3. Kto tłumaczy DE, skoro wszystkie dotychczasowe opinie są od polskich gości? Zmienia zakres T2 i wartość całego wariantu DE.
4. Gdzie są oryginały zdjęć w wyższej rozdzielczości? `2.webp` ma 1024 px, więc galeria i hero mogą być rozmyte przy dużych ekranach.
5. Czy stare adresy i pliki z `materiały/` są linkowane z zewnątrz (Booking, Google Business, QR na ulotkach)? Zmienia zakres E1-T11.

Nie ustalono i nie sprawdziłem: zawartości `docker-compose.yml` na serwerze (brak SSH w tym trybie), celu kodów QR, działania `[...lang]` z `undefined` w Astro 7, builda `sharp` na alpine, rozmiarów zdjęć w bajtach (obejrzałem tylko dwa), zakresu headera.
Największe ryzyko: push na `main` wdraża natychmiast, więc praca tylko na gałęzi i merge dopiero po E1-QA. Do tego czasu cron synchronizacji dalej pisze do starego `opinie/`.
