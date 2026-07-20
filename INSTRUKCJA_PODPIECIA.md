## 1. Podłączanie Automatycznych Opinii z Booking.com (przez Apify)

System automatycznie pobiera najnowsze opinie oraz aktualizuje ocenę (np. `9.7`) z Booking.com przy użyciu darmowego konta **Apify**. Nie musisz ręcznie uzupełniać żadnego pliku ani arkusza!

### Krok A: Założenie darmowego konta na Apify i pobranie API Tokena
1. Wejdź na stronę [apify.com](https://apify.com) i załóż darmowe konto (*Sign up*).
2. Po zalogowaniu w prawym górnym rogu kliknij na swoją ikonkę profilu i przejdź do **Console** > **Settings** (Ustawienia).
3. Wybierz zakładkę **Integrations** (lub *API Tokens*).
4. Skopiuj swój **Personal API Token** (długi ciąg znaków).

### Krok B: Dodanie sekretów w repozytorium GitHub
1. Wejdź na stronę swojego repozytorium na GitHubie.
2. Kliknij **Settings** > **Secrets and variables** > **Actions**.
3. Kliknij **New repository secret** i dodaj:
   * **Name:** `APIFY_TOKEN`
   * **Secret:** *Wklej skopiowany Personal API Token z Apify*
4. Kliknij **New repository secret** ponownie i dodaj drugi sekret:
   * **Name:** `BOOKING_URL`
   * **Secret:** *Wklej bezpośredni link do Twojego obiektu na Booking.com* (np. `https://www.booking.com/hotel/pl/twoj-apartament.html`)

---

## 2. Podłączanie Kalendarza z Booking.com (iCal)

System automatycznej synchronizacji działa bezkosztowo (serverless) za pomocą **GitHub Actions** uruchamianego automatycznie co 6 godzin. Pobiera on rezerwacje i aktualizuje kalendarz dostępności Flatpickr na stronie.

### Krok A: Pobranie linków iCal z Booking.com
1. Zaloguj się do swojego panelu **Booking.com Extranet**.
2. Przejdź do zakładki **Kalendarz i ceny** (Calendar & Pricing) > **Synchronizuj kalendarze** (Sync calendars).
3. Wybierz apartament **Morze** i kliknij **Eksportuj kalendarz** (Export calendar).
4. Skopiuj wygenerowany adres URL (link będzie się kończył rozszerzeniem `.ics`).
5. Powtórz czynność dla drugiego apartamentu (**Plaża**) i skopiuj jego oddzielny link `.ics`.

### Krok B: Dodanie linków jako Secrets na GitHubie
1. Na GitHubie w **Settings** > **Secrets and variables** > **Actions** dodaj kolejne dwa sekrety:
   * **Name:** `ICAL_URL_MORZE` (Wklej skopiowany link iCal dla apartamentu Morze)
   * **Name:** `ICAL_URL_PLAZA` (Wklej skopiowany link iCal dla apartamentu Plaża)

---

## 3. Jak uruchomić synchronizację natychmiastowo?

Wszystko działa automatycznie co 6 godzin w tle, ale jeśli chcesz przetestować lub wymusić pobranie danych natychmiast:
1. Wejdź w zakładkę **Actions** na swoim GitHubie.
2. Po lewej stronie kliknij **Sync Booking.com Data (Calendars & Reviews)**.
3. Kliknij przycisk **Run workflow** po prawej stronie.
4. Po około 1-2 minutach GitHub Actions pobierze najnowsze opinie oraz kalendarze i automatycznie odświeży Twoją stronę na żywo!
