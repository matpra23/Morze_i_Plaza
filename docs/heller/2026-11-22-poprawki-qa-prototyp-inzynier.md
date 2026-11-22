# Heller Inżynier: plan poprawek po rundzie 1 bramki QA prototypu (E1-T23), 2026-11-22

Odpowiedź Hellera bez zmian (rejestr: `docs/qa-prototyp-2026-11-22/backlog.md`).

# Plan poprawek po rundzie 1 bramki QA, zadanie E1-T23

Niczego nie uruchamiałem ani nie zapisywałem. Liczby kontrastu i szerokości headera policzyłem ręcznie z danych rejestru, więc wykonawca musi je potwierdzić testem.

## 1. Rekomendacja

Poprawiamy tylko prototyp (`styl.css`, `app.js`, `index.html`, `teksty.json`). Robimy to w 9 zadaniach wg wagi uwag, po jednym zadaniu na pakiet, i dodajemy 3 decyzje dla użytkownika.

Kolejność jest taka:
1. Trzy BLOKERY (U1, U2, U3). Każdy zaczyna się od testu, który na obecnym kodzie świeci na czerwono. To potwierdza przyczynę przed poprawką.
2. Fokus i kontrast.
3. Formularz.
4. Okna i mapa.
5. Układ.
6. Teksty.
7. Paleta, po decyzjach.

Trzy odkrycia zmieniają plan:
- **Obecne testy są ślepe na U1.** Linie `prototyp.js:33`, `:119` i `:155` mierzą `documentElement.scrollWidth`. Przewijanie w bok dzieje się wewnątrz `.view.page` (`.app` ma `overflow:hidden` w `styl.css:41`, a `.page` ma `overflow-y:auto` w `:71`). Dlatego 43/43 przeszło mimo błędu. Testy muszą mierzyć `scrollWidth - clientWidth` widoku.
- **U18 ma potwierdzoną przyczynę, nie tylko hipotezę.** `styl.css:301` ustawia `height:auto` na `.sheet--tall`. Przy `max-height: min(88dvh, 860px)` (`:300`) i modalnym `inset-block:0` okno rozciąga się do `max-height`. Na ekranie 900 px wysokości daje to 0,88 × 900 = 792 px, czyli dokładnie zmierzoną wartość.
- **U12 ma przyczynę w tekście.** W DE `p.prevSlide` to „Zurück” (`teksty.json:195`) i `p.back` to też „Zurück” (`:153`). Strzałka do Morza i przycisk do Startu mają więc tę samą nazwę.

Rozstrzygnięcia (U4 zamykam sam, U13 i U6 wymagają zgody użytkownika, bo zmieniają zapisane decyzje):
- **U4:** globalny dwukolorowy pierścień fokusu, granat z białym odstępem. Przywraca regułę z propozycji E1-T16.
- **U13:** rekomenduję jeden granat dla akcji i Morza, plus usunięcie zieleni sukcesu.
- **U6:** „Informacje” wszędzie (zgodne z E1-D15) i „Mapa” wszędzie. To zmienia słowo „Lokalizacja” w headerze zapisane w E1-D15.

## 2. Możliwości

1. **Pakiety wg wagi, test przed poprawką (rekomendowane).**
   - Zakres: E1-T24..T32 i E1-D16..D18.
   - Koszt: każde zadanie to małe zmiany w CSS, JS lub tekstach plus testy w istniejących skryptach.
   - Ryzyko: zmiana globalnego fokusu i szerokości karty headera może ruszyć wyniki 43/43 i 40/40. Po każdym zadaniu uruchamiamy oba skrypty.
2. **Same poprawki i druga runda bramki, bez nowych testów.**
   - Taniej na starcie, ale R1 pokazała, że testy nie widzą U1. Nie widzą też U2 (tylko PL) ani U3. Runda 2 znalazłaby to samo.
   - Nie polecam.
3. **Refaktor wspólnych elementów.** Header jako grid `1fr auto 1fr`, tokeny kontrolek, jeden komponent okna.
   - Likwiduje całą klasę błędów (U2, U23, U31), ale to większy zakres.
   - Prototyp nie jest jeszcze zatwierdzony (E1-T16), więc to YAGNI. Nie polecam teraz.

Warianty dla U2, test rozstrzyga:
- **A (rekomendowany):** `.top max-width` 1240 → 1320 px oraz próg ukrycia nazwy 1279 → 1339 px (`styl.css:310`). Margines w DE wynosi wtedy około 27 px przy 1366 i 1920. Rytm odstępów 24 px zostaje. Koszt: PL i EN tracą nazwę logo w przedziale 1280-1339 px.
- **B:** `.topnav__group gap` 24 → 14 px. Wartość 16 px nie wystarcza: daje 11 px zapasu, a potrzeba 12. Wada: ciaśniejszy rytm we wszystkich językach.
- **C:** ukrycie nazwy tylko dla DE (`:lang(de)`) do około 1439 px. Wada: język zmienia układ headera.

## 3. Zadania do backlogu

Ostatnie ID w backlogu to E1-T23 i E1-D15. MoSCoW i Wycena zostają `—`.

Zakres umowny i wycena nie zmieniają się. To poprawki w ramach E1-T23 (prototyp, `src/` bez zmian). Żadna zmiana nie jest BREAKING dla aplikacji.

