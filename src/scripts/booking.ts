import { contact } from '../data/contact';
import { toIsoDay } from '../lib/booking-dates';
import { dateIssues, isPhoneComplete, isRangeBusy, nextDay } from '../lib/booking-form';
import { apartmentOf, type Apartment } from '../lib/route';
import { $, $$ } from './dom';
import { currentRoute } from './router';
import { apartments, t } from './text';

type Field = HTMLInputElement | HTMLTextAreaElement;

const form = $<HTMLFormElement>('#booking-form');
const checkIn = $<HTMLInputElement>('#f-in');
const checkOut = $<HTMLInputElement>('#f-out');
const name = $<HTMLInputElement>('#f-name');
const email = $<HTMLInputElement>('#f-email');
const phone = $<HTMLInputElement>('#f-phone');
const message = $<HTMLTextAreaElement>('#f-msg');
const radios = $$<HTMLInputElement>('input[name="apartment"]', form);

// Zajęte noce z kalendarza Booking.com wstawione do strony przy buildzie (opinie/availability.json).
const booked: Partial<Record<string, ReadonlySet<string>>> = Object.fromEntries(
  Object.entries(JSON.parse($('#availability').textContent) as Record<string, string[]>).map(
    ([id, nights]) => [id, new Set(nights)],
  ),
);

let guests = 2;
let tried = false;
let done = false;

/** Po wysłaniu formularz zaczyna od nowa przy kolejnym otwarciu okna. */
export const isBookingDone = () => done;

const selectedApartment = () => radios.find((radio) => radio.checked)?.value ?? '';

export function prepareBooking() {
  if (done) resetBooking();
  const route = currentRoute();
  const context = route && apartmentOf(route);
  if (context) $<HTMLInputElement>(`#apt-${context}`).checked = true;
  checkIn.min = toIsoDay(new Date());
  checkOut.min = nextDay(checkIn.value || checkIn.min);
  validate();
}

/** Braki w formularzu jako pary: nazwa do komunikatu i pole do fokusu. */
function problems(): [string, Field][] {
  const need: [string, Field][] = [];
  if (!selectedApartment()) need.push([t('f.apt'), $<HTMLInputElement>('#apt-morze')]);
  if (!checkIn.value) need.push([t('f.in'), checkIn]);
  if (!checkOut.value) need.push([t('f.out'), checkOut]);
  if (!name.value.trim()) need.push([t('f.name'), name]);
  if (!email.value.trim()) need.push([t('f.email'), email]);
  else if (!email.validity.valid) need.push([t('f.emailBad'), email]);
  if (!phone.value.trim()) need.push([t('f.phone'), phone]);
  else if (!isPhoneComplete(phone.value)) need.push([t('f.phoneBad'), phone]);
  return need;
}

function validate() {
  const need = problems();
  const { past, reversed } = dateIssues(checkIn.value, checkOut.value, checkIn.min);
  const busy = !reversed && isRangeBusy(booked[selectedApartment()], checkIn.value, checkOut.value);
  const datesMessage = [
    past && t('p.datesPast'),
    reversed && t('p.datesOrder'),
    busy && t('p.busy'),
  ]
    .filter(Boolean)
    .join(' ');
  // Komunikat dat stoi przy polach, często poza widokiem, więc stopka przy przycisku tylko na niego wskazuje.
  const why = $('#booking-why');
  why.innerHTML = [
    need.length > 0 &&
      t('p.need', { list: need.map(([label]) => `<span class="nb">${label}</span>`).join(', ') }),
    datesMessage && t('p.fixDates'),
  ]
    .filter(Boolean)
    .join(' ');
  why.classList.toggle('why--hint', !tried);
  const datesWhy = $('#booking-dates-why');
  // aria-live: przepisujemy tylko przy zmianie, inaczej czytnik powtarza komunikat przy każdym znaku w innych polach.
  if (datesWhy.dataset['msg'] !== datesMessage) {
    datesWhy.dataset['msg'] = datesMessage;
    datesWhy.innerHTML = datesMessage;
  }
  const invalidIn = busy || past;
  const invalidOut = busy || reversed;
  const flagged = new Set<string>(tried ? need.map(([, field]) => field.name) : []);
  if (invalidIn) flagged.add(checkIn.name);
  if (invalidOut) flagged.add(checkOut.name);
  for (const field of $$<Field>('input, textarea', form)) {
    if (!field.name) continue;
    if (flagged.has(field.name)) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }
  $('#booking-submit').setAttribute(
    'aria-disabled',
    String(need.length > 0 || busy || past || reversed),
  );
  const dateFields: [string, Field][] = [];
  if (invalidIn) dateFields.push(['', checkIn]);
  if (reversed) dateFields.push(['', checkOut]);
  return [...dateFields, ...need];
}

function setGuests(count: number) {
  guests = Math.min(4, Math.max(1, count));
  $<HTMLOutputElement>('#f-guests').value = String(guests);
  $<HTMLButtonElement>('[data-step="-1"]').disabled = guests === 1;
  $<HTMLButtonElement>('[data-step="1"]').disabled = guests === 4;
}

function resetBooking() {
  form.reset();
  setGuests(2);
  tried = false;
  done = false;
  form.hidden = false;
  $('#booking-done').hidden = true;
  $('#booking-title').textContent = t('booking.modal.title');
  $('#booking-submit').hidden = false;
  $('#booking-close').hidden = true;
}

function submit() {
  tried = true;
  const need = validate();
  const first = need[0];
  if (first) {
    first[1].focus();
    // Fokus pokazuje samo pole daty; komunikat stoi pod nim i bez tego bywa zasłonięty stopką.
    if (!first[0]) $('#booking-dates-why').scrollIntoView({ block: 'nearest' });
    return;
  }
  const vars = {
    apt: apartments[selectedApartment() as Apartment].name,
    checkIn: checkIn.value,
    checkOut: checkOut.value,
    guests: String(guests),
    name: name.value.trim(),
    email: email.value.trim(),
    phone: phone.value.trim(),
    message: message.value.trim() || t('mail.noMessage'),
  };
  const subject = encodeURIComponent(t('mail.subject', vars));
  const body = encodeURIComponent(t('mail.body', vars));
  const href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
  $<HTMLAnchorElement>('#booking-mail').href = href;
  location.href = href;
  done = true;
  form.hidden = true;
  $('#booking-submit').hidden = true;
  $('#booking-why').textContent = '';
  $('#booking-title').textContent = t('p.doneTitle');
  $('#booking-done').hidden = false;
  $('#booking-close').hidden = false;
  $('#booking-close').focus();
}

export function initBooking() {
  form.addEventListener('input', validate);
  form.addEventListener('change', (event) => {
    if (event.target === checkIn && checkIn.value) checkOut.min = nextDay(checkIn.value);
    validate();
  });
  form.addEventListener('click', (event) => {
    const step =
      event.target instanceof Element ? event.target.closest<HTMLElement>('[data-step]') : null;
    if (step) setGuests(guests + Number(step.dataset['step']));
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submit();
  });
  setGuests(2);
}
