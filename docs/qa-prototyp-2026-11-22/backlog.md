 ODRZUCONE |||||||| Tryb: autonomiczny (zlecenie ciągu E1-T20..E1-T23 naraz) | Zadanie: E1-T23 w `docs/backlog.md`
Zakres: cały prototyp, wszystkie ekrany, PL, EN, DE (założenie: zleceniem jest cały prototyp, zbudowany w E1-T17..E1-T22)
Zlecenie: zmiana: cały prototyp (`public/index.html`, `styl.css`, `app.js`, `serwer.cjs`, `teksty.json`, zdjęcia z `przygotuj.cjs`) | kryteria: E1-T23 „Żadnych niepasujących kolorów; kontrast tekstu co najmniej WCAG AA; wszystko czytelne na 320, 375, 961, 1366 i 1920 px w PL, EN i DE; robione skillem `bramka-qa`; wygląda poprawnie i jest w pełni użytkowalny na ekranie 375 px (iPhone SE)”, plus kryteria E1-T17..E1-T22; wycena — | poza zamówieniem: aplikacja Astro `src/`, treść sprzedażowa (teksty pochodzą z aplikacji, prototyp służy do oceny nawigacji), wdrożenie
Role: 6 audytorów wyglądu (po 2 ekrany, 375 i 1366 px, PL), odwiedzający EN (320 i 961 px), odwiedzający DE (320 i 1920 px), audytor faktów (PL, EN, DE, 375 px). Bez audytora sprzedaży (poza zamówieniem) i bez osoby bez uprawnień (brak logowania).
Środowisko: serwery Node `tmp/prototyp-mobilny/serwer.cjs` na 4401 (prawdziwe `opinie/*.json`) i 4402 (`DOSTEPNOSC=tmp/qa/qa-prototyp-2026-11-22/dostepnosc-fikstura.json`: zajęte noce Morze 2026-12-10 i 2026-12-11)
Stan: runda 1 | rundy samych powrotów 0/5 | wynik: W TOKU

## Obręb danych

Wolno zmieniać: stan formularza w przeglądarce testera; wysłanie formularza otwiera tylko `mailto:` w przeglądarce testera i niczego nie wysyła | Poza obrębem: `opinie/availability.json`, `opinie/opinie.json` (serwer tylko je czyta), aplikacja Astro
Przywracanie: brak zapisu po stronie serwera; dowód: `git status --short opinie/` puste i sha1 plików bez zmian

| Encja lub ustawienie | Stan przed | Stan po | Potwierdzone (odczyt, data) |
| --- | --- | --- | --- |
| `opinie/availability.json` | sha1 `d693d1c0710b4675943c9dfb97feea857e4994d2`, git czysty | — | — |
| `opinie/opinie.json` | sha1 `73e95887782f933f1fde185a4af75bd94113ac38`, git czysty | — | — |

## Uwagi