| ID | Typ | Nazwa / User Story | Kryteria Akceptacji | Priorytet MoSCoW | Wycena | Zależy od | Status | Uwagi |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E1-D16 | Decyzja | Paleta prototypu: jeden czy dwa granaty i skąd zieleń sukcesu (U13) | Użytkownik wybiera wariant A, B albo C (sekcja 6). Wybór wpisany do `docs/decyzje/front.md`. Przy A wpis w tabeli „Wyjątki” rejestru QA. | — | — | — | TODO | Czekamy na: użytkownik. Rekomendacja B. |
| E1-D17 | Decyzja | Nazwy sekcji: „Informacje” i „Mapa” albo „Lokalizacja” (U6) | Użytkownik wybiera wariant (sekcja 6). Wybór wpisany do `docs/decyzje/front.md`. Jeśli „Mapa”, to zmienia wording headera z E1-D15. | — | — | — | TODO | Czekamy na: użytkownik. Rekomendacja: „Informacje” + „Mapa”. |
| E1-D18 | Decyzja | Kontrast podtytułu na zdjęciu startu (U11), ogranicza E1-D10 | Użytkownik wybiera wariant (sekcja 6). Wpis do `docs/decyzje/front.md`. | — | — | — | TODO | Czekamy na: użytkownik. Rekomendacja: lokalna pigułka. |
| E1-T24 | Development | BLOKER U1 + U17 + U41: karty opinii mieszczą się w kolumnie w PL, EN i DE; etykieta Bookingu odróżniona od tytułu gościa | Widok `#opinie` ma `scrollWidth - clientWidth` = 0 przy 320 i 375 px w PL, EN, DE. Prawa krawędź każdej z 46 `.rv` jest nie dalej niż ekran − 16 px. Data jest widoczna w całości w każdej karcie. Przy 1366 px są 3 kolumny o równej szerokości, a karty w wierszu mają równą wysokość. Etykieta Bookingu stoi w nagłówku karty, tytuł gościa nad komentarzem. Testy w `prototyp.js` i `prototyp-desktop.js` są czerwone przed poprawką i zielone po. 43/43 i 40/40 bez regresji. Wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE). | — | — | — | TODO | Przyczyna: `.rv-list` to grid bez kolumn (`styl.css:159`) plus `nowrap` w `.rv__head` i `.rv__date`. |
| E1-T25 | Development | BLOKER U2: header nie nachodzi na logo w DE | Przy 961, 1024, 1100, 1199, 1200, 1279, 1280, 1340, 1366, 1440 i 1920 px w PL, EN i DE odstęp logo od najbliższego linku wynosi co najmniej 12 px po obu stronach. Header nie ma nadmiaru (`scrollWidth - clientWidth` = 0). Żadne dwa linki na siebie nie nachodzą. E1-D15 zachowane (logo na środku, Kontakt po prawej). Telefon bez zmian. Wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE). | — | — | — | TODO | DE przy 961-1199 px nie ustalono, bo sonda nie zapisała tych wartości. Test zmiataniem to pokaże. Wariant A, B lub C z sekcji 2. |
| E1-T26 | Development | BLOKER U3 (+ U47): wyjazd musi być po przyjeździe, przyjazd nie z przeszłości | Wyjazd wcześniejszy lub równy przyjazdowi: komunikat w bieżącym języku pod polami dat, `aria-invalid` na polu wyjazdu, `aria-disabled` na wysyłce. Wysłanie nie tworzy maila (`#booking-mail` zostaje `mailto:morzeiplaza@gmail.com` bez zapytania), a fokus trafia na wyjazd. Test przechodzi w PL, EN i DE. Wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE). | — | — | — | TODO | Odpowiednik `BookingModal.astro:171`. U47 (przeszła data przyjazdu przy `novalidate`) nie ma wpisu w rejestrze, proponuję dopisać jako NASZE. Nowe teksty trzeba dać użytkownikowi do sprawdzenia (E1-D5). |
| E1-T27 | Development | Fokus i kontrast: U4, U5, U11, U19, U20, U33 | Każdy fokusowalny element ma widoczny pierścień (granat 3 px z białym odstępem 2 px) na ciemnym headerze, na zdjęciu i na bieli. Obramowania pól, licznika, kart apartamentów i `.btn--line` mają co najmniej 3:1 względem tła. Pierścień nie jest ucięty u góry okien, przy zakładkach i na mapie. Radio w karcie ma jeden pierścień, nie dwa. `.top__book` ma widoczną ramkę, a hover nie zlewa się z headerem. Aktywny język odróżnia się od nieaktywnego bez polegania na samym tle. Podtytuł ≥ 4,5:1 po E1-D18. Wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE). | — | — | E1-T24, E1-T25, E1-T26 | TODO | Część U11 czeka na E1-D18. |
| E1-T28 | Development | Formularz: U9, U10, U22, U23, U35, U36 | Zajęty termin i błędna kolejność dat mają własny komunikat pod polami dat (`aria-live`) i czerwoną ramkę pól. Po nieudanej próbie wysłania puste pola mają czerwoną ramkę. Obszar przewijania formularza zajmuje co najmniej 35% okna przy 320×568 i 375×380 w PL, EN, DE. Stopka jest równa szerokością polom przy 1366 px. Pola, licznik, karty i przyciski mają jeden promień i wysokości z jednego zestawu. Telefon i e-mail w komunikatach to linki `tel:` i `mailto:` bez łamania. Wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE). | — | — | E1-T26, E1-T27 | TODO | Testy `prototyp.js:103` i `:171` czytają `#booking-why`. Po przeniesieniu komunikatu zajętości trzeba je przepisać. |
| E1-T29 | Development | Okna i mapa: U8, U18, U21, U30, U31, U37, U38 | Okno Informacje otwiera się od początku. Ekran „Wiadomość gotowa” ma jeden tytuł, „Zamknij” jako przycisk główny, „Otwórz ponownie” jako drugorzędny. Okno na 1366×900 ma wysokość zależną od treści (nie 792 px). Kontrolki Leaflet mają cele dotyku 44 px i font strony, a etykiety zoomu są przetłumaczone. Hover zdjęć nie wygląda jak fokus, pinezki mają hover. Nagłówek okna ma dolną linię, a zbędny „Zamknij” znika na komputerze. Wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE). | — | — | E1-T27 | TODO | U30 (układ okna Mapa i zasłanianie headera) wg decyzji z sekcji 6. |
| E1-T30 | Development | Układ i spójność: U14, U15, U16, U24, U25, U26, U28, U29, U32, U34 | Brak podwójnego „Rezerwuj” na końcu `#opinie` na telefonie. Karty na Starcie mają równą wysokość w PL, EN, DE przy 375 i 1366 px. Pod headerem nie widać przewijanej treści. h1 w DE przy 320 px mieści się. Marginesy 16 px zgodne na header, hero i panel. Wiersze chipów Morze i Plaża równe przy 375 px. Ostatni rząd galerii wyśrodkowany. Plakietka ≥ 11 px. Klik poza menu tylko je zamyka. Wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE). | — | — | E1-T27 | TODO | |
| E1-T31 | Development | Teksty i nazewnictwo: U6, U7, U12, U39, U40 | Nazwy sekcji zgodne z E1-D17 we wszystkich miejscach (header, Start, panel, tytuł okna, dolny pasek). Strzałka w DE ma inną nazwę niż „Zurück”. „do 4 gości” zamiast „do 4 osób”. Jedna nazwa linku do Map Google. Aktywna pozycja menu na telefonie ma znacznik inny niż sama waga. Wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE). | — | — | E1-D17, E1-T27 | TODO | Teksty DE do sprawdzenia przez użytkownika (E1-D5). |
| E1-T32 | Development | Paleta: U13 | Zgodnie z E1-D16. Żaden kolor spoza `:root` (poza białym i czarnym z alfą) nie występuje w widokach prototypu poza kafelkami mapy. Test palety przechodzi w PL, EN, DE. Wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE). | — | — | E1-D16, E1-T27, E1-T28 | TODO | E1-T23 zamykamy po rundzie 2 bez uwag. |

