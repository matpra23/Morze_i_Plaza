# Decyzje: front

Czytaj, gdy zmieniasz wygląd, teksty, języki, mapę, zdjęcia, stare adresy i przekierowania, kalendarz albo formularz rezerwacji.

## Obowiązuje

- **Gdy wybierasz framework, bibliotekę albo sposób budowania strony:** Astro 7 + `@astrojs/node` standalone, TypeScript strict, strony prerenderowane, start `node dist/server/entry.mjs`; karuzela własna bez Flickity; zależności z npm, nie z CDN; fonty self-hosted; prace na gałęzi `redesign` do cutovera (`D2`)
- **Gdy dodajesz język, stronę albo link między językami:** PL bez prefiksu, `/en/`, `/de/`, te same slugi; słowniki TS z typem z `pl.ts`; hreflang + `x-default` = PL; bez auto-przekierowania po języku przeglądarki i bez localStorage (`E1-D1`)
- **Gdy zmieniasz mapę na landingu:** Leaflet + kafelki OSM w zwykłych jasnych kolorach (bez odwrócenia kolorów) w zaokrąglonej karcie na zdjęciu startowym (`E1-D10`); 2 pinezki obok siebie przy Tysiąclecia 6a (przesunięcie w pikselach), Morze granat, Plaża zieleń; klik otwiera kartę ze zdjęciem i przyciskiem do slajdu; przed wdrożeniem wpis o OSM w polityce prywatności (`E1-D2`, `E1-T11`)
- **Gdy zmieniasz wygląd strony startowej albo tła stron:** start na pełnym zdjęciu `src/assets/hero/glowna.webp` bez przyciemniania, tytuł „Apartamenty w Łebie” na niebie; mapa w zaokrąglonej jasnej karcie (układ: `E1-D11`); jaśniejsze tła galerii i opinii; header i okna formularzy zostają ciemne (`E1-D10`, `E1-T13`)
- **Gdy zmieniasz układ tytułu, mapy i kontaktu na stronie startowej:** wszystko na środku, jedno pod drugim: tytuł wyśrodkowany na niebie, pod nim szeroka karta z mapą, pod nią kontakt w jednym wierszu, kropki na dole; jedna oś jak na slajdach Morze i Plaża; na telefonie bez zmian (już tak było); telefon w poziomie osobno, linia niżej (`E1-D11`, `E1-T14`)
- **Gdy zmieniasz start na telefonie w poziomie (wysokość do 520 px):** tytuł i karta z mapą obok siebie, kontakt w jednym wierszu nad paskiem Bookingu, bez jednej osi, bo przy 667×375 mapie zostałoby poniżej 100 px (`E1-D12`, `E1-T14`)
- **Gdy zmieniasz kolejność albo treść slajdów:** mapa jest pierwszym slajdem zamiast Start, z napisem „Apartamenty w Łebie”; pinezki zastępują linki morze/plaza; slajdy Morze i Plaża jak dziś (`E1-D3`)
- **Gdy zmieniasz header albo menu:** szklany pasek; lewo znak i nazwa; środek Morze, Plaża, Informacje, Lokalizacja, Opinie; prawo PL | EN | DE, Facebook, Rezerwuj; na 375 px hamburger z wysuwanym menu (Morze / Plaża / Informacje / Lokalizacja / Opinie / Facebook) (`E1-D4`)
- **Gdy piszesz albo zmieniasz teksty EN i DE:** Claude tłumaczy PL na DE i poprawia EN, użytkownik sprawdza później (`E1-D5`)
- **Gdy zmieniasz rezerwację, kalendarz albo opinie:** `mailto:morzeiplaza@gmail.com` + kalendarz z `opinie/availability.json`, opinie z `opinie/opinie.json`; JSON zostają w `opinie/` i są importowane przy buildzie; skrypty i workflow synchronizacji bez zmian (`E1-D6`, `E0-D2`)
- **Gdy obsługujesz stary adres `/index.html` albo dodajesz przekierowanie:** `/index.html` zwraca 200 z canonical na `/` (canonical w `src/layouts/Base.astro` na każdej stronie), bez 301; build pomija wpis w `redirects` dla adresu, który ma prerenderowany plik (`E1-D7`)
- **Gdy dodajesz zdjęcie przez `<Picture>`:** zawsze `fallbackFormat="webp"`; domyślny zapas to PNG w pełnej rozdzielczości (`dist/client/_astro` 201 MB zamiast 19 MB) (`E1-D8`, pułapka 8 w `README.md`)

## Zastąpione

- **Gdy zmieniasz mapę na landingu:** kafelki OSM z ciemnym filtrem w stylu strony, mapa na pełnym ekranie; zastąpione 2026-11-22 przez `E1-D10`, ciemna wersja zostaje w commicie `d3987cd` (`E1-D2`)
- **Gdy zmieniasz układ strony startowej:** na komputerze tytuł po lewej, karta z mapą po prawej; zastąpione 2026-11-22 przez `E1-D11`, wersja w commicie `bf575a9` (`E1-D10`)

## Do potwierdzenia

- **Teksty DE i poprawione EN:** czekają na sprawdzenie przez użytkownika (`E1-D5`)
- **Kalendarz rezerwacji:** `opinie/availability.json` blokuje każdy dzień od 2026-11-21 do 2028-05-20 dla obu apartamentów, więc w formularzu nie da się wybrać daty; czekamy na użytkownika, czy kalendarz na Bookingu jest celowo zamknięty (`E0-D3`)
- **Header, okna formularzy i panel kontaktu:** zostały ciemne w `E1-T13` (DONE); jeśli po podglądzie nadal będzie za ciemno, rozjaśnimy też je; czekamy na ocenę użytkownika (`E1-D10`)
- **Nieużywane pliki w `zdjecia/`:** `facebook_logo.png`, `glowna/*.png`, `opinie/opinia1-4.png` czekają na decyzję użytkownika o usunięciu (`E1-D9`)