| ID | Waga | Pochodzenie | Rola | Miejsce | Problem | Status | Rundy | Dowód |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| U1 | BLOKER | NASZE | odwiedzający DE | `#opinie`, 320 px, DE | Karty opinii mają 342-358 px przy ekranie 320 px (305 px z klasycznym paskiem). We wszystkich 46 opiniach data jest ucięta i strona przewija się w poziomie. Przyczyna: pogrubiona etykieta „Außergewöhnlich” i `.rv__date` z `nowrap` w `.rv__head` rozpychają kolumnę siatki. W EN prawa krawędź wypada na 316 px, w PL na 321 px. | OTWARTE | R1 | zrzuty `R1-de-*`, sonda `tmp/pw/sonda-de.js` (`maxRight` DE 358, EN 316, PL 321) |
| U2 | BLOKER | NASZE | odwiedzający DE | header, 1366 i 1920 px, DE | `.brand` „Morze i Plaża” zachodzi o 12 px na link „Bewertungen” i czyta się jako „Plażaewertungen”. Przy 1366 px logo zajmuje x 599-767, a link 755-860. W EN przy 1366 px odstęp wynosi 51 px. | OTWARTE | R1 | zrzuty `R1-de-*`, `sonda-de.js` |
| U3 | BLOKER | NASZE | odwiedzający EN | formularz rezerwacji (4402) | Wyjazd wcześniejszy niż przyjazd (12.12 → 09.12) przechodzi walidację, a mailto dostaje odwrócone daty. `problems()` sprawdza tylko, czy daty są wpisane, i nie sprawdza `checkIn < checkOut`. Aplikacja tego wymaga (`BookingModal.astro:171`). Natywny komunikat pola jest po polsku i niczego nie blokuje. | OTWARTE | R1 | zrzuty `R1-en-*`, `app.js:224-245` |
| U4 | NIEJASNE | NASZE | wygląd A, C, D, E | header (12 kontrolek), podgląd zdjęcia | Obwódka fokusu `#003b95` na ciemnym headerze ma 1,1-1,75:1, a na tle podglądu 1,9:1. Z klawiatury nie widać, gdzie jest fokus. Audytor E dał BLOKER; przyjęte jako NIEJASNE, bo klawiatura działa. | OTWARTE | R1 | `R1-wyglad-a-*`, `R1-wyglad-e-*`, `styl.css:36` |
| U5 | NIEJASNE | NASZE | wygląd F, B | formularz (pola, licznik, karty apartamentów), `.btn--line` | Ramka `rgb(213,217,224)` na białym ma 1,42:1, a WCAG 1.4.11 wymaga 3:1. Pole słabo wygląda na pole. | OTWARTE | R1 | `R1-wyglad-f-000`, `-011`, `-015` |
| U6 | NIEJASNE | NASZE | A, B, D, fakty, EN, DE | header, Start, panel, okno | Te same rzeczy mają różne nazwy. Informacje: „Informacje” (header), „Wyposażenie i informacje” (Start, okno), „Wyposażenie” (panel). Mapa: „Lokalizacja” (menu), „Mapa” (pasek, okno). Tak samo w EN (Location/Map) i DE (Lage/Karte). | CZEKA NA DECYZJĘ | R1 | raporty A, B, D, fakty |
| U7 | NIEJASNE | NASZE | A, C | dolny pasek na slajdach Morze/Plaża i w galeriach | Pasek zaznacza „Start” (`aria-current`), a header zaznacza Morze. W menu 375 px pozycja aktywna różni się tylko pogrubieniem. | OTWARTE | R1 | `R1-wyglad-a-*`, `R1-wyglad-c-*` |
| U8 | NIEJASNE | NASZE | D | okno Informacje | Po ponownym otwarciu okno pokazuje miejsce, w którym je zamknięto, a nie początek. | OTWARTE | R1 | `R1-wyglad-d-*` |
| U9 | NIEJASNE | NASZE | F, EN | formularz: zajęty termin, próba wysłania | Komunikat o zajętym terminie nie wskazuje pól ani nocy: `aria-invalid` jest, ale ramka zostaje szara, a komunikat zlewa się z „Uzupełnij…”. Po próbie wysłania puste pola nie są podświetlone, a fokus trafia na radio bez widocznego pierścienia. | OTWARTE | R1 | `R1-wyglad-f-001`, `-004`, `-012`, `-014`, `R1-en-*` |
| U10 | NIEJASNE | NASZE | F, EN | formularz 320×568 i 375×380 | Stopka ma 188-228 px i zasłania pole Wyjazd. Obszar przewijania formularza ma 119-268 px (niepewne: klawiaturę symulowano zmianą okna). | OTWARTE | R1 | `R1-wyglad-f-003`, `-018`, `R1-en-*` |
| U11 | NIEJASNE | NASZE | A, EN, DE | podtytuł hero, 320 i 375 px | Tekst na zdjęciu ma średnio 4,2-4,3:1, w najjaśniejszych miejscach 2,4-3,4:1 (bez cienia; niepewne). | CZEKA NA DECYZJĘ | R1 | raporty A, EN, DE |
| U12 | NIEJASNE | NASZE | DE | slajd Plaża, 1920 px | Strzałka „‹” prowadzi do Morza, a „‹ Zurück” do Startu (niepewne). | OTWARTE | R1 | `R1-de-*` |
| U13 | WYGLĄD | NASZE | A, B, C, E, F, EN, DE | całość | Obok siebie stoją dwa granaty: `--sea #080894` (pigułki, zaznaczone Morze, pinezka) i `--primary #003b95` (przyciski, fokus, linki, ikony). Na Plaży niebieskie Rezerwuj, plakietka i fokus stoją przy zieleni. Galerie Morze i Plaża używają `--primary`. Zieleń sukcesu `rgb(31,122,69)` jest spoza palety. | CZEKA NA DECYZJĘ | R1 | `R1-wyglad-f-014`, `-016`, raporty |
| U14 | WYGLĄD | NASZE | D | `#opinie`, 375 px | Na końcu strony stoją dwa „Rezerwuj” jeden nad drugim (`.page-end` i dolny pasek). | OTWARTE | R1 | `R1-wyglad-d-*` |
| U15 | WYGLĄD | NASZE | A | Start, karta Plaża, 1366 px | Fakty zajmują 2 linie (`.apt-card__facts` 214 px), a w karcie Morze 1. | OTWARTE | R1 | `R1-wyglad-a-*` |
| U16 | WYGLĄD | NASZE | C, D | `#opinie`, galerie | Pod pływającym headerem jest pas 12 px, przy 1366 px także nad nim, i widać w nim przewijaną treść. | OTWARTE | R1 | `R1-wyglad-c-*`, `R1-wyglad-d-*` |
| U17 | WYGLĄD | NASZE | D | `#opinie` 1366 i 375 px | Przy 1366 px karty w 3 z 16 wierszy mają różne wysokości (`align-items: start`). Przy 375 px tytuł gościa w `rv__head` obok oceny i daty ma 157 px szerokości i do 7 linii (5 z 46 kart). | OTWARTE | R1 | `R1-wyglad-d-*` |
| U18 | WYGLĄD | NASZE | EN, F | ekran po wysłaniu | „Otwórz wiadomość ponownie” (`<a>`, 272-321 px, wyśrodkowany) i „Zamknij” (pełna szerokość) mają ten sam wariant i żaden nie jest główny. Zamykają dwie kontrolki (X i Zamknij), a nad „Wiadomość gotowa” zostaje tytuł „Zapytanie o rezerwację”. Przy 1366 px okno ma 792 px, a treść około 260 px. | OTWARTE | R1 | `R1-wyglad-f-010`, `-016`, `R1-en-*` |
| U19 | WYGLĄD | NASZE | EN, F | karty apartamentów w formularzu | Radio dotyka krawędzi karty (padding 0). Przy fokusie widać dwa pierścienie, na radiu i na karcie. Kropka wygląda na czarną (niepewne). | OTWARTE | R1 | `R1-wyglad-f-007`, `-017` |
| U20 | WYGLĄD | NASZE | E | okno Kontakt, dolny pasek, mapa | Obwódka fokusu jest ucięta u góry przy „Zadzwoń” (`.sheet__body` padding-top 0) i na kontenerze mapy. Obwódka zakładki Kontakt wychodzi poza ekran. | OTWARTE | R1 | `R1-wyglad-e-*` |
| U21 | WYGLĄD | NASZE | E | mapa | Przyciski zoomu Leaflet mają 30×30, promień 2, font Lucida Console i kolor czarny. Atrybucja ma Helvetica 12 px i link `rgb(0,120,168)`. To obcy styl, a cele dotyku są poniżej 44 px. | OTWARTE | R1 | `R1-wyglad-e-*` |
| U22 | WYGLĄD | NASZE | F | formularz 1366 px | Stopka (komunikat, przycisk, notka) jest o 15 px szersza niż pola, bo pasek przewijania zabiera miejsce tylko polom. | OTWARTE | R1 | `R1-wyglad-f-011` |
| U23 | WYGLĄD | NASZE | F, B, C | kontrolki | W formularzu: pola 48 px z promieniem 12, licznik 54/14, karty 64/14, wysyłka 52/14, +/- promień 10. W całym prototypie przyciski główne mają 52 px, a `.btn--line` 48 px. | OTWARTE | R1 | `R1-wyglad-f-011`, raporty B, C |
| U24 | WYGLĄD | NASZE | DE | Start, 320 px, DE | h1 „Ferienwohnungen” ma 290 px przy 30 px i przy klasycznym pasku ucina się o 5 px (niepewne). | OTWARTE | R1 | `R1-de-*` |
| U25 | WYGLĄD | NASZE | A, C, DE | header, podgląd zdjęcia | Header (rgba .84) zmienia odcień zależnie od tła. Tło podglądu `rgb(11,14,19)` różni się od headera `rgb(20,24,31)`. | OTWARTE | R1 | raporty A, C, DE |
| U26 | WYGLĄD | NASZE | A, B | krawędzie 375 i 1366 px | Przy 375 px header zaczyna się na x 12, tekst hero na 20, panel na 16. `#topnav` ma padding 4/11/11/5. `link-btn` stoi przy lewej krawędzi na telefonie, a na środku na komputerze. Na slajdzie 1366 px: header 63, Wróć 32, strzałka 24; środek panelu 482, strzałek 450. | OTWARTE | R1 | raporty A, B |
| U27 | WYGLĄD | NASZE | A, F | Start 375×667 | Między wierszem zaufania a panelem jest pusty pas 75 px. | ODRZUCONE | R1 | `R1-wyglad-a-*` |
| U28 | WYGLĄD | NASZE | B | slajdy 375 px | Pigułki Morza mieszczą się w 1 wierszu, Plaży w 2 („Do 4 gości” sam), panel ma 282 i 320 px. | OTWARTE | R1 | `R1-wyglad-b-*` |
| U29 | WYGLĄD | NASZE | C | galerie 1366 px | Ostatni rząd ma 1 zdjęcie i 2 puste miejsca. Przyciski są wyśrodkowane, a siatka wyrównana do lewej. | OTWARTE | R1 | `R1-wyglad-c-*` |
| U30 | WYGLĄD | NASZE | E, F | okna Mapa i formularz, 1366 px | Panel Mapy ma około 571 px pustego miejsca. Okna Mapa i formularz zasłaniają dół headera i logo (górna krawędź na 32-54 px). | CZEKA NA DECYZJĘ | R1 | `R1-wyglad-e-*`, `R1-wyglad-f-011` |
| U31 | WYGLĄD | NASZE | E, D, C | okna, hover | Hover wiersza w Kontakcie ma promień 0, a kafelki 12 i przyciski 14. Pinezki nie mają hovera. Hover miniatur wygląda jak fokus. `.sheet__head` nie ma dolnej linii, a `.sheet__foot` ma górną. Kontakt ma X i Zamknij, a Mapa przy 1366 px tylko X. | OTWARTE | R1 | raporty C, D, E |
| U32 | DROBNE | NASZE | A, B, C, D | plakietka 9,6 | Plakietka ma 10 px. | OTWARTE | R1 | raporty |
| U33 | DROBNE | NASZE | A, D | `top__book`, przełącznik języka | Tło przycisku odróżnia się od headera tylko na 1,1-1,5:1, a hover zlewa się z headerem. Aktywny język ma rgba .18, a nieaktywny .08. | OTWARTE | R1 | raporty A, D |
| U34 | DROBNE | NASZE | A | menu 375 px | Kliknięcie poza menu zamyka je i jednocześnie klika element pod spodem. | OTWARTE | R1 | raport A |
| U35 | DROBNE | NASZE | EN, F | komunikat zajętości, ekran po wysłaniu | Telefon i e-mail to `<b>` albo `<strong>`, a nie `tel:` i `mailto:`. Przy 961 px numer łamie się w środku. | OTWARTE | R1 | `R1-wyglad-f-004`, `-016` |
| U36 | DROBNE | NASZE | F, EN | stopka formularza | Komunikat łamie się jako „e-” / „mail”. Stopka zmienia wysokość w zakresie 121-208 px. Pasek stanu jest najpierw szary, potem czerwony. | OTWARTE | R1 | `R1-wyglad-f-004`, `-008` |
| U37 | DROBNE | NASZE | C | podgląd zdjęcia | Na telefonie zdjęcie powiększa się tylko 1,14 raza (375×281 vs 328×219). Podpis stoi 20 px od krawędzi, X 12 px, przyciski 16 px. Pigułka podpisu nie ma obramowania i zlewa się z białym zdjęciem. | OTWARTE | R1 | `R1-wyglad-c-*` |
| U38 | DROBNE | NASZE | fakty | mapa PL i DE | Leaflet ma `aria-label` „Zoom in” i „Zoom out” bez tłumaczenia. | OTWARTE | R1 | raport fakty |
| U39 | DROBNE | NASZE | fakty | `teksty.json` `p.seaFacts`, `p.beachFacts` | PL pisze „do 4 osób”, a slajd, formularz i `pl.ts` „do 4 gości”. | OTWARTE | R1 | raport fakty |
| U40 | DROBNE | NASZE | E, fakty | okno Kontakt | „Dojazd” i „Nawiguj w Mapach Google” prowadzą pod ten sam adres, a mają dwie nazwy. | OTWARTE | R1 | raporty E, fakty |
| U41 | DROBNE | NASZE | fakty, DE | opinie | Etykiety ocen Bookingu i tytuły gości wyglądają tak samo (8 = „Bardzo dobry” obok „Rewelacyjny”). | OTWARTE | R1 | raporty fakty, DE |
| U42 | DROBNE | NASZE | D, DE | subbar opinii, dolny pasek DE | „Wróć” stoi 4 px od „Opinie gości” i czyta się razem z nim (niepewne). „Bewertungen” wypełnia całą zakładkę i ma 2 px do „Buchen”. | OTWARTE | R1 | raporty D, DE |
| U43 | DROBNE | NASZE | F | licznik gości | Nieaktywny +/- ma ikonę 2,27:1, a raz pokazał tło hovera. | ODRZUCONE | R1 | raport F |
| U44 | DROBNE | NASZE | DE | dokument | Strona ma trzy h1 (niepewne). | ODRZUCONE | R1 | raport DE |
| U45 | DROBNE | NASZE | fakty | `p.photos` | Liczba „(10)” jest wpisana na stałe. Teraz jest zgodna, więc nikt nie widzi skutku. | ODRZUCONE | R1 | raport fakty |
| U46 | DROBNE | NASZE | EN, F | treść maila | Daty w mailu są w ISO, a w formularzu jako dd.mm.rrrr. | ODRZUCONE | R1 | wyjątek: mail jak w aplikacji |
| U47 | BLOKER | NASZE | Heller (z kodu) | formularz rezerwacji | Przy `novalidate` przechodzi przyjazd z przeszłości: `problems()` nie sprawdza `f.checkIn.min`. Ten sam typ błędu co U3. Skutek potwierdzi test, który najpierw musi być czerwony. | OTWARTE | R1 | `app.js:224-235`, plan Hellera |
| Z1 | NIEJASNE | ZASTANE | D, fakty | okno Informacje, PL | Nagłówek „Lokalizacje” stoi nad tekstem o piętrach (`src/i18n/pl.ts:50`). W EN i DE jest „The apartments” i „Die Wohnungen”. | ZASTANE | R1 | raporty D, fakty |
| Z2 | NIEJASNE | ZASTANE | fakty | okno Informacje, PL | „W obu apartamentach, na tarasach znajdują się zestawy wypoczynkowe”, choć Plaża ma ogródek (`pl.ts`). | ZASTANE | R1 | raport fakty |
| Z3 | DROBNE | ZASTANE | D | okno Informacje, PL | Gramatyka: „…łazienki oraz bezpłatny parking” (`pl.ts`). | ZASTANE | R1 | raport D |
| Z4 | DROBNE | ZASTANE | C, fakty | galerie | Podpisy nie zgadzają się ze zdjęciami: Morze 2 „aneks kuchenny” pokazuje salon, Morze 7 „korytarz” prysznic. To samo zdjęcie łazienki jest w obu galeriach. | ZASTANE | R1 | `R1-wyglad-c-*` |
| P1 | DROBNE | — | D | opinie | Tytuły gości z Bookingu nie mają polskich znaków, a 9,6 różni się od średniej 9,67 (dane Bookingu). | POZA ZAKRESEM | R1 | raport D |
| P2 | NIEJASNE | — | EN | podtytuł formularza EN | „Book direct and save on commission” to treść sprzedażowa z `src/i18n/en.ts:71`. | POZA ZAKRESEM | R1 | raport EN |
| P3 | DROBNE | — | EN, DE | mapa | Etykiety kafelków OSM są po polsku (dane OSM). | POZA ZAKRESEM | R1 | raport EN |