## 4. Kluczowe informacje dla wykonawcy

### Pliki i konwencje

Pliki, z którymi pracujemy:
- `C:\Users\Mati\Documents\moje_projekty\Projects\Morzeiplaza\tmp\prototyp-mobilny\public\styl.css`
- `C:\Users\Mati\Documents\moje_projekty\Projects\Morzeiplaza\tmp\prototyp-mobilny\public\app.js`
- `C:\Users\Mati\Documents\moje_projekty\Projects\Morzeiplaza\tmp\prototyp-mobilny\public\index.html`
- `C:\Users\Mati\Documents\moje_projekty\Projects\Morzeiplaza\tmp\prototyp-mobilny\teksty.json`
- `C:\Users\Mati\Documents\moje_projekty\Projects\Morzeiplaza\tmp\pw\prototyp.js`
- `C:\Users\Mati\Documents\moje_projekty\Projects\Morzeiplaza\tmp\pw\prototyp-desktop.js`

Czego nie ruszać:
- `src/` i `src/i18n`.
- `opinie/*.json`.
- `tmp/pw/i18n-html.cjs` i `tmp/pw/index-przed-i18n.html` (jednorazowa migracja).
- `serwer.cjs`: nie wymaga zmian. Przy starcie sam ostrzeże o brakującym kluczu, więc każdy nowy klucz musi mieć PL, EN i DE.

Konwencje:
- Teksty prototypu nadpisują klucze aplikacji. Zmiana nazwy w prototypie to klucz w `teksty.json`, nie edycja `src/i18n`.
- Usuwamy albo zastępujemy teksty, nie dopisujemy obok.
- Klucze `f.*` to biernik po „Uzupełnij:”. Pełne zdania idą do `p.*`, dlatego komunikat dat to `p.datesOrder`, nie `f.outLater`.
- Hover zmienia kolor, cień lub obramowanie, nigdy geometrię.
- Cele dotyku mają co najmniej 44 px. Zakaz fioletowych gradientów. Bez nowych zależności.
- Testy: najpierw czerwone na obecnym kodzie, potem poprawka. Po każdym zadaniu uruchom `node tmp/pw/prototyp.js` i `node tmp/pw/prototyp-desktop.js`. Obecny stan to 43/43 i 40/40.

### Mapa uwag na zmiany

