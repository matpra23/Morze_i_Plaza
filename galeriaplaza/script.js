// ==================== i18n ====================
const translations = {
  pl: {
    "page.title": "Galeria plaza",
    "brand": "Apartament plaża",
    "back": "‹ Powrót",
    "badge.exceptional": "Wyjątkowy",
    "booking.modal.title": "Zapytanie o Rezerwację",
    "booking.modal.subtitle": "Zarezerwuj bezpośrednio – oszczędź na prowizji!",
    "booking.form.apartment": "Wybierz Apartament",
    "booking.form.optMorze": "Apartament Morze (II piętro, taras)",
    "booking.form.optPlaza": "Apartament Plaża (parter, ogródek)",
    "booking.form.dates": "Termin pobytu",
    "booking.form.guests": "Liczba gości (maks. 4)",
    "booking.form.name": "Imię i Nazwisko",
    "booking.form.email": "Adres E-mail",
    "booking.form.phone": "Numer telefonu",
    "booking.form.message": "Wiadomość (opcjonalnie)",
    "booking.form.submit": "Wyślij zapytanie",
    "booking.btnShort": "Rezerwuj"
  },
  en: {
    "page.title": "Plaza gallery",
    "brand": "Plaza apartment",
    "back": "‹ Back",
    "badge.exceptional": "Exceptional",
    "booking.modal.title": "Booking Inquiry",
    "booking.modal.subtitle": "Book direct – save on commission!",
    "booking.form.apartment": "Select Apartment",
    "booking.form.optMorze": "Morze Apartment (2nd floor, terrace)",
    "booking.form.optPlaza": "Plaza Apartment (ground floor, garden)",
    "booking.form.dates": "Stay dates",
    "booking.form.guests": "Number of guests (max 4)",
    "booking.form.name": "First & Last Name",
    "booking.form.email": "Email Address",
    "booking.form.phone": "Phone Number",
    "booking.form.message": "Message (optional)",
    "booking.form.submit": "Send inquiry",
    "booking.btnShort": "Book"
  }
};

const currentLang = localStorage.getItem("lang") || "pl";