## Czeka na decyzję

Plan poprawek: `docs/heller/2026-11-22-poprawki-qa-prototyp-inzynier.md` (sekcja 6).

- **E1-D16 (U13): dwa granaty.** `--sea #080894` (Morze) i `--primary #003b95` (akcje) stoją obok siebie. Oba pochodzą z propozycji E1-T16 i z `src/styles/global.css`. Opcje:
  - A: zostawić oba i wpisać jako wyjątek;
  - B: jeden granat (`--sea` = `--primary`), zmiana w dwóch liniach; pinezka Morza będzie się różnić od aplikacji;
  - C: akcje grafitowe, granat tylko dla Morza.
  Rekomendacja Hellera: B. Zieleń sukcesu usuwamy w każdym wariancie.
- **E1-D17 (U6): nazwy.** „Informacje” wszędzie, zgodnie z E1-D15. Dla mapy opcje:
  - 1: „Mapa” wszędzie, zmienia słowo „Lokalizacja” w headerze z E1-D15;
  - 2: „Lokalizacja” w headerze i oknie, „Mapa” w pasku;
  - 3: „Lokalizacja” wszędzie, wymaga pomiaru paska przy 320 px.
  Rekomendacja: 1.
- **E1-D18 (U11): podtytuł na zdjęciu startu.** Opcje:
  - a: ciemna pigułka `rgba(10,14,20,.65)` pod tekstem; nie przyciemnia zdjęcia, ale dotyka E1-D10;
  - b: mocniejszy cień, AA nie do udowodnienia;
  - c: wyjątek, który łamie kryterium E1-T23.
  Rekomendacja: a.