| U | Warstwa i miejsce | Zmiana | Zadanie |
| --- | --- | --- | --- |
| U1 | CSS `styl.css:159,161,164` | `.rv-list` dostaje `grid-template-columns: minmax(0,1fr)`. `.rv__head` dostaje `flex-wrap:wrap`. `.rv__who, .rv__text` dostają `overflow-wrap:anywhere`. | T24 |
| U17 | JS `app.js:120-137` (`renderReviews`), CSS `styl.css:297` | Gdy `LABELS[r.title]` istnieje, jest to `.rv__label` w nagłówku. W przeciwnym razie tytuł gościa idzie do nowego `<p class="rv__title">` (pogrubiony) nad komentarzem. Na komputerze usunąć `align-items:start`. | T24 |
| U41 | ten sam krok co U17 | Etykieta Bookingu i tytuł gościa wyglądają różnie z założenia, więc osobna zmiana niepotrzebna. | T24 |
| U2 | CSS `styl.css:261,310-313` | Wariant A z sekcji 2. | T25 |
| U3 | JS `app.js:248-257` (`validate`), `teksty.json` (nowy `p.datesOrder`), `index.html` (element komunikatu) | Flaga `reversed` (patrz snippet). | T26 |
| U47 | JS `validate()` | Analogicznie `checkIn < f.checkIn.min`, osobny klucz `p.datesPast`. | T26 |
| U4 | CSS `styl.css:36,226` | Globalny pierścień (patrz snippet). | T27 |
| U5 | CSS `styl.css:2-23,122,213,218,227` | Nowy token `--control: #7c8594` (około 3,7:1 na bieli i 3,3:1 na `--soft`, obliczone ręcznie). Użyć go na ramkach `.field input`, `textarea`, `.apt-opt`, `.stepper`, `.btn--line`. `--line` zostaje dla separatorów. | T27 |
| U11 | CSS `styl.css:83` | `.hero-sub` dostaje pigułkę `background: rgba(10,14,20,.65)`, `padding:4px 10px`, `border-radius:10px`. Alfa .57 wystarcza na czystej bieli, .65 daje zapas. Dotyczy też `.hero-sub` w bloku desktop (`:278`). | T27, po D18 |
| U19 | CSS `styl.css:226` | `.apt-opt input:focus-visible { outline:none }`, pierścień zostaje na karcie. „Padding 0” z audytu nie potwierdza się (`.apt-opt` ma `padding:10px 12px`). | T27 |
| U20 | CSS | `.sheet__body { padding-top: 6px }`. `.tab:focus-visible { outline-offset:-3px }`. `.leaflet-container:focus-visible { outline-offset:-3px }`. | T27 |
| U33 | CSS `styl.css:64-66,59-61` | `.top__book` ramka `rgba(255,255,255,.5)`. Hover jaśniejszy, nie ciemniejszy (np. ramka `#fff`). `.lang a[aria-current]` tło `.26` i `font-weight:700`. | T27 |
| U9 | JS `app.js:248-257`, `index.html`, CSS | Nowy `<p class="why" id="booking-dates-why" aria-live="polite">` pod `.field-row`. Do niego idą komunikaty zajętości i kolejności dat. Stopka zostaje z „Uzupełnij…”. `.field input[aria-invalid="true"] { border-color: var(--danger) }`. Gdy `tried`, `aria-invalid` na każdym brakującym polu. `.apt-pick[aria-invalid="true"] .apt-opt` z czerwoną ramką. Nie polegać na pierścieniu fokusu, bo programowy `focus()` po dotyku nie daje `:focus-visible` na radiu. | T28 |
| U10 | HTML `index.html:283-288`, JS `app.js:274,313` | `<p class="note" id="booking-note">` przenieść z `.sheet__foot` na koniec `<form>`. Formularz jest ukrywany po wysłaniu, więc dwie linie JS dotykające `#booking-note` znikają. Stopka to tylko komunikat i przycisk. | T28 |
| U22 | CSS `styl.css:181-182` | `.sheet__body { scrollbar-gutter: stable }` i `.sheet__foot { overflow-y:hidden; scrollbar-gutter: stable }`. | T28 |
| U23 | CSS tokeny | `--r-control:14px`, `--r-inner:10px`. Pola z 12 na 14 px. Wysokość pól, `.btn--line` i `.btn--dark` na 52 px. `.stepper` dopasować do 52 px (przyciski w środku zostają 44 px). | T28 |
| U35 | JS `validate()`, `teksty.json` `p.doneText`, `p.busy` | Komunikaty renderować przez `innerHTML` (teksty są nasze). Telefon i e-mail jako `<a href="tel:+48537433347">` i `<a href="mailto:morzeiplaza@gmail.com">` z `white-space:nowrap`. | T28 |
| U36 | JS `validate()`, CSS | Każdy element listy „Uzupełnij” w `<span class="nb">` (`white-space:nowrap`), żeby „e-mail” się nie łamał. Szary komunikat przed pierwszą próbą i czerwony po niej jest celowy, bez zmiany. | T28 |
| U8 | JS `app.js:140-144` (`openDialog`) | Po `showModal()` dla `dlg-info` i `dlg-contact`: `$('.sheet__body', dialog).scrollTop = 0`. Przed `showModal()` nie zadziała, bo zamknięty dialog nie ma układu. Booking nie resetujemy. | T29 |
| U18 | HTML `index.html:277-287`, JS `app.js:310-316` i `resetBooking`, CSS `styl.css:301,236-240` | `height:auto` zamienić na `height: fit-content`. Po wysłaniu `#booking-title` ustawić na `p.doneTitle` i usunąć `<h3>` z `.booking-done`. `resetBooking` przywraca `booking.modal.title`. `#booking-close` zmienić na `btn--primary`. `.booking-done .btn { width:100%; max-width:320px }`. | T29 |
| U21 | CSS `styl.css:202-205` | Style Leaflet z selektorem `.map.leaflet-container .leaflet-bar a` (specyficzność 0,3,1, bo `leaflet.css` ładuje się później i ma `.leaflet-touch .leaflet-bar a` 0,2,1): 44×44 px, promień 12, `font-family: var(--font)`, kolor `--ink`. Atrybucja w foncie strony, link `--primary`. | T29 |
| U38 | JS `app.js:173` | `L.map('map', { zoomControl:false })`, potem `L.control.zoom({ zoomInTitle: t('p.zoomIn'), zoomOutTitle: t('p.zoomOut') }).addTo(map)`. Opcje istnieją w Leaflet (`leaflet-src.esm.js:5485-5495`, `aria-label` w `:5552`). Nowe klucze PL, EN, DE. | T29 |
| U30 | CSS `styl.css:300-306` | Wg decyzji z sekcji 6. | T29 |
| U31 | CSS `styl.css:335,178-182` | `.photo:hover` na cień (`0 4px 14px rgba(0,0,0,.25)`). Hover pinezek: `.pin--morze:hover` i `.pin--plaza:hover` na kolor `-press`. `.sheet__head { border-bottom:1px solid var(--line) }`. Na komputerze ukryć stopki zawierające tylko „Zamknij” (klasa `sheet__foot--close` na Kontakt i Informacje). Promień hovera wiersza w Kontakcie bez zmiany. | T29 |
| U37 | CSS `styl.css:152,246` | `.photo__cap` z lekkim cieniem. `.lightbox__head` padding-left 16 px. | T29 |
| U14 | CSS | `@media (max-width:960px) { [data-view="opinie"] .page-end { display:none } }`. Galeria zostaje (przycisk jest apartamentowy). | T30 |
| U15 | CSS `styl.css:96` i blok desktop | Na komputerze `.apt-card__facts { display:grid; justify-items:start }`, pigułka nad tekstem. Rozszerzyć na telefon, jeśli test wysokości kart tego wymaga. | T30 |
| U16 | CSS `styl.css:69-71` | `.view.page { inset: var(--top-space) 0 0; padding-top:0 }`. `.views` w tle `--soft`. Pas pod i nad headerem jest wtedy pełny, nic się w nim nie przewija. | T30 |
| U24 | CSS `styl.css:82` | `font-size: clamp(26px, 8.4vw, 30px); overflow-wrap: break-word`. | T30 |
| U25 | CSS | `.lightbox` i `::backdrop` na `var(--ink)`, czyli ten sam kolor co baza headera (`#14181f`). Alfa headera .84 zostaje. | T30 |
| U26 | CSS `styl.css:45,53,81,104,285` | `.top left/right: max(16px, …)`. `.slide__top` padding-x 16 px. `.topnav { padding: 4px 11px 11px 0 }`. Na komputerze `.back-pill { left: max(16px, calc((100% - 1320px)/2)) }`. Strzałki i `link-btn` bez zmiany. | T30 |
| U28 | CSS `styl.css:112` | `.chips li { padding:0 8px; gap:4px }`. Test: równa liczba wierszy chipów Morze i Plaża przy 375 px. Przy 320 px wystarczy brak przewijania. | T30 |
| U29 | CSS `styl.css:293` | Galeria na komputerze jako `flex-wrap` z `justify-content:center` i szerokością elementu `calc((100% - 32px)/3)`. Zostaje niezależna od liczby zdjęć. | T30 |
| U32 | CSS `styl.css:137` | `.tab__badge { font-size:12px; line-height:16px }`. | T30 |
| U34 | JS `app.js:332-334` | Patrz snippet. | T30 |
| U6 | HTML i `teksty.json` | Wg E1-D17. „Informacje”: `{{nav.about}}` w `index.html:107,126,145,208`, `p.info` usunąć. Mapa: `{{p.map}}` także w headerze i `nav.location` w `index.html:57`. | T31 |
| U7 | CSS menu telefonu | Znacznik aktywnej pozycji poza wagą: podkreślenie lub kropka, np. przenieść regułę `::after` z bloku desktop. Dolny pasek bez zmiany. | T31 |
| U12 | `teksty.json` DE | `p.prevSlide` „Vorherige”, `p.nextSlide` „Nächste”. | T31 |
| U39 | `teksty.json:11,13` PL | „do 4 osób” na „do 4 gości”. | T31 |
| U40 | `index.html:200`, `teksty.json` | Wiersz Kontakt używa `{{p.navigate}}`, `p.directions` usunąć. | T31 |
| U13 | CSS tokeny `styl.css:3-6,222,224,237` | Wg E1-D16. Zieleń sukcesu zastąpić stylem `.row__ico` (`--soft` i `--primary`), bez nowego koloru. Zielony „sukces” kłóciłby się też z zasadą „zielony to Plaża”. Szare i inne heksy poza `:root` (`#ecedfb`, `#e8f3ef`, `#c9ced6`, `#3f4754`, `#9aa2ae`, `#1f2a36`, `#0b0e13`) zamienić na tokeny. | T32 |

