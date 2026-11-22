// Klika prototyp jak użytkownik na telefonie i sprawdza każde przejście.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  BASE,
  day,
  finish,
  launchBrowser,
  lum,
  mockAvailability,
  ok,
  shotPath,
  unmockAvailability,
} from './helpers.mjs';
const shot = (p, n) => p.screenshot({ path: shotPath(`proto-${n}.png`) });
// Przewija się widok albo treść okna, nie document, więc nadmiar szerokości mierzymy tam.
const xo = (p) =>
  p.evaluate(() =>
    [...document.querySelectorAll('.view:not([hidden]), dialog[open] .sheet__body')]
      .map((e) => e.scrollWidth - e.clientWidth)
      .reduce((a, b) => Math.max(a, b), 0),
  );

const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const rgb = (css) =>
  css
    .match(/[\d.]+/g)
    .slice(0, 3)
    .map(Number);
async function swipe(p, sel, dx) {
  await p.evaluate(
    ([sel, dx]) => {
      const el = document.querySelector(sel);
      const mk = (x) => new Touch({ identifier: 1, target: el, clientX: x, clientY: 300 });
      el.dispatchEvent(
        new TouchEvent('touchstart', {
          touches: [mk(200)],
          changedTouches: [mk(200)],
          bubbles: true,
        }),
      );
      el.dispatchEvent(
        new TouchEvent('touchend', { touches: [], changedTouches: [mk(200 + dx)], bubbles: true }),
      );
    },
    [sel, dx],
  );
}

