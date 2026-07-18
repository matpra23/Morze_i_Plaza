# Instrukcja Podłączenia Opinii i Kalendarzy Rezerwacji

Niniejszy dokument opisuje krok po kroku, jak uruchomić dynamiczne wczytywanie opinii z darmowego Arkusza Google oraz zautomatyzować synchronizację kalendarzy dostępności bezpośrednio z portalu Booking.com.

---

## 1. Podłączanie Opinii z Google Sheets (Arkusza Google)

Wdrożony system opinii automatycznie wczytuje dane tekstowe z Arkusza Google, eliminując potrzebę robienia i dodawania zrzutów ekranu. 

### Krok A: Przygotowanie Arkusza Google
1. Zaloguj się na swoje konto Google i utwórz nowy **Arkusz Google** (Google Sheets).
2. Wpisz nagłówki kolumn w pierwszym wierszu (wiersz nr 1). Kolejność kolumn musi wyglądać następująco:
   * **Kolumna A (1):** Autor opinii (np. `Jan Kowalski`)
   * **Kolumna B (2):** Kod kraju (np. `PL`, `DE`, `GB`)
   * **Kolumna C (3):** Data pobytu (np. `lipiec 2026` / `July 2026`)
   * **Kolumna D (4):** Ocena pobytu w skali 1-10 (np. `10`, `9.5`)
   * **Kolumna E (5):** Tytuł opinii (np. `Super widok i czysto!`)
   * **Kolumna F (6):** Treść komentarza (np. `Bardzo udany urlop, apartament świetnie wyposażony. Blisko do plaży.`)
   * **Kolumna G (7):** Źródło opinii (np. `Booking.com`, `Google`)
3. Uzupełnij arkusz swoimi pierwszymi opiniami (od wiersza nr 2).

### Krok B: Udostępnienie i Publikacja Arkusza
Aby strona internetowa mogła odczytać dane z arkusza bez logowania, musisz go opublikować w Internecie:
1. W prawym górnym rogu kliknij przycisk **Udostępnij** (Share).
2. Zmień dostęp ogólny z *Ograniczony* na **Każdy użytkownik mający link** (kod roli ustaw na *Przeglądający* / Viewer). Kliknij *Gotowe*.
3. W menu u góry kliknij **Plik** > **Udostępnij** > **Opublikuj w internecie** (File > Share > Publish to web).
4. Kliknij niebieski przycisk **Opublikuj** (Publish) i potwierdź przyciskiem *OK*. Zamknij okno publikacji.

### Krok C: Pobranie ID Arkusza i wklejenie do kodu
1. Spójrz na pasek adresu w przeglądarce. Twój link do arkusza wygląda mniej więcej tak:
   `https://docs.google.com/spreadsheets/d/1A2B3C4D5E6F7G8H9I0J_klmNoPqRsTuVwXyZ/edit#gid=0`
2. Skopiuj długi ciąg znaków znajdujący się pomiędzy `/d/` a `/edit` (w powyższym przykładzie to `1A2B3C4D5E6F7G8H9I0J_klmNoPqRsTuVwXyZ`). To jest Twoje **Google Sheet ID**.
3. Otwórz plik [opinie/script.js](file:///Users/mateuszpraski/Documents/code/Morze_i_Plaza/opinie/script.js).
4. Na samej górze sekcji wczytywania (około 84. linijki) znajdź zmienną `googleSheetId` i wklej skopiowany identyfikator w cudzysłów:
   ```javascript
   const googleSheetId = "1A2B3C4D5E6F7G8H9I0J_klmNoPqRsTuVwXyZ";
   ```
5. Zapisz plik i wyślij zmiany na GitHub. Strona automatycznie zacznie wczytywać opinie bezpośrednio z Twojego arkusza na żywo!

---

## 2. Podłączanie Kalendarza z Booking.com (iCal)

System automatycznej synchronizacji działa bezkosztowo (serverless) za pomocą **GitHub Actions** uruchamianego automatycznie co 2 godziny. Pobiera on rezerwacje i aktualizuje kalendarz dostępności Flatpickr na stronie.

### Krok A: Pobranie linków iCal z Booking.com
1. Zaloguj się do swojego panelu **Booking.com Extranet**.
2. Przejdź do zakładki **Kalendarz i ceny** (Calendar & Pricing) > **Synchronizuj kalendarze** (Sync calendars).
3. Wybierz apartament **Morze** i kliknij **Eksportuj kalendarz** (Export calendar).
4. Skopiuj wygenerowany adres URL (link będzie się kończył rozszerzeniem `.ics`).
5. Powtórz czynność dla drugiego apartamentu (**Plaża**) i skopiuj jego oddzielny link `.ics`.

### Krok B: Dodanie linków jako Secrets na GitHubie
Aby Twoje prywatne linki iCal z Booking.com nie były widoczne publicznie w kodzie strony, zapiszemy je jako zaszyfrowane sekrety repozytorium:
1. Wejdź na stronę swojego projektu na GitHubie.
2. Kliknij zakładkę **Settings** (Ustawienia) w górnym menu repozytorium.
3. W lewej kolumnie przejdź do sekcji **Secrets and variables** > **Actions**.
4. Kliknij zielony przycisk **New repository secret** (Nowy sekret repozytorium).
5. Dodaj pierwszy sekret:
   * **Name:** `ICAL_URL_MORZE`
   * **Secret:** *Wklej skopiowany link iCal dla apartamentu Morze*
   * Kliknij *Add secret*.
6. Dodaj drugi sekret:
   * **Name:** `ICAL_URL_PLAZA`
   * **Secret:** *Wklej skopiowany link iCal dla apartamentu Plaża*
   * Kliknij *Add secret*.

### Krok C: Jak działa automatyczna synchronizacja?
* W katalogu `.github/workflows/sync-calendar.yml` znajduje się gotowa konfiguracja dla GitHub Actions.
* GitHub będzie uruchamiał ten proces automatycznie w tle co 2 godziny.
* Możesz też uruchomić synchronizację natychmiastowo ręcznie:
  1. Wejdź w zakładkę **Actions** w swoim repozytorium na GitHubie.
  2. W lewej kolumnie kliknij **Sync Booking.com Calendars**.
  3. Kliknij rozwijane menu **Run workflow** po prawej stronie i naciśnij zielony przycisk.
* Skrypt pobierze daty z Booking.com, wyliczy zajęte dni i zapisze je do pliku `opinie/availability.json`, a następnie samoczynnie wrzuci zmiany do Twojego kodu na GitHubie. Użytkownik wchodzący na Twoją stronę natychmiast zobaczy zablokowane szare daty w kalendarzu Flatpickr!