### Kluczowe snippety

U1, układ opinii:
```159:164:C:\Users\Mati\Documents\moje_projekty\Projects\Morzeiplaza\tmp\prototyp-mobilny\public\styl.css
.rv-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 12px 16px; }
// ... existing code ...
.rv__head { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 10px; }
// ... existing code ...
.rv__date { margin-left: auto; font-size: 13px; color: var(--muted); white-space: nowrap; }
.rv__who, .rv__text { overflow-wrap: anywhere; }
```

U3, walidacja kolejności dat:
```248:257:C:\Users\Mati\Documents\moje_projekty\Projects\Morzeiplaza\tmp\prototyp-mobilny\public\app.js
function validate() {
  const need = problems();
  const reversed = Boolean(f.checkIn.value && f.checkOut.value && f.checkOut.value <= f.checkIn.value);
  const busy = !reversed && isBusy();
  // ... existing code ...
  // komunikaty: busy -> t('p.busy'), reversed -> t('p.datesOrder'); aria-invalid: busy -> oba pola, reversed -> f.checkOut
  $('#booking-submit').setAttribute('aria-disabled', String(need.length > 0 || busy || reversed));
  return [...(busy ? [['', f.checkIn]] : []), ...(reversed ? [['', f.checkOut]] : []), ...need];
}
```

