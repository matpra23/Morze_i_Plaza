# Decyzje: front

Czytaj, gdy zmieniasz wygląd, teksty, języki, mapę, kalendarz albo formularz rezerwacji.

## Obowiązuje

- **Gdy wybierasz framework, bibliotekę albo sposób budowania strony:** Astro 7 + `@astrojs/node` standalone, TypeScript strict, strony prerenderowane, start `node dist/server/entry.mjs`; karuzela własna bez Flickity; zależności z npm, nie z CDN; fonty self-hosted; prace na gałęzi `redesign` do cutovera (`D2`)
- **Gdy dodajesz język, stronę albo link między językami:** PL bez prefiksu, `/en/`, `/de/`, te same slugi; słowniki TS z typem z `pl.ts`; hreflang + `x-default` = PL; bez auto-przekierowania po języku przeglądarki i bez localStorage (`E1-D1`)
- **Gdy zmieniasz mapę na landingu:** Leaflet + kafelki OSM w ciemnym stylu; 2 pinezki obok siebie przy Tysiąclecia 6a (przesunięcie w pikselach), Morze granat, Plaża zieleń; klik otwiera kartę ze zdjęciem i przyciskiem do slajdu; przed wdrożeniem wpis o OSM w polityce prywatności (`E1-D2`, `E1-T11`)
- **Gdy zmieniasz kolejność albo treść slajdów:** mapa jest pierwszym slajdem zamiast Start, z napisem „Apartamenty w Łebie”; pinezki zastępują linki morze/plaza; slajdy Morze i Plaża jak dziś (`E1-D3`)
- **Gdy zmieniasz header albo menu:** szklany pasek; lewo znak i nazwa; środek Morze, Plaża, Informacje, Lokalizacja, Opinie; prawo PL | EN | DE, Facebook, Rezerwuj; na 375 px hamburger z wysuwanym menu (Morze / Plaża / Informacje / Lokalizacja / Opinie / Facebook) (`E1-D4`)
- **Gdy piszesz albo zmieniasz teksty EN i DE:** Claude tłumaczy PL na DE i poprawia EN, użytkownik sprawdza później (`E1-D5`)
- **Gdy zmieniasz rezerwację, kalendarz albo opinie:** `mailto:morzeiplaza@gmail.com` + kalendarz z `opinie/availability.json`, opinie z `opinie/opinie.json`; JSON zostają w `opinie/` i są importowane przy buildzie; skrypty i workflow synchronizacji bez zmian (`E1-D6`, `E0-D2`)

## Zastąpione

Brak.

## Do potwierdzenia

- **Teksty DE i poprawione EN:** czekają na sprawdzenie przez użytkownika (`E1-D5`)
