document.addEventListener('DOMContentLoaded', () => {
    // ==================== i18n ====================
    const translations = {
        pl: {
            "page.title": "Opinie gości",
            "back": "‹ Powrót",
            "header": "Co mówią nasi goście",
            "text": "Najnowsze opinie",
            "reviews.basedOn": "Na podstawie opinii z Booking.com",
            "reviews.loading": "Ładowanie opinii...",
            "reviews.noReviews": "Brak opinii do wyświetlenia.",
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
            "home.buttons.bookDirect": "Rezerwuj bezpośrednio"
        },
        en: {
            "page.title": "Guest reviews",
            "back": "‹ Back",
            "header": "What our guests say",
            "text": "Latest reviews",
            "reviews.basedOn": "Based on Booking.com reviews",
            "reviews.loading": "Loading reviews...",
            "reviews.noReviews": "No reviews to display.",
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
            "home.buttons.bookDirect": "Book direct"
        }
    };

    const currentLang = localStorage.getItem("lang") || "pl";

    function applyTranslations(lang) {
        document.title = translations[lang]["page.title"];
        
        const backEl = document.querySelector('.back-link');
        if (backEl) {
            backEl.textContent = translations[lang]["back"];
        }
        
        const headerEl = document.querySelector('.info-container .header');
        if (headerEl) {
            headerEl.textContent = translations[lang]["header"];
        }
        
        const textEl = document.querySelector('.info-container .text');
        if (textEl) {
            textEl.textContent = translations[lang]["text"];
        }

        // Translate components with data-i18n
        document.querySelectorAll("[data-i18n]").forEach(el => {
            const key = el.getAttribute("data-i18n");
            const val = translations[lang]?.[key];
            if (val) el.textContent = val;
        });
    }

    applyTranslations(currentLang);

    // ==================== REVIEWS LOADING (Google Sheets / JSON Fallback) ====================
    const reviewsContainer = document.getElementById('reviewsContainer');
    const reviewsScoreVal = document.getElementById('reviewsScoreVal');

    // CONFIGURATION: Set your Google Sheet Spreadsheet ID here to load live reviews!
    // Example: const googleSheetId = "1aBcDeFgHiJkLmNoPqRsTuVwXyZ1234567890";
    const googleSheetId = ""; 

    let reviewsUrl = 'opinie.json';
    if (googleSheetId) {
        reviewsUrl = `https://docs.google.com/spreadsheets/d/${googleSheetId}/gviz/tq?tqx=out:json`;
    }

    fetch(reviewsUrl)
        .then(response => response.text())
        .then(text => {
            let rating = "9.7";
            let reviewsList = [];

            if (googleSheetId && text.startsWith('/* O_o */')) {
                // Parse Google Sheets JSONP format
                const jsonText = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
                const data = JSON.parse(jsonText);
                const rows = data.table.rows || [];
                let totalScore = 0;
                let validScores = 0;

                rows.forEach(row => {
                    const c = row.c || [];
                    const author = c[0]?.v || "Gość";
                    const country = c[1]?.v || "PL";
                    const date = c[2]?.v || "";
                    const score = c[3]?.v || "10";
                    const title = c[4]?.v || "";
                    const comment = c[5]?.v || "";
                    const source = c[6]?.v || "Booking.com";

                    reviewsList.push({
                        author, country, date, score: score.toString(), title, comment, source
                    });

                    const numScore = parseFloat(score);
                    if (!isNaN(numScore)) {
                        totalScore += numScore;
                        validScores++;
                    }
                });

                if (validScores > 0) {
                    rating = (totalScore / validScores).toFixed(1);
                }
            } else {
                // Parse local opinie.json
                const data = JSON.parse(text);
                rating = data.rating || "9.7";
                reviewsList = data.reviews || [];
            }

            // Update rating badge
            if (reviewsScoreVal) reviewsScoreVal.textContent = rating;

            // Render reviews
            renderReviews(reviewsList);
        })
        .catch(err => {
            console.error('Error loading reviews, falling back to local file', err);
            if (googleSheetId) {
                fetch('opinie.json')
                    .then(res => res.json())
                    .then(data => {
                        if (reviewsScoreVal) reviewsScoreVal.textContent = data.rating || "9.7";
                        renderReviews(data.reviews || []);
                    })
                    .catch(err => showError());
            } else {
                showError();
            }
        });

    function parseDateToTimestamp(dateStr) {
        if (!dateStr) return 0;
        const parsed = Date.parse(dateStr);
        if (!isNaN(parsed)) return parsed;

        const monthMap = {
            'stycze': 1, 'jan': 1,
            'luty': 2, 'feb': 2,
            'marze': 3, 'mar': 3,
            'kwiet': 4, 'apr': 4,
            'maj': 5, 'may': 5,
            'czerwiec': 6, 'czerw': 6, 'jun': 6,
            'lipiec': 7, 'lip': 7, 'jul': 7,
            'sierp': 8, 'aug': 8,
            'wrze': 9, 'sep': 9,
            'paź': 10, 'paz': 10, 'oct': 10,
            'list': 11, 'nov': 11,
            'grud': 12, 'dec': 12
        };

        const str = dateStr.toLowerCase();
        const yearMatch = str.match(/\b(20\d\d)\b/);
        const year = yearMatch ? parseInt(yearMatch[1], 10) : 2025;

        let month = 1;
        for (const key in monthMap) {
            if (str.includes(key)) {
                month = monthMap[key];
                break;
            }
        }

        return new Date(year, month - 1, 1).getTime();
    }

    function renderReviews(reviews) {
        if (!reviewsContainer) return;
        reviewsContainer.innerHTML = '';

        if (reviews.length === 0) {
            reviewsContainer.innerHTML = `<div class="loading-reviews" data-i18n="reviews.noReviews">${translations[currentLang]["reviews.noReviews"]}</div>`;
            return;
        }

        // Sort newest first
        const sortedReviews = [...reviews].sort((a, b) => parseDateToTimestamp(b.date) - parseDateToTimestamp(a.date));

        sortedReviews.forEach(r => {
            const card = document.createElement('div');
            card.className = 'review-card';
            card.innerHTML = `
                <div class="review-card__header">
                    <div class="review-card__meta">
                        <span class="review-card__author">${escapeHtml(r.author)}</span>
                        <div class="review-card__info">
                            <span class="review-card__country">${escapeHtml(r.country || 'PL')}</span>
                            <span class="review-card__date">${escapeHtml(r.date)}</span>
                        </div>
                    </div>
                    <div class="review-card__score">${r.score}</div>
                </div>
                <h4 class="review-card__title">${escapeHtml(r.title)}</h4>
                ${r.comment ? `<p class="review-card__comment">${escapeHtml(r.comment)}</p>` : ''}
                <div class="review-card__source">${escapeHtml(r.source || 'Booking.com')}</div>
            `;
            reviewsContainer.appendChild(card);
        });
    }

    function showError() {
        if (reviewsContainer) {
            reviewsContainer.innerHTML = `<div class="loading-reviews" style="color: #ff4d4d;">Nie udało się załadować opinii. Spróbuj odświeżyć stronę.</div>`;
        }
    }

    function escapeHtml(str) {
        if (!str) return '';
        return str.toString()
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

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
    fetch('availability.json')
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

    // Back button functionality (standard override)
    const backLinkEl = document.querySelector('.back-link');
    if (backLinkEl) {
        backLinkEl.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = '../index.html'; // Go back directly to index since we reorganized
        });
    }
});