Teksty do `teksty.json` (DE do sprawdzenia przez użytkownika):

| Klucz | PL | EN | DE |
| --- | --- | --- | --- |
| `p.datesOrder` | Wyjazd musi być po przyjeździe. | The departure must be after the arrival. | Die Abreise muss nach der Anreise liegen. |
| `p.datesPast` (U47) | Przyjazd nie może być w przeszłości. | The arrival cannot be in the past. | Die Anreise darf nicht in der Vergangenheit liegen. |
| `p.zoomIn` | Przybliż mapę | Zoom in | Karte vergrößern |
| `p.zoomOut` | Oddal mapę | Zoom out | Karte verkleinern |

U4, fokus:
```36:36:C:\Users\Mati\Documents\moje_projekty\Projects\Morzeiplaza\tmp\prototyp-mobilny\public\styl.css
:focus-visible { outline: 3px solid var(--primary); outline-offset: 2px; box-shadow: 0 0 0 2px #fff; }
/* Elementy z własnym cieniem nadpisują ten, więc dopisać biały pierścień do ich cienia: */
.back-pill:focus-visible, .arrow:focus-visible, .leaflet-marker-icon.pin:focus-visible { box-shadow: 0 0 0 2px #fff, /* istniejący cień elementu */; }
```
Biały pierścień ma 2 px, tyle co `outline-offset`, więc odstęp jest wypełniony. Test z Tabem wyłapie każdy element, który nadpisze `box-shadow`.

U34, klik poza menu:
```332:334:C:\Users\Mati\Documents\moje_projekty\Projects\Morzeiplaza\tmp\prototyp-mobilny\public\app.js
document.addEventListener('click', (e) => {
  const t = e.target;
  if (topEl.classList.contains('is-open') && !topEl.contains(t)) { setMenu(false); return e.preventDefault(); }
  if (t.closest('.topnav a, .topnav [data-open]')) setMenu(false);
  // ... existing code ...
```

### Testy do dopisania

Wspólne pomocniki w `tmp/pw/prototyp.js`:
```js
const xo = (p) => p.evaluate(() => [...document.querySelectorAll('.view:not([hidden]), dialog[open] .sheet__body')].map((e) => e.scrollWidth - e.clientWidth).reduce((a, b) => Math.max(a, b), 0));
const lum = (c) => c.map((v, i) => { v /= 255; return (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i]; }).reduce((a, b) => a + b);
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
```

| Zadanie | Gdzie | Co zmierzyć |
| --- | --- | --- |
| T24 | `prototyp.js`, pętla 320 i 375 px × PL, EN, DE na `#opinie` | `xo(p) === 0`. Prawa krawędź każdej `.rv` ≤ szerokość − 16. `.rv__date` w całości w `.rv`. W `prototyp-desktop.js` przy 1366 px 3 kolumny o równej szerokości i równa wysokość kart w wierszu. Test najpierw czerwony: DE ma dziś `maxRight` 358 przy ekranie 320 px. |
| T25 | `prototyp-desktop.js`, pętla `:15` rozszerzona o języki (`URL + prefix + '#start'`, prefix `''`, `'en/'`, `'de/'`) i szerokości 961, 1024, 1100, 1199, 1200, 1279, 1280, 1340, 1366, 1440, 1920 | Formuła `gap` z `:28` mierzy już odstęp do obu grup, więc wystarczy ją uogólnić na języki. Plus `topOverflow <= 0`. Zrzuty z językiem w nazwie. |
| T26 | `prototyp.js` po `:108` i w pętli EN i DE `:150` | Dwa pola: `fill('#f-out','')`, `fill('#f-in', day(25))`, `fill('#f-out', day(22))`. Oczekiwane: `aria-invalid="true"` na `#f-out`, `aria-disabled="true"` na wysyłce, tekst komunikatu w języku. Po `tap('#booking-submit',{force:true})`: brak `#booking-done`, `activeElement.id === 'f-out'`, `#booking-mail` href bez `?subject`. |
| T27 | `prototyp.js` | Przejście Tabem po widoku Start z otwartym menu i po oknie Kontakt: dla każdego elementu `outlineStyle==='solid'`, `outlineWidth >= 3`, `boxShadow` zawiera `rgb(255, 255, 255) 0px 0px 0px 2px`. Pomijamy radio (pierścień na karcie). `ratio(borderColor, [255,255,255]) >= 3` dla `.field input`, `.apt-opt`, `.stepper`, `.btn--line`. Dla U11: kolor tła podtytułu złożony z `#fff` daje ≥ 4,5:1 względem koloru tekstu. |
| T28 | `prototyp.js` | Po pustym wysłaniu `aria-invalid="true"` na `#f-name` i ramka w kolorze `--danger`. Przy 320×568 i 375×380: `.sheet__body.clientHeight / dialog.clientHeight >= 0.35` po pierwszej próbie wysłania. W `prototyp-desktop.js` szerokość `#booking-submit` równa szerokości `#f-name` ± 1 px. Przepisać asercje `:103` i `:171` na nowy element. |
| T29 | `prototyp-desktop.js` | Przy 1366×900 po wysłaniu wysokość `#dlg-booking` < 500 px, a `dlg-info` ≤ 88% wysokości okna. `dlg-info` po zamknięciu i ponownym otwarciu ma `scrollTop === 0`. Cele Leaflet ≥ 44 px, `aria-label` zoomu zgodny ze słownikiem. |
| T30 | oba skrypty | Telefon: otwarte menu, tap w `.tab--book` zamyka menu i nie otwiera `#dlg-booking`, dopiero drugi tap otwiera. Na `#opinie` przy 375 px brak widocznego `.page-end .btn--primary`. Po przewinięciu `#opinie` o 500 px `elementFromPoint` w pasie pod headerem zwraca `.views`, nie treść. DE 320 px: prawa krawędź h1 ≤ szerokość − 16. Ostatnie zdjęcie galerii wyśrodkowane (±2 px). |
| T31 | `prototyp.js`, pętla EN i DE | Brak „Zurück” w nazwie strzałki. `p.info` nie istnieje w HTML. Zgodność nazw z E1-D17. |
| T32 | `prototyp.js`, test palety | Dla każdego widoku zebrać `color`, `backgroundColor` i niezerowe `borderTopColor` wszystkich elementów (bez `.leaflet-tile-pane` i `img`). Odfiltrować biały, czarny i przezroczyste. Reszta musi należeć do tokenów z `:root`. Wyjątek: kolory Leaflet po U21. |

