# Decyzje: front

Czytaj, gdy zmieniasz wygląd, teksty, języki, mapę, zdjęcia, stare adresy i przekierowania, kalendarz albo formularz rezerwacji.

## Obowiązuje

- **Gdy wybierasz framework, bibliotekę albo sposób budowania strony:** Astro 7 + `@astrojs/node` standalone, TypeScript strict, strony prerenderowane, start `node dist/server/entry.mjs`; karuzela własna bez Flickity; zależności z npm, nie z CDN; fonty self-hosted; prace na gałęzi `redesign` do cutovera (`D2`)
- **Gdy dodajesz język, stronę albo link między językami:** PL bez prefiksu, `/en/`, `/de/`, te same slugi; słowniki TS z typem z `pl.ts`; hreflang + `x-default` = PL; bez auto-przekierowania po języku przeglądarki i bez localStorage (`E1-D1`)
- **Gdy zmieniasz mapę na landingu:** Leaflet + kafelki OSM w zwykłych jasnych kolorach (bez odwrócenia kolorów) (`E1-D10`); na starcie miniatura w lewym dolnym rogu, otwierana na cały ekran (`E1-D13`); 2 pinezki obok siebie przy Tysiąclecia 6a (przesunięcie w pikselach), Morze granat, Plaża zieleń; klik otwiera kartę ze zdjęciem i przyciskiem do slajdu; przed wdrożeniem wpis o OSM w polityce prywatności (`E1-D2`, `E1-T11`)
- **Gdy zmieniasz wygląd strony startowej albo tła stron:** start na pełnym zdjęciu `src/assets/hero/glowna.webp` bez przyciemniania, tytuł „Apartamenty w Łebie” na niebie; położenie mapy i przyciski apartamentów: `E1-D13`; jaśniejsze tła galerii i opinii; header i okna formularzy zostają ciemne (`E1-D10`, `E1-T13`)
- **Gdy zmieniasz stronę startową albo położenie mapy:** zdjęcie wydmy z tytułem „Apartamenty w Łebie”, pod nim dwa przyciski Apartament Morze i Apartament Plaża w kolorach pinezek, prowadzące do slajdów; tytuł i przyciski na środku, na jednej osi; kontakt jak dotąd; mapa jako miniatura w lewym dolnym rogu (na telefonie mniejsza, nad panelem kontaktu; telefon w poziomie: `E1-D14`); klik w miniaturę otwiera mapę na cały ekran z pinezkami i kartami, zamykaną przyciskiem X i Esc; mapa nie jest pierwszym widokiem, a środek startu nie może być pusty (`E1-D13`, `E1-T15`)
- **Gdy zmieniasz start na telefonie w poziomie (wysokość do 520 px):** tytuł i przyciski apartamentów na górze, pod nimi w jednym wierszu podgląd mapy 128×80 po lewej i panel kontaktu, wszystko nad paskiem Bookingu; podgląd nad kontaktem zasłoniłby przyciski apartamentów (`E1-D14`, `E1-T15`)
- **Gdy zmieniasz kolejność albo treść slajdów:** pierwszy slajd to start ze zdjęciem, tytułem i przyciskami apartamentów (`E1-D13`); slajdy Morze i Plaża jak dziś (`E1-D3`)
- **Gdy zmieniasz header albo menu:** ciemna pływająca karta z logo na środku; komputer (od 961 px): lewo Morze, Plaża, Informacje, Lokalizacja; prawo Opinie, Kontakt, PL | EN | DE, Facebook, Rezerwuj (pigułka z kółkiem); telefon: logo na środku i przycisk menu rozwijający menu w karcie; wzór w prototypie `E1-T19`; aplikacja Astro (`src/components/Header.astro`) ma jeszcze układ z `E1-D4` (`E1-D15`)
- **Gdy piszesz albo zmieniasz teksty EN i DE:** Claude tłumaczy PL na DE i poprawia EN, użytkownik sprawdza później (`E1-D5`)
- **Gdy zmieniasz rezerwację, kalendarz albo opinie:** `mailto:morzeiplaza@gmail.com` + kalendarz z `opinie/availability.json`, opinie z `opinie/opinie.json`; JSON zostają w `opinie/` i są importowane przy buildzie; skrypty i workflow synchronizacji bez zmian (`E1-D6`, `E0-D2`)
- **Gdy obsługujesz stary adres `/index.html` albo dodajesz przekierowanie:** `/index.html` zwraca 200 z canonical na `/` (canonical w `src/layouts/Base.astro` na każdej stronie), bez 301; build pomija wpis w `redirects` dla adresu, który ma prerenderowany plik (`E1-D7`)
- **Gdy dobierasz kolory prototypu:** jeden granat: Morze ma granat przycisków `#003b95` (`--sea` = `--primary`), bez zieleni „sukcesu” `#1f7a45`; aplikacja ma jeszcze inny kolor Morza (`src/styles/global.css:13`), przy wdrożeniu osobna zmiana (`E1-D16`)
- **Gdy nazywasz mapę albo informacje w prototypie:** „Lokalizacja” w headerze i w oknie mapy, „Mapa” tylko w wąskim dolnym pasku; „Informacje” wszędzie, bez „Wyposażenie” (`E1-D17`, `E1-D15`)
- **Gdy tekst stoi na zdjęciu startu:** podtytuł na ciemnej pigułce `rgba(10,14,20,.65)`, zdjęcie bez przyciemniania; kontrast co najmniej WCAG AA (`E1-D18`, doprecyzowuje `E1-D10`)
- **Gdy zmieniasz okno mapy albo rezerwacji na komputerze:** w oknie mapy karta z adresem i przyciskiem nawigacji w pasku pod mapą, telefon bez zmian; okno rezerwacji to standardowe okno, zasłanianie dołu headera pod przyciemnieniem jest akceptowane (`E1-D19`)
- **Gdy przenosisz front do aplikacji albo wdrażasz go na produkcję:** wzorem jest prototyp `tmp/prototyp-mobilny` (wygląd i nawigacja z bramki `E1-T23`), przenoszony do aplikacji Astro; propozycja `E1-T16` zatwierdzona; potem `E1-S2`, `E1-T10`, `E1-T11`, `E1-QA`, `E1-T12` (`E1-D20`)
- **Gdy dodajesz zdjęcie przez `<Picture>`:** zawsze `fallbackFormat="webp"`; domyślny zapas to PNG w pełnej rozdzielczości (`dist/client/_astro` 201 MB zamiast 19 MB) (`E1-D8`, pułapka 8 w `README.md`)