const b = await launchBrowser();
const p = await b.newPage({
  viewport: { width: 375, height: 667 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const errors = [];
const urls = [];
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
p.on('pageerror', (e) => errors.push(e.message));
p.on('request', (r) => urls.push(r.url()));
// Kalendarz z fikstury: prawdziwy availability.json ma dziś zajęte wszystkie dni (E0-D3).
await mockAvailability(p, { morze: [], plaza: [day(20), day(21)] });

await p.goto(BASE, { waitUntil: 'networkidle' });
await shot(p, '01-start');
ok(
  (await p.locator('.tab[data-tab="start"][aria-current="page"]').count()) === 1,
  'start: zakładka Start aktywna',
);
ok(!urls.some((u) => u.includes('leaflet')), 'start: Leaflet nie ładuje się na starcie');
ok(
  (await p.evaluate(() => document.documentElement.scrollWidth)) <= 375,
  'start: brak przewijania w bok',
);
ok((await p.textContent('.trust')).includes('46'), 'start: liczba opinii z danych');

await p.tap('a.apt-card[href="#morze"]');
await p.waitForTimeout(400);
ok((await p.evaluate(() => location.hash)) === '#morze', 'karta Morze -> #morze');
await shot(p, '02-morze');
await p.tap('.slide[data-slide="morze"] .seg__btn--beach');
await p.waitForTimeout(400);
ok((await p.evaluate(() => location.hash)) === '#plaza', 'przełącznik Plaża -> #plaza');
await swipe(p, '.stage', 120);
await p.waitForTimeout(400);
ok((await p.evaluate(() => location.hash)) === '#morze', 'przesunięcie w prawo -> #morze');

await p.tap('.slide[data-slide="morze"] a.btn--sea');
await p.waitForTimeout(300);
ok((await p.evaluate(() => location.hash)) === '#galeria-morze', 'Zobacz zdjęcia -> galeria');
ok((await p.locator('#g-list .photo').count()) === 10, 'galeria: 10 zdjęć');
await shot(p, '03-galeria');
await p.tap('#g-list .photo >> nth=0');
ok((await p.locator('#dlg-photo[open]').count()) === 1, 'zdjęcie: podgląd otwarty');
await p.tap('#lb-next');
ok((await p.textContent('#lb-cap')).startsWith('2 / 10'), 'podgląd: Następne -> 2 / 10');
await shot(p, '04-podglad');
await p.tap('#dlg-photo [data-close]');
await p.tap('[data-view="galeria"] .subbar__back');
await p.waitForTimeout(400);
ok((await p.evaluate(() => location.hash)) === '#morze', 'Wróć z galerii -> #morze');
await p.tap('.slide[data-slide="morze"] .back-pill');
await p.waitForTimeout(400);
ok(['#start', ''].includes(await p.evaluate(() => location.hash)), 'Wróć ze slajdu -> start');

await p.tap('.tab[data-tab="opinie"]');
await p.waitForTimeout(200);
ok((await p.locator('#rv-list .rv').count()) === 46, 'opinie: 46 opinii');
ok(
  (await p.locator('.tab[data-tab="opinie"][aria-current="page"]').count()) === 1,
  'opinie: zakładka aktywna',
);
await shot(p, '05-opinie');

await p.tap('.tab[data-open="dlg-contact"]');
await p.waitForTimeout(300);
ok((await p.locator('#dlg-contact[open]').count()) === 1, 'Kontakt: arkusz otwarty');
await shot(p, '06-kontakt');
await p.tap('#dlg-contact .sheet__foot [data-close]');

await p.tap('.tab[data-open="dlg-map"]');
await p.waitForSelector('.pin--plaza', { timeout: 10000 }).catch(() => {});
ok(
  (await p.locator('.pin--plaza').count()) === 1,
  'Mapa: Leaflet dociągnięty po otwarciu, pinezki są',
);
await p.waitForTimeout(1200);
await shot(p, '07-mapa');
await p.tap('.pin--plaza');
await p.waitForTimeout(400);
ok(
  (await p.evaluate(() => location.hash)) === '#plaza' &&
    (await p.locator('#dlg-map[open]').count()) === 0,
  'pinezka Plaża -> zamyka mapę i #plaza',
);

await p.tap('.tab--book');
await p.waitForTimeout(300);
ok(await p.isChecked('#apt-plaza'), 'Rezerwuj ze slajdu Plaża -> Plaża zaznaczona');
await p.tap('#booking-submit', { force: true }); // aria-disabled nie blokuje dotyku, Playwright tak
ok(
  (await p.textContent('#booking-why')).startsWith('Uzupełnij: datę przyjazdu'),
  'puste wysłanie -> powód i fokus',
);
ok(
  (await p.evaluate(() => document.activeElement.id)) === 'f-in',
  'fokus na pierwszym brakującym polu',
);
const red = await p.evaluate(() => {
  const n = document.querySelector('#f-name');
  return [n.getAttribute('aria-invalid'), getComputedStyle(n).borderTopColor];
});
ok(
  red[0] === 'true' && red[1] === 'rgb(180, 35, 24)',
  `puste wysłanie -> puste pole ma aria-invalid i czerwoną ramkę (${red})`,
);
await shot(p, '08-rezerwacja-pusta');
await p.fill('#f-in', day(10));
await p.fill('#f-out', day(14));
await p.tap('[data-step="1"]');
await p.fill('#f-name', 'Jan Testowy');
await p.fill('#f-email', 'jan@example.com');
await p.fill('#f-phone', '600 100 200');
ok(
  (await p.getAttribute('#booking-submit', 'aria-disabled')) === 'false',
  'komplet danych -> przycisk aktywny',
);
ok((await p.textContent('#f-guests')) === '3', 'liczba gości: + daje 3');
const setDates = async (a, z) => {
  await p.fill('#f-out', '');
  await p.fill('#f-in', day(a));
  await p.fill('#f-out', day(z));
};
await setDates(19, 21);
ok(
  (await p.textContent('#booking-dates-why')).includes('zajęty') &&
    (await p.getAttribute('#booking-submit', 'aria-disabled')) === 'true',
  'zajęte noce z kalendarza -> komunikat i blokada wysyłki',
);
await shot(p, '08b-rezerwacja-zajete');
await p.setViewportSize({ width: 320, height: 568 });
await p.evaluate(() => {
  const s = document.querySelector('#dlg-booking .sheet__body');
  s.scrollTop = s.scrollHeight;
});
await p.tap('#booking-submit', { force: true });
await p.waitForTimeout(300);
const vis = await p.evaluate(() =>
  [
    document.querySelector('#booking-dates-why').getBoundingClientRect().bottom,
    document.querySelector('#dlg-booking .sheet__foot').getBoundingClientRect().top,
  ].map(Math.round),
);
ok(
  vis[0] <= vis[1] && (await p.evaluate(() => document.activeElement.id)) === 'f-in',
  `320 px: wysłanie przy zajętych nocach -> fokus na przyjeździe, cały komunikat nad stopką (U59): dół ${vis[0]}, stopka ${vis[1]}`,
);
await p.setViewportSize({ width: 375, height: 667 });
await setDates(18, 20);
ok(
  (await p.getAttribute('#booking-submit', 'aria-disabled')) === 'false',
  'wyjazd w dniu przyjazdu kolejnego gościa -> wolne',
);
await setDates(22, 24);
ok(
  (await p.getAttribute('#booking-submit', 'aria-disabled')) === 'false',
  'przyjazd zaraz po zajętych nocach -> wolne',
);
await p.fill('#f-in', day(26));
ok(
  (await p.inputValue('#f-out')) === day(24) &&
    (await p.textContent('#booking-dates-why')).includes('Wyjazd musi być po przyjeździe') &&
    (await p.getAttribute('#f-out', 'aria-invalid')) === 'true',
  'przyjazd przesunięty za wyjazd -> wyjazd zostaje, komunikat o kolejności (U60)',
);
await setDates(22, 24);
await p.evaluate(() => {
  document.querySelector('#dlg-booking .sheet__body').scrollTop = 340;
});
await p.tap('#booking-submit');
await p.waitForSelector('#booking-done:not([hidden])', { timeout: 3000 }).catch(() => {});
ok(
  (await p.locator('#booking-done:not([hidden])').count()) === 1,
  'wysłanie -> ekran „Wiadomość gotowa”',
);
const mail = decodeURIComponent(await p.getAttribute('#booking-mail', 'href'));
ok(
  mail.startsWith(
    'mailto:morzeiplaza@gmail.com?subject=Zapytanie o rezerwację: Apartament Plaża&body=',
  ) &&
    mail.includes('- Przyjazd: ' + day(22)) &&
    mail.includes('- Liczba gości: 3') &&
    mail.includes('Brak dodatkowych pytań.'),
  'mailto: temat i treść jak w BookingModal',
);
await shot(p, '09-rezerwacja-gotowe');
await p.tap('#booking-close');
await p.tap('.tab--book');
await p.waitForTimeout(300);
ok(
  (await p.evaluate(() => document.querySelector('#dlg-booking .sheet__body').scrollTop)) === 0 &&
    (await p.inputValue('#f-in')) === '',
  'ponowne otwarcie po wysłaniu -> pusty formularz od góry (U58)',
);
await p.keyboard.press('Escape');

await p.setViewportSize({ width: 320, height: 568 });
await p.goto(BASE + '#start', { waitUntil: 'networkidle' });
await p.waitForTimeout(500);
ok(
  (await p.evaluate(() => document.documentElement.scrollWidth)) <= 320,
  '320 px: brak przewijania w bok',
);
await shot(p, '10-start-320');
await p.goto(BASE + '#plaza', { waitUntil: 'networkidle' });
await p.waitForTimeout(500);
await shot(p, '11-plaza-320');

const small = await p.evaluate(() =>
  [
    ...document.querySelectorAll(
      '.slide[data-slide="plaza"] a, .slide[data-slide="plaza"] button, .tabbar a, .tabbar button, .top a, .top button',
    ),
  ]
    .filter((el) => el.checkVisibility()) // menu komputerowe jest na telefonie ukryte
    .map((el) => ({
      t: el.textContent.trim().slice(0, 20),
      h: Math.round(el.getBoundingClientRect().height),
      w: Math.round(el.getBoundingClientRect().width),
    }))
    .filter((r) => r.h < 44 || r.w < 44),
);
ok(small.length === 0, `cele dotyku >= 44 px${small.length ? ': ' + JSON.stringify(small) : ''}`);

// Header jako pływająca karta (E1-T19): nic nie chowa się pod nią, menu działa.
const under = await p.evaluate(() => {
  const bottom = document.querySelector('.top').getBoundingClientRect().bottom;
  return (
    document.querySelector('.slide[data-slide="plaza"] .back-pill').getBoundingClientRect().top -
    bottom
  );
});
ok(under >= 8, `„Wróć” pod headerem, nie za nim (odstęp ${Math.round(under)} px)`);
await p.tap('.top__menu');
await p.waitForTimeout(250);
ok(
  (await p.locator('.topnav').isVisible()) &&
    (await p.getAttribute('.top__menu', 'aria-expanded')) === 'true',
  'przycisk menu otwiera menu w karcie',
);
const smallMenu = await p.evaluate(() =>
  [...document.querySelectorAll('.topnav a, .topnav button')]
    .map((el) => ({
      t: el.textContent.trim().slice(0, 20),
      h: Math.round(el.getBoundingClientRect().height),
      w: Math.round(el.getBoundingClientRect().width),
    }))
    .filter((r) => r.h < 44 || r.w < 44),
);
ok(
  smallMenu.length === 0,
  `menu: cele dotyku >= 44 px${smallMenu.length ? ': ' + JSON.stringify(smallMenu) : ''}`,
);
await shot(p, '12-menu-320');
await p.tap('.topnav__link[data-tab="opinie"]');
await p.waitForTimeout(300);
ok(
  (await p.evaluate(() => location.hash)) === '#opinie' && (await p.locator('.topnav').isHidden()),
  'menu: Opinie -> #opinie i menu się zamyka',
);
await p.tap('.top__menu');
await p.keyboard.press('Escape');
ok(
  (await p.locator('.topnav').isHidden()) &&
    (await p.evaluate(() => document.activeElement.classList.contains('top__menu'))),
  'Escape zamyka menu i wraca na przycisk',
);

// EN i DE (E1-T21): adresy /en/ i /de/, bez polskich tekstów i bez pustych kluczy.
await p.setViewportSize({ width: 375, height: 667 });
for (const [lang, back] of [
  ['en', 'Back'],
  ['de', 'Zurück'],
]) {
  await p.goto(BASE + lang + '/#plaza', { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  const info = await p.evaluate(() => ({
    lang: document.documentElement.lang,
    html: document.body.innerHTML,
    text: document.body.textContent,
    back: document.querySelector('.slide[data-slide="plaza"] .back-pill').textContent.trim(),
  }));
  const pl = [
    'Wróć',
    'Rezerwuj',
    'Zadzwoń',
    'Wyposażenie',
    'Opinie',
    'Przyjazd',
    'Uzupełnij',
    'zdjęć',
    'Zamknij',
    'Mapa',
  ].filter((w) => info.text.includes(w));
  ok(
    info.lang === lang && !info.html.includes('{{') && info.back === back && pl.length === 0,
    `${lang.toUpperCase()}: lang, przetłumaczone teksty${pl.length ? ', zostały: ' + pl.join(', ') : ''}`,
  );
  ok(
    (await p.evaluate(() => document.documentElement.scrollWidth)) <= 375,
    `${lang.toUpperCase()}: brak przewijania w bok`,
  );
  await shot(p, `13-${lang}-plaza`);
}
ok((await p.textContent('.tab__badge')) === '9,6', 'DE: ocena z przecinkiem');
await p.tap('.top__menu');
await p.waitForTimeout(200);
await Promise.all([
  p.waitForURL((u) => u.pathname === '/en/', { waitUntil: 'networkidle' }),
  p.tap('.lang a[lang="en"]'),
]);
ok(
  (await p.evaluate(() => location.pathname + location.hash)) === '/en/#plaza',
  'przełącznik DE -> EN zostaje na #plaza',
);
ok(
  (await p.textContent('.tab__badge')) === '9.6' &&
    (await p.getAttribute('.lang a[lang="en"]', 'aria-current')) === 'true',
  'EN: ocena z kropką, EN zaznaczone',
);
await p.goto(BASE + 'en/#start', { waitUntil: 'networkidle' });
await p.waitForTimeout(300);
await shot(p, '14-en-start');

// Opinie (E1-T24, U1, U17): karty mieszczą się w kolumnie, data jest cała, etykieta Bookingu stoi w nagłówku.
for (const [w, h] of [
  [320, 568],
  [375, 667],
]) {
  await p.setViewportSize({ width: w, height: h });
  for (const [lang, prefix] of [
    ['PL', ''],
    ['EN', 'en/'],
    ['DE', 'de/'],
  ]) {
    await p.goto(BASE + prefix + '#opinie', { waitUntil: 'networkidle' });
    await p.waitForTimeout(300);
    const rv = await p.evaluate(() => {
      const cards = [...document.querySelectorAll('#rv-list .rv')];
      const r = (e) => e.getBoundingClientRect();
      const labels = Object.entries(JSON.parse(document.querySelector('#i18n').textContent))
        .filter(([k]) => k.startsWith('reviews.label.'))
        .map(([, v]) => v);
      return {
        n: cards.length,
        maxRight: Math.max(...cards.map((c) => r(c).right)),
        dateCut: cards.filter(
          (c) => r(c.querySelector('.rv__date')).right > Math.min(r(c).right, innerWidth) + 0.5,
        ).length,
        dateCols: new Set(
          cards.map((c) => Math.round(r(c.querySelector('.rv__date')).left - r(c).left)),
        ).size,
        wrongTitle: cards.filter((c) => {
          const l = c.querySelector('.rv__label');
          const g = c.querySelector('.rv__title');
          return !(l ? labels.includes(l.textContent) && !g : g && !g.closest('.rv__head'));
        }).length,
      };
    });
    ok(
      rv.n === 46 && (await xo(p)) === 0 && rv.maxRight <= w - 16 + 0.5 && rv.dateCut === 0,
      `${lang} ${w} px: opinie mieszczą się w kolumnie (nadmiar ${await xo(p)}, prawa krawędź ${Math.round(rv.maxRight)}, ucięte daty ${rv.dateCut})`,
    );
    ok(
      rv.dateCols === 1,
      `${lang} ${w} px: data opinii w tym samym miejscu na każdej karcie (U57), pozycji: ${rv.dateCols}`,
    );
    if (w === 375)
      ok(
        rv.wrongTitle === 0,
        `${lang}: etykieta Bookingu w nagłówku, tytuł gościa nad komentarzem (źle: ${rv.wrongTitle})`,
      );
  }
}

// Kolejność i przeszłość dat (E1-T26, U3, U47): komunikat w języku strony, wysyłka zablokowana, mail się nie tworzy.
await p.setViewportSize({ width: 375, height: 667 });
const datesMsg = {
  PL: ['Wyjazd musi być po przyjeździe.', 'Przyjazd nie może być w przeszłości.'],
  EN: ['The departure must be after the arrival.', 'The arrival cannot be in the past.'],
  DE: [
    'Die Abreise muss nach der Anreise liegen.',
    'Die Anreise darf nicht in der Vergangenheit liegen.',
  ],
};
for (const [lang, prefix] of [
  ['PL', ''],
  ['EN', 'en/'],
  ['DE', 'de/'],
]) {
  await p.goto(BASE + prefix + '#plaza', { waitUntil: 'networkidle' });
  for (const [i, [inDay, outDay, bad]] of [
    [25, 22, 'f-out'],
    [-3, 2, 'f-in'],
  ].entries()) {
    await p.tap('.tab--book');
    await p.waitForTimeout(300);
    await p.fill('#f-out', '');
    await p.fill('#f-in', day(inDay));
    await p.fill('#f-out', day(outDay));
    const msg = await p.textContent('#booking-dates-why', { timeout: 1000 }).catch(() => '');
    ok(
      msg.trim() === datesMsg[lang][i] &&
        (await p.getAttribute('#' + bad, 'aria-invalid')) === 'true' &&
        (await p.getAttribute('#booking-submit', 'aria-disabled')) === 'true',
      `${lang}: ${i ? 'przyjazd z przeszłości' : 'wyjazd przed przyjazdem'} -> komunikat pod polami dat, aria-invalid, blokada wysyłki${msg ? '' : ' (brak komunikatu)'}`,
    );
    await p.fill('#f-name', 'Jan Testowy');
    await p.fill('#f-email', 'jan@example.com');
    await p.fill('#f-phone', '600 100 200');
    const foot = await p.textContent('#booking-why');
    ok(
      foot.startsWith(
        { PL: 'Sprawdź daty', EN: 'Check the dates', DE: 'Bitte prüfen Sie die Daten' }[lang],
      ),
      `${lang}: komplet pól, złe daty -> stopka przy przycisku wskazuje komunikat dat (U54): „${foot}”`,
    );
    await p.tap('#booking-submit', { force: true });
    ok(
      (await p.locator('#booking-done:not([hidden])').count()) === 0 &&
        (await p.evaluate(() => document.activeElement.id)) === bad &&
        !(await p.getAttribute('#booking-mail', 'href')).includes('?subject'),
      `${lang}: wysłanie z błędnymi datami nie tworzy maila, fokus na polu daty`,
    );
    await p.keyboard.press('Escape');
  }
}

// Obszar przewijania formularza (E1-T28, U10): po pierwszej próbie wysłania zajmuje co najmniej 35% okna.
for (const [w, h] of [
  [320, 568],
  [375, 380],
]) {
  await p.setViewportSize({ width: w, height: h });
  for (const [lang, prefix] of [
    ['PL', ''],
    ['EN', 'en/'],
    ['DE', 'de/'],
  ]) {
    await p.goto(BASE + prefix + '#plaza', { waitUntil: 'networkidle' });
    await p.tap('.tab--book');
    await p.waitForTimeout(300);
    await p.tap('#booking-submit', { force: true });
    const share = await p.evaluate(
      () =>
        document.querySelector('#dlg-booking .sheet__body').clientHeight /
        document.querySelector('#dlg-booking').clientHeight,
    );
    ok(
      share >= 0.35,
      `${lang} ${w}×${h}: formularz ma ${(share * 100).toFixed(0)}% okna po próbie wysłania (min. 35%)`,
    );
    await p.fill('#f-in', day(-3));
    await p.fill('#f-out', day(2));
    const both = await p.evaluate(
      () =>
        document.querySelector('#dlg-booking .sheet__body').clientHeight /
        document.querySelector('#dlg-booking').clientHeight,
    );
    ok(
      both >= 0.35,
      `${lang} ${w}×${h}: braki pól i złe daty naraz, formularz ma ${(both * 100).toFixed(0)}% okna (min. 35%, U71)`,
    );
    await p.keyboard.press('Escape');
  }
}
await p.setViewportSize({ width: 375, height: 667 });

// Układ i spójność (E1-T30): klik poza menu tylko je zamyka, pas pod headerem jest pusty, h1 w DE, chipy i karty.
await p.goto(BASE + '#start', { waitUntil: 'networkidle' });
await p.tap('.top__menu');
await p.tap('.tab--book');
await p.waitForTimeout(300);
const menuOnly =
  (await p.locator('.top.is-open').count()) === 0 &&
  (await p.locator('#dlg-booking[open]').count()) === 0;
if (menuOnly) {
  await p.tap('.tab--book');
  await p.waitForTimeout(300);
}
ok(
  menuOnly && (await p.locator('#dlg-booking[open]').count()) === 1,
  `klik poza menu tylko je zamyka, dopiero drugi tap otwiera rezerwację${menuOnly ? '' : ' (pierwszy tap otworzył rezerwację przy otwartym menu)'}`,
);
await p.keyboard.press('Escape');
await p.goto(BASE + '#opinie', { waitUntil: 'networkidle' });
await p.waitForTimeout(500);
const op = await p.evaluate(() => {
  const v = document.querySelector('[data-view="opinie"]');
  v.scrollTop = 500;
  return {
    dup: [...v.querySelectorAll('.page-end .btn--primary')].filter((b) => b.getClientRects().length)
      .length,
    top: v.scrollTop,
    hit: document.elementFromPoint(187, 70).className,
  };
});
ok(op.dup === 0, `#opinie: bez drugiego „Rezerwuj” na końcu (widocznych: ${op.dup})`);
ok(
  op.top > 0 && String(op.hit).split(' ').includes('views'),
  `#opinie po przewinięciu o ${op.top} px: w pasie pod headerem jest „${op.hit}”, nie treść`,
);
const chipRows = [];
for (const id of ['morze', 'plaza']) {
  await p.goto(BASE + '#' + id, { waitUntil: 'networkidle' });
  chipRows.push(
    await p.evaluate(
      (k) =>
        new Set(
          [...document.querySelectorAll(`.slide[data-slide="${k}"] .chips li`)].map((li) =>
            Math.round(li.getBoundingClientRect().top),
          ),
        ).size,
      id,
    ),
  );
}
ok(
  chipRows[0] === chipRows[1],
  `375 px: chipy Morze w ${chipRows[0]} wierszach, Plaża w ${chipRows[1]}`,
);
for (const [lang, prefix] of [
  ['PL', ''],
  ['EN', 'en/'],
  ['DE', 'de/'],
]) {
  await p.goto(BASE + prefix + '#start', { waitUntil: 'networkidle' });
  const hs = await p.evaluate(() =>
    [...document.querySelectorAll('.slide[data-slide="start"] .apt-card')].map((c) =>
      Math.round(c.getBoundingClientRect().height),
    ),
  );
  ok(
    hs.length === 2 && Math.abs(hs[0] - hs[1]) <= 1,
    `${lang} 375 px: karty apartamentów na Starcie o równej wysokości (${hs})`,
  );
}
await p.setViewportSize({ width: 320, height: 568 });
await p.goto(BASE + 'de/#start', { waitUntil: 'networkidle' });
const h1 = await p.evaluate(
  () =>
    document.querySelector('.slide[data-slide="start"] .hero-title').getBoundingClientRect().right,
);
ok(
  h1 <= 304.5,
  `DE 320 px: nagłówek mieści się w marginesie 16 px (prawa krawędź ${h1}, granica 304)`,
);
await p.goto(BASE + 'de/#galeria-plaza', { waitUntil: 'networkidle' });
await p.tap('#g-list .photo >> nth=0');
await p.waitForTimeout(200);
const lb = await p.evaluate(() => {
  const f = document.querySelector('#dlg-photo .lightbox__foot');
  return [
    f.scrollWidth - f.clientWidth,
    document.querySelector('#lb-next').getBoundingClientRect().right,
  ];
});
ok(
  lb[0] <= 0 && lb[1] <= 304.5,
  `DE 320 px: przyciski podglądu zdjęcia mieszczą się (U55): nadmiar ${lb[0]}, prawa krawędź „Nächstes” ${lb[1]}, granica 304`,
);
await p.keyboard.press('Escape');
await p.setViewportSize({ width: 375, height: 667 });

// Nazwy i teksty (E1-T31, U6, U7, U12, U39, U40): jedna nazwa Informacji i Lokalizacji, strzałki bez „Zurück”, „do 4 gości”.
for (const [lang, prefix] of [
  ['PL', ''],
  ['EN', 'en/'],
  ['DE', 'de/'],
]) {
  await p.goto(BASE + prefix + '#morze', { waitUntil: 'networkidle' });
  const r = await p.evaluate(() => {
    const T = JSON.parse(document.querySelector('#i18n').textContent);
    const txt = (sel) => document.querySelector(sel).textContent.trim();
    return {
      about: T['nav.about'],
      location: T['nav.location'],
      map: T['p.map'],
      navigate: T['p.navigate'],
      gone: ['p.info', 'p.directions'].filter((k) => k in T),
      info: [
        '.topnav__link[data-open="dlg-info"]',
        '.slide[data-slide="start"] [data-open="dlg-info"]',
        '.slide[data-slide="morze"] [data-open="dlg-info"]',
        '.slide[data-slide="plaza"] [data-open="dlg-info"]',
        '#info-title',
      ].map(txt),
      mapHead: txt('.topnav__link[data-open="dlg-map"]'),
      mapTitle: txt('#map-title'),
      tab: txt('.tab[data-open="dlg-map"]'),
      arrows: [...document.querySelectorAll('.arrow')].map(
        (a) => a.getAttribute('aria-label') || '',
      ),
      route: txt('a.row[href*="google.com/maps"]'),
      facts: txt('.slide[data-slide="start"] .panel'),
    };
  });
  const bad = [];
  if (r.info.some((x) => x !== r.about))
    bad.push(`Informacje: ${r.info.join(' | ')} (powinno być „${r.about}”)`);
  if (r.mapHead !== r.location || r.mapTitle !== r.location)
    bad.push(
      `Lokalizacja: header „${r.mapHead}”, tytuł okna „${r.mapTitle}” (powinno być „${r.location}”)`,
    );
  if (r.tab !== r.map) bad.push(`zakładka paska „${r.tab}” (powinno być „${r.map}”)`);
  if (
    r.arrows.some((a) => a.includes('Zurück')) ||
    (lang === 'DE' && !(r.arrows[0].startsWith('Vorherige') && r.arrows[1].startsWith('Nächste')))
  )
    bad.push(`strzałki: ${r.arrows.join(' | ')}`);
  if (!r.route.includes(r.navigate))
    bad.push(`wiersz Kontakt: „${r.route}” (powinno zawierać „${r.navigate}”)`);
  if (r.gone.length) bad.push(`nieużywane klucze nadal są: ${r.gone}`);
  if (lang === 'PL' && (r.facts.includes('osób') || !r.facts.includes('do 4 gości')))
    bad.push('PL: karty Startu nie mają „do 4 gości”');
  ok(
    bad.length === 0,
    `${lang}: nazwy i teksty spójne${bad.length ? ' (' + bad.join('; ') + ')' : ''}`,
  );
}
await p.goto(BASE + '#morze', { waitUntil: 'networkidle' });
await p.tap('.top__menu');
const mark = await p.evaluate(() =>
  parseFloat(
    getComputedStyle(document.querySelector('.topnav__link[aria-current="page"]'), '::after').width,
  ),
);
ok(mark > 0, `menu telefonu: aktywna pozycja ma znacznik poza wagą pisma (${mark} px)`);
await p.tap('.top__menu');

// Podtytuł na zdjęciu (E1-D18, U11): tło pigułki złożone z bieli, czyli najgorszy przypadek, daje co najmniej 4,5:1.
await p.goto(BASE + '#start', { waitUntil: 'networkidle' });
const sub = await p.evaluate(() => {
  const cs = getComputedStyle(document.querySelector('.hero-sub'));
  return [cs.backgroundColor, cs.color];
});
const [sr, sg, sb, sa = 1] = sub[0].match(/[\d.]+/g).map(Number);
const subRatio = ratio(
  rgb(sub[1]),
  [sr, sg, sb].map((c) => 255 * (1 - sa) + c * sa),
);
ok(
  subRatio >= 4.5,
  `podtytuł: kontrast pigułki z tekstem na bieli ${subRatio.toFixed(2)}:1 (min. 4,5:1), tło ${sub[0]}`,
);

// Paleta (E1-T32, E1-D16 wariant B): każdy kolor widoków i okien jest tokenem z :root albo bielą/czernią, a Morze ma ten sam granat co akcja.
const paletteScan = () =>
  p.evaluate(() => {
    const probe = document.body.appendChild(document.createElement('i'));
    const rgbOf = (v) => {
      probe.style.color = '';
      probe.style.color = v;
      return getComputedStyle(probe)
        .color.match(/[\d.]+/g)
        .slice(0, 3)
        .join(',');
    };
    const rootStyle = getComputedStyle(document.documentElement);
    const allowed = new Set(['255,255,255', '0,0,0']);
    for (const sheet of document.styleSheets)
      for (const rule of sheet.href && !sheet.href.startsWith(location.origin)
        ? []
        : sheet.cssRules)
        if (rule.selectorText === ':root')
          for (const name of rule.style) {
            const v = rootStyle.getPropertyValue(name).trim();
            if (name.startsWith('--') && /^(#|rgb)/.test(v)) allowed.add(rgbOf(v));
          }
    const stray = new Map();
    for (const el of document.querySelectorAll('body *')) {
      if (
        el === probe ||
        el.tagName === 'IMG' ||
        el.closest('.leaflet-container') ||
        !el.getClientRects().length
      )
        continue;
      const cs = getComputedStyle(el);
      const hasBorder = cs.borderTopStyle !== 'none' && parseFloat(cs.borderTopWidth) > 0;
      for (const [what, v] of [
        ['tekst', cs.color],
        ['tło', cs.backgroundColor],
        ['ramka', hasBorder ? cs.borderTopColor : null],
      ]) {
        const m = v && v.match(/[\d.]+/g).map(Number);
        if (!m || (m.length > 3 && m[3] === 0)) continue;
        if (!allowed.has(m.slice(0, 3).join(',')))
          stray.set(
            `${what} rgb(${m.slice(0, 3)})`,
            `${el.tagName.toLowerCase()}.${el.className && el.className.baseVal === undefined ? String(el.className).split(' ')[0] : ''}`,
          );
      }
    }
    probe.remove();
    return {
      stray: [...stray].map(([k, v]) => `${k} na ${v}`),
      sea: [
        rootStyle.getPropertyValue('--sea').trim(),
        rootStyle.getPropertyValue('--primary').trim(),
        rootStyle.getPropertyValue('--sea-press').trim(),
        rootStyle.getPropertyValue('--primary-press').trim(),
      ],
    };
  });
for (const [lang, prefix] of [
  ['PL', ''],
  ['EN', 'en/'],
  ['DE', 'de/'],
]) {
  const stray = new Set();
  let sea = [];
  for (const hash of ['#start', '#morze', '#plaza', '#galeria-morze', '#opinie']) {
    await p.goto(BASE + prefix + hash, { waitUntil: 'networkidle' });
    await p.waitForTimeout(250);
    const r = await paletteScan();
    r.stray.forEach((x) => stray.add(x));
    sea = r.sea;
  }
  await p.goto(BASE + prefix + '#start', { waitUntil: 'networkidle' });
  for (const id of ['dlg-info', 'dlg-contact', 'dlg-booking']) {
    await p.evaluate((d) => document.getElementById(d).showModal(), id);
    await p.waitForTimeout(250);
    (await paletteScan()).stray.forEach((x) => stray.add(x));
    await p.keyboard.press('Escape');
  }
  ok(
    stray.size === 0 && sea[0] === sea[1] && sea[2] === sea[3],
    `${lang}: paleta tylko z tokenów :root, jeden granat (--sea ${sea[0]}, --primary ${sea[1]})${stray.size ? '; spoza tokenów: ' + [...stray].join('; ') : ''}`,
  );
}
// Źródła arkuszy z src/styles w kolejności z Base.astro: serwowany CSS jest zminifikowany (rgba() jako #rrggbbaa).
const STYLES = ['tokens', 'shell', 'controls', 'pages', 'dialogs', 'booking', 'desktop'];
const looseHex =
  STYLES.map((name) =>
    readFileSync(fileURLToPath(new URL(`../../src/styles/${name}.css`, import.meta.url)), 'utf8'),
  )
    .join('\n')
    .replace(/:root\s*{[^}]*}/, '')
    .match(/#[0-9a-f]{3,8}\b/gi)
    ?.filter((h) => !/^#(fff|ffffff)$/i.test(h)) ?? [];
ok(
  looseHex.length === 0,
  `src/styles: żadnego heksa poza :root (poza #fff)${looseHex.length ? ': ' + [...new Set(looseHex)].join(', ') : ''}`,
);

// Fokus z klawiatury i kontrast (E1-T27, U4, U5, U33): pierścień 3 px z białym odstępem 2 px, ramki pól co najmniej 3:1.
// Radio ma pierścień na karcie, dlatego mierzymy kartę.
const rings = async (presses) => {
  const bad = [];
  for (let i = 0; i < presses; i++) {
    await p.keyboard.press('Tab');
    const r = await p.evaluate(() => {
      const e = document.activeElement;
      const cs = getComputedStyle(e.type === 'radio' ? e.closest('.apt-opt') : e);
      return {
        body: e === document.body,
        name:
          e.tagName.toLowerCase() +
          (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : ''),
        ok:
          cs.outlineStyle === 'solid' &&
          parseFloat(cs.outlineWidth) >= 3 &&
          cs.boxShadow.includes('rgb(255, 255, 255) 0px 0px 0px 2px'),
      };
    });
    if (r.body) break;
    if (!r.ok) bad.push(r.name);
  }
  return [...new Set(bad)];
};
await p.setViewportSize({ width: 375, height: 667 });
await p.goto(BASE + '#start', { waitUntil: 'networkidle' });
await p.tap('.top__menu');
let bad = await rings(40);
ok(
  bad.length === 0,
  `fokus z Taba: Start z otwartym menu ma pierścień${bad.length ? ', brak na: ' + bad.join(', ') : ''}`,
);
await p.goto(BASE + '#plaza', { waitUntil: 'networkidle' });
bad = await rings(40);
ok(
  bad.length === 0,
  `fokus z Taba: slajd Plaża ma pierścień${bad.length ? ', brak na: ' + bad.join(', ') : ''}`,
);
for (const [dlg, tab, presses] of [
  ['dlg-contact', 'dlg-contact', 8],
  ['dlg-booking', 'dlg-booking', 30],
]) {
  await p.goto(BASE + '#plaza', { waitUntil: 'networkidle' });
  await p.tap(`.tab[data-open="${tab}"]`);
  await p.waitForTimeout(300);
  bad = await rings(presses);
  ok(
    bad.length === 0,
    `fokus z Taba: okno ${dlg} ma pierścień${bad.length ? ', brak na: ' + bad.join(', ') : ''}`,
  );
  await p.keyboard.press('Escape');
}
const borders = await p.evaluate(() =>
  ['#f-name', '#f-msg', '.apt-opt', '.stepper', '.btn--line'].map((s) => [
    s,
    getComputedStyle(document.querySelector(s)).borderTopColor,
  ]),
);
const weak = borders
  .filter(([, c]) => ratio(rgb(c), [255, 255, 255]) < 3)
  .map(([s, c]) => `${s} ${c}`);
ok(
  weak.length === 0,
  `ramki kontrolek co najmniej 3:1 na bieli${weak.length ? ': ' + weak.join(', ') : ''}`,
);
const hdr = await p.evaluate(() => ({
  book: getComputedStyle(document.querySelector('.top__book')).borderTopColor,
  lang: getComputedStyle(document.querySelector('.lang a[aria-current]')).fontWeight,
}));
ok(
  hdr.book === 'rgba(255, 255, 255, 0.5)' && Number(hdr.lang) >= 700,
  `header: ramka Rezerwuj widoczna (${hdr.book}), aktywny język pogrubiony (${hdr.lang})`,
);

// Prawdziwy kalendarz bez fikstury: tylko informacja, bo stan zależy od synchronizacji z Booking.com.
await unmockAvailability(p);
await p.goto(BASE + '#morze', { waitUntil: 'networkidle' });
await p.reload({ waitUntil: 'networkidle' }); // sama zmiana hasha nie pobiera kalendarza na nowo
await p.tap('.tab--book');
await p.waitForTimeout(300);
await p.fill('#f-in', day(10));
await p.fill('#f-out', day(14));
console.log(
  'INFO prawdziwy kalendarz, Morze',
  day(10),
  '-',
  day(14),
  ':',
  (await p.textContent('#booking-dates-why')).includes('zajęty') ? 'ZAJĘTE' : 'wolne',
);

ok(errors.length === 0, `konsola bez błędów${errors.length ? ': ' + errors.join(' | ') : ''}`);
finish();
await b.close();