## 5. Dowody

Fakty sprawdzone w kodzie, dokumentach i zrzutach:
- `styl.css:41` (`.app overflow:hidden`), `:71` (`.page overflow-y:auto`), `:159,161,164,297` (opinie). `prototyp.js:33,119,155` mierzą `documentElement.scrollWidth`. Rejestr QA U1: `maxRight` DE 358, EN 316, PL 321 przy ekranie 320 px.
- `styl.css:261,266,310-313` (header). Rejestr U2: logo 599-767, „Bewertungen” 755-860 przy 1366 px. Z tego dostępne miejsce po prawej to 1295 − 767 = 528 px, a grupa DE potrzebuje 541 px. Przy karcie 1320 px dostępne jest 568 px.
- `prototyp-desktop.js:17,28,31` (pętla i formuła odstępu tylko dla PL).
- `app.js:225-236` (`problems`) i `:248-257` (`validate`) nie sprawdzają kolejności dat. `:281-283` czyści wyjazd tylko przy zmianie przyjazdu. `BookingModal.astro:171` ma `checkIn < checkOut`.
- `styl.css:300-301`. Rejestr U18: okno 792 px przy 1366 px. Obliczenie 0,88 × 900 = 792.
- `teksty.json:153,195` (DE „Zurück” w `p.back` i `p.prevSlide`). `app.js:63-66` (etykieta strzałki `${word}: ${name}`).
- `teksty.json:11,13` („do 4 osób”) kontra `:21` („Do 4 gości”). `index.html:107,125,126,200,208,243` (różne nazwy).
- `leaflet-src.esm.js:5485-5495` i `:5552` (`zoomInTitle`, `zoomOutTitle`, `aria-label`). `leaflet.css` ma `.leaflet-touch .leaflet-bar a` 30×30, `.leaflet-container a` kolor `#0078A8`.
- Zrzut `R1-wyglad-kontakt-375-fokus.png`: obwódka przy „Zadzwoń” nie ma widocznej górnej krawędzi (U20). Zrzut `R1-wyglad-mapa-375-zoom-pinezki.png`: pinezka Plaża wygląda na prawie czarną (zieleń `#023b2a`).
- `docs/decyzje/front.md:14` (header E1-D15 z „Informacje, Lokalizacja”), `:34` (propozycja E1-T16 nadal do zatwierdzenia). `tmp/propozycja-frontu/index.html:26-31` (tokeny `--s-primary #003b95`, `--s-sea #080894`, `--s-beach #023b2a`) i `:188` („Trzy kolory, każdy z jednym znaczeniem”). `src/styles/global.css:10-14` (oba granaty istnieją już w aplikacji).

Obliczenia ręczne, do potwierdzenia testem:
- Token `--control #7c8594`: 3,72:1 na bieli, 3,28:1 na `#eef1f5`.
- Pigułka podtytułu: alfa .57 wystarcza na czystej bieli, dlatego zalecam .65.
- Granica 1339 px dla nazwy logo w DE.

Hipotezy:
- Wartości DE przy 961-1199 px. Sonda nie zapisała linków przy tych szerokościach, a moje oszacowanie sugeruje możliwy nakład około 17-29 px przy 961 px (grupa prawa ok. 460 px przy dostępnych ok. 443 px).
- Że `height:fit-content` zadziała z `height:100%` w `.sheet__in`. Sprawdzić na dialogu Informacje.
- Że 5 z 46 kart ma tytuł gościa do 7 linii (z rejestru).