- **U30: okna przy 1366 px.** Opcje:
  - formularz zostaje standardowym oknem, które zasłania dół headera pod przyciemnieniem;
  - w oknie Mapa karta z adresem przechodzi w pasek pod mapą (około 571 px pustego panelu);
  - albo układ zostaje jako świadomy.
  Rekomendacja: pasek pod mapą.

Sprawy otwarte przed bramką (nie zgłaszać): przycisk menu na telefonie dubluje dolny pasek (E1-T16, E1-D15); próg widoku komputerowego 961 px a 768 px z propozycji; brak Facebooka w headerze przy 961-1199 px (E1-D15); całość propozycji E1-T16 do zatwierdzenia.

## Wyjątki

| Element | Odstępstwo | Dlaczego celowe | Od rundy |
| --- | --- | --- | --- |
| Header | Ciemna pływająca karta z logo na środku, inna niż jasne karty treści | Decyzja `E1-D15` | R1 |
| Komputer | Brak miniatury mapy na starcie | Decyzja `E1-D13` w prototypie nieprzeniesiona, kolizja zgłoszona użytkownikowi | R1 |
| Fonty | Montserrat z Google Fonts zamiast self-hosted | `D2` dotyczy aplikacji, prototyp jest roboczy | R1 |
| Kalendarz na 4401 | Każdy termin zajęty | Stan Bookingu, `E0-D3` | R1 |
| Opinie w EN i DE | Komentarze gości w oryginale (po polsku) | Treść gości się nie tłumaczy | R1 |
| Nazwy Morze i Plaża | Bez tłumaczenia w EN i DE | Nazwy własne apartamentów | R1 |
| Tytuł karty przeglądarki | Dopisek „Prototyp” | Prototyp, nie strona produkcyjna | R1 |
| Treść maila | Daty w ISO, „No further questions” przy pustej wiadomości | Tak samo jak w aplikacji (`mail.body`, `mail.noMessage`, `E1-D6`) | R1 |
| Start 375×667 (U27) | Pas 75 px między wierszem zaufania a panelem | To widoczne zdjęcie, zgodnie z `E1-D10` i `E1-D13` | R1 |
| Dolny pasek (U7) | „Start” zaznaczony na slajdach Morze i Plaża oraz w galeriach | Wzorzec hierarchiczny: Morze i Plaża są częścią Startu. Poprawiamy tylko znacznik w menu | R1 |
| Pasek stanu formularza (U36) | Szary przed pierwszą próbą, czerwony po niej | Podpowiedź przed próbą, błąd po próbie | R1 |
| Podgląd zdjęcia (U37) | Na telefonie powiększenie tylko 1,14× | Wynika z proporcji 3:2 na pionowym ekranie | R1 |
| Licznik gości (U43) | Nieaktywny +/- ma ikonę 2,27:1 | WCAG 1.4.11 nie obejmuje nieaktywnych kontrolek | R1 |
| Dokument (U44) | Trzy h1 | Widoczny jest jeden, pozostałe są w ukrytych widokach | R1 |
| `link-btn` i strzałki (U26) | Przy lewej krawędzi na telefonie, na środku na komputerze | Różne konteksty układu | R1 |
| Wiersz w oknie Kontakt (U31) | Hover z promieniem 0 | Wiersz listy na całą szerokość, nie kafelek | R1 |

## Rundy

| Runda | Audytorzy | BLOKER | NIEJASNE | WYGLĄD | DROBNE | Odrzucone | Czysta |
| --- | --- | --- | --- | --- | --- | --- | --- |