## Zastąpione

- **Gdy zmieniasz mapę na landingu:** kafelki OSM z ciemnym filtrem w stylu strony, mapa na pełnym ekranie; zastąpione 2026-11-22 przez `E1-D10`, ciemna wersja zostaje w commicie `d3987cd` (`E1-D2`)
- **Gdy zmieniasz układ strony startowej:** na komputerze tytuł po lewej, karta z mapą po prawej; zastąpione 2026-11-22 przez `E1-D11`, wersja w commicie `bf575a9` (`E1-D10`)
- **Gdy zmieniasz kolejność albo treść slajdów:** mapa jest pierwszym slajdem zamiast Start, z napisem „Apartamenty w Łebie”; pinezki zastępują linki morze/plaza; zastąpione 2026-11-22 przez `E1-D13`, wersja w commicie `8d81212` (`E1-D3`)
- **Gdy zmieniasz układ tytułu, mapy i kontaktu na stronie startowej:** wszystko na środku, jedno pod drugim: tytuł wyśrodkowany na niebie, pod nim szeroka karta z mapą na zdjęciu, pod nią kontakt w jednym wierszu, kropki na dole; zastąpione 2026-11-22 przez `E1-D13`, wersja w commicie `8d81212` (`E1-D11`, `E1-D10`, `E1-T14`)
- **Gdy zmieniasz start na telefonie w poziomie (wysokość do 520 px):** tytuł i karta z mapą obok siebie, kontakt w jednym wierszu nad paskiem Bookingu, bez jednej osi z `E1-D11`; zastąpione 2026-11-22 przez `E1-D14`, bo po `E1-D13` karty z mapą na starcie nie ma; wersja w commicie `8d81212` (`E1-D12`)
- **Gdy zmieniasz header albo menu:** szklany pasek; lewo znak i nazwa; środek Morze, Plaża, Informacje, Lokalizacja, Opinie; prawo PL | EN | DE, Facebook, Rezerwuj; na 375 px hamburger z wysuwanym menu (Morze / Plaża / Informacje / Lokalizacja / Opinie / Facebook); zastąpione 2026-11-22 przez `E1-D15`, wersja w aplikacji Astro (`src/components/Header.astro`, commit `08c4924`) (`E1-D4`)

## Do potwierdzenia

- **Teksty DE i poprawione EN:** czekają na sprawdzenie przez użytkownika, w aplikacji (`src/i18n/`) i w prototypie (`tmp/prototyp-mobilny/teksty.json`, `E1-T21`, nowe klucze z `E1-T23`) (`E1-D5`)
- **Kalendarz rezerwacji:** `opinie/availability.json` blokuje każdy dzień od 2026-11-22 do 2028-05-21 dla obu apartamentów (synchronizacja 2026-11-22 04:11 UTC, commit `268c30e`), więc w formularzu nie da się wybrać daty; czekamy na użytkownika, czy kalendarz na Bookingu jest celowo zamknięty (`E0-D3`)
- **Header, okna formularzy i panel kontaktu:** zostały ciemne w `E1-T13` (DONE); jeśli po podglądzie nadal będzie za ciemno, rozjaśnimy też je; czekamy na ocenę użytkownika (`E1-D10`)
- **Przeniesienie prototypu do aplikacji (`E1-D20`):** plan Hellera ma rozstrzygnąć: przedział 769-960 px (`E1-T16` zakładał dolny pasek do 768 px, prototyp pokazuje tam kolumnę telefonu), przycisk menu na telefonie, który dubluje dolny pasek, miniaturę mapy na komputerze (`E1-D13`, w prototypie jej nie ma) oraz które części `E1-D13`, `E1-D14`, `E1-D15` (telefon), `E1-T5` (swipe) i punktu o headerze wyżej (`E1-D10`) zastępuje prototyp
- **Nieużywane pliki w `zdjecia/`:** `facebook_logo.png`, `glowna/*.png`, `opinie/opinia1-4.png` czekają na decyzję użytkownika o usunięciu (`E1-D9`)