Wnioski audytorów, nie moje pomiary: U11 (kontrast 4,2-4,3:1), U15 (`.apt-card__facts` 214 px), U28, U29, U42.

## 6. Otwarte pytania do użytkownika

Wszystkie poniższe zmieniają decyzję. Pozostałe uwagi można robić bez pytania.

**E1-D16, U13: dwa granaty.** Propozycja E1-T16 sama definiuje dwa osobne tokeny (`--s-primary` akcja, `--s-sea` Morze) z zasadą „każdy z jednym znaczeniem”. To więc zamiar, ale bez pisemnego uzasadnienia, a propozycja nie jest jeszcze zatwierdzona. Przy użytkowniku zależy czy to ma zostać.
- **A.** Zostawić oba granaty i udokumentować jako Wyjątek w rejestrze QA. Zasada „jedno znaczenie” zachowana, ale audyt może zgłosić wizualną kolizję w kolejnej rundzie (strzałka Morze `#080894` obok „Rezerwuj” `#003b95`).
- **B (rekomendowane).** Jeden granat: `--sea` wskazuje na `--primary`. Najczystszy wygląd, zmiana to dwie linie, odwracalna. Koszt: Morze i akcja mają ten sam kolor, a pinezka Morze różni się od pinezki w aplikacji (`global.css:13`). Przy wdrożeniu aplikacja wymaga osobnej zmiany.
- **C.** Akcja w grafitowym `--ink`, granat tylko dla Morze. Rozwiązuje też konflikt niebieski-zielony na Plaży, ale zmienia wszystkie przyciski, fokus, linki i header oraz propozycję E1-T16.

Zieleń sukcesu `#1f7a45` usuwamy w każdym wariancie.

**E1-D17, U6: nazwy.** „Informacje” unifikujemy wszędzie (zgodne z E1-D15). Do wyboru jest nazwa mapy.
- **Opcja 1 (rekomendowana).** „Mapa” wszędzie. Mieści się w dolnym pasku (około 73 px na zakładkę przy 375 px i około 62 px przy 320 px). Zmienia wording headera z E1-D15.
- **Opcja 2.** „Lokalizacja” w headerze i oknie, „Mapa” tylko w pasku. Dalej dwie nazwy, ale z uzasadnieniem (pasek jest węższy).
- **Opcja 3.** „Lokalizacja” wszędzie. Nie wiem, czy mieści się w pasku przy 320 px w PL. Wymaga pomiaru.

**E1-D18, U11: kontrast podtytułu.**
- **(a, rekomendowane)** lokalna pigułka `rgba(10,14,20,.65)` pod podtytułem. To nie jest przyciemnianie zdjęcia, ale dotyka E1-D10.
- **(b)** tylko mocniejszy cień tekstu. Nie da się udowodnić AA testem.
- **(c)** uznać za wyjątek. Nie spełnia kryterium E1-T23 „kontrast ≥ AA”.

**U30, układ okien i mapy.** Okna formularza i mapy na 1366 px zachodzą na dół headera, a panel mapy ma około 571 px pustego miejsca. Wolałbym:
- Okno formularza zostawić jako standardowy modal. Zasłanianie headera pod scrimem jest normalne. Ograniczenie wysokości okna do przestrzeni pod headerem pogorszyłoby U10.
- Dla mapy przenieść kartę z adresem i przyciskiem w pasek pod mapą. Alternatywa: zostawić układ jako świadomy.

Czy akceptujesz to rozstrzygnięcie?

**U47, jeśli chcesz.** Dopisać do rejestru przeszłą datę przyjazdu jako uwagę NASZE (ten sam typ błędu co U3, naprawiany w tym samym miejscu).

Uwagi bez zmiany, do wpisania w „Wyjątki” rejestru, żeby audyt ich nie powtarzał:
- U27: pas zdjęcia między wierszem zaufania a panelem to widoczne zdjęcie, zgodne z E1-D10 i E1-D13.
- U7 (dolny pasek): „Start” zaznaczony na slajdach Morze i Plaża to wzorzec hierarchiczny. Zmieniamy tylko menu.
- U36: szary pasek stanu do pierwszej próby i czerwony po niej jest celowy.
- U37: powiększenie zdjęcia 1,14× na telefonie wynika z proporcji 3:2 na pionowym ekranie.
- U42: „Wróć” ma w praktyce około 12 px od tytułu, a pasek DE się mieści. Do pomiaru w R2.
- U43: nieaktywna kontrolka jest wyłączona z wymagań kontrastu WCAG.
- U44: widoczny jest tylko jeden `h1`, pozostałe są w ukrytych widokach.
- U45 i U46: odrzucone w rejestrze.
- U26: układ `link-btn` (lewo na telefonie, środek na komputerze) i strzałki to różne konteksty układu.
- U31: promień hovera wiersza w Kontakcie.
- U19: część o „padding 0”.
- Z1-Z4 i P1-P3 to tylko do wiadomości.

Nie sprawdziłem, jak zachowuje się DE przy 961-1199 px (może wymagać ukrycia Facebooka do 1279 px lub węższego gap) ani czy `fit-content` w `.sheet--tall` nie zepsuje okna Informacje. Największe ryzyko to regresja 40/40 po poszerzeniu `.top` i zmianie globalnego fokusu, więc po każdym zadaniu uruchamiaj oba skrypty.