function applyTranslations(lang) {
  document.title = translations[lang]["page.title"];
  
  const brandEl = document.querySelector('.site-header__brand');
  if (brandEl) {
    brandEl.textContent = translations[lang]["brand"];
  }
  
  const backEl = document.querySelector('.back-button');
  if (backEl) {
    backEl.textContent = translations[lang]["back"];
  }

  // Translate components with data-i18n
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    const val = translations[lang]?.[key];
    if (val) el.textContent = val;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  applyTranslations(currentLang);
  
  // ==================== Gallery Code ====================
  const images = document.querySelectorAll('.grid-gallery img');
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('modalImage');
  const modalClose = document.getElementById('modalClose');
  
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  
  let currentIndex = 0; // index aktualnie wyświetlanego zdjęcia
  
  // Funkcja pomocnicza - pokaż zdjęcie o podanym indexie
  function showImage(index) {
    modalImg.src = images[index].src;
  }
  
  // Przechodzenie do poprzedniego zdjęcia
  function showPrev() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    showImage(currentIndex);
  }
  
  // Przechodzenie do następnego zdjęcia
  function showNext() {
    currentIndex = (currentIndex + 1) % images.length;
    showImage(currentIndex);
  }
  
  // Kliknięcie w miniaturkę - otwarcie modala z danym zdjęciem
  images.forEach((img, index) => {
    img.addEventListener('click', () => {
      currentIndex = index;
      showImage(currentIndex);
      modal.classList.add('open');
    });
  });
  
  // Zamknięcie po kliknięciu "×"
  modalClose.addEventListener('click', () => {
    modal.classList.remove('open');
  });
  
  // Zamknięcie po kliknięciu w tło (ale nie w obrazek ani strzałki)
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.classList.remove('open');
    }
  });
  
  // Obsługa przycisków prev/next
  prevBtn.addEventListener('click', showPrev);
  nextBtn.addEventListener('click', showNext);
  
  // Obsługa klawiatury: Esc do zamknięcia, strzałki do przełączania
  document.addEventListener('keydown', (event) => {
    if (!modal.classList.contains('open')) return;
    
    switch (event.key) {
      case 'Escape':
        modal.classList.remove('open');
        break;
      case 'ArrowLeft':
        showPrev();
        break;
      case 'ArrowRight':
        showNext();
        break;
    }
  });

  // ==================== BOOKING MODAL & CALENDAR LOGIC ====================
  const bookingBtns = document.querySelectorAll('.booking-button');
  const bookingModal = document.getElementById('bookingModal');
  const closeBookingBtn = document.getElementById('closeBookingModal');
  const bookingForm = document.getElementById('bookingForm');
  const apartmentSelect = document.getElementById('apartmentSelect');
  const dateRangeInput = document.getElementById('dateRangeInput');

  let fpInstance = null;
  let bookedDates = { morze: [], plaza: [] };

  // Load booked dates
  fetch('../opinie/availability.json')
      .then(response => response.json())
      .then(data => {
          bookedDates = data;
          initFlatpickr();
      })
      .catch(err => {
          console.warn('Could not load availability.json, using empty calendars', err);
          initFlatpickr();
      });

  function initFlatpickr() {
      const selectedApartment = apartmentSelect.value;
      const disabledDates = bookedDates[selectedApartment] || [];

      if (fpInstance) {
          fpInstance.destroy();
      }

      const disabledDateObjects = disabledDates.map(d => {
          const date = new Date(d);
          date.setHours(0, 0, 0, 0);
          return date;
      }).sort((a, b) => a - b);

      fpInstance = flatpickr(dateRangeInput, {
          mode: "range",
          minDate: "today",
          locale: currentLang === "pl" ? "pl" : "default",
          dateFormat: "Y-m-d",
          disable: disabledDateObjects,
          onChange: function(selectedDates, dateStr, instance) {
              if (selectedDates.length === 1) {
                  const start = new Date(selectedDates[0]);
                  start.setHours(0, 0, 0, 0);

                  // Znajdź pierwszą zablokowaną datę po dacie początkowej
                  const nextBlocked = disabledDateObjects.find(d => d >= start);
                  if (nextBlocked) {
                      instance.set('maxDate', nextBlocked);
                  } else {
                      instance.set('maxDate', null);
                  }
              } else {
                  instance.set('maxDate', null);
              }
          }
      });
  }

  // Reinitialize calendar when apartment selection changes
  apartmentSelect.addEventListener('change', initFlatpickr);

  // Open booking modal
  bookingBtns.forEach(btn => {
      btn.addEventListener('click', () => {
          bookingModal.classList.add('active');
          initFlatpickr(); // re-init with correct locale
      });
  });

  // Close booking modal
  if (closeBookingBtn) {
      closeBookingBtn.addEventListener('click', () => {
          bookingModal.classList.remove('active');
      });
  }

  // Close modal when clicking background
  if (bookingModal) {
      bookingModal.addEventListener('click', (e) => {
          if (e.target === bookingModal) {
              bookingModal.classList.remove('active');
          }
      });
  }

  // Handle Form Submission
  if (bookingForm) {
      bookingForm.addEventListener('submit', (e) => {
          e.preventDefault();

          const apartmentVal = apartmentSelect.value;
          const datesVal = dateRangeInput.value;
          const guestsVal = document.getElementById('guestsInput').value;
          const nameVal = document.getElementById('nameInput').value;
          const emailVal = document.getElementById('emailInput').value;
          const phoneVal = document.getElementById('phoneInput').value;
          const messageVal = document.getElementById('messageInput').value;

          // Generate mailto link
          const subject = encodeURIComponent(`Zapytanie o rezerwację: Apartament ${apartmentVal.toUpperCase()}`);
          const body = encodeURIComponent(
              `Dzień dobry,\n\n` +
              `Chciałbym/chciałabym zapytać o rezerwację apartamentu bezpośrednio przez stronę internetową.\n\n` +
              `Szczegóły zapytania:\n` +
              `- Apartament: ${apartmentVal === 'morze' ? 'Morze (taras)' : 'Plaża (ogródek)'}\n` +
              `- Termin pobytu: ${datesVal}\n` +
              `- Liczba gości: ${guestsVal}\n\n` +
              `Dane kontaktowe:\n` +
              `- Imię i Nazwisko: ${nameVal}\n` +
              `- E-mail: ${emailVal}\n` +
              `- Telefon: ${phoneVal}\n\n` +
              `Wiadomość dodatkowa:\n` +
              `${messageVal || 'Brak dodatkowych pytań.'}\n\n` +
              `Pozdrawiam,\n` +
              `${nameVal}`
          );

          window.location.href = `mailto:morzeiplaza@gmail.com?subject=${subject}&body=${body}`;
          
          // Close modal
          bookingModal.classList.remove('active');
      });
  }
});
