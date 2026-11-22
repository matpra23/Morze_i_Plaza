// Klika wersję komputerową prototypu myszą i sprawdza układ przy kilku szerokościach.
import {
  BASE,
  day,
  finish,
  launchBrowser,
  lum,
  mockAvailability,
  ok,
  shotPath,
} from './helpers.mjs';
const hash = (p) => p.evaluate(() => location.hash);

const b = await launchBrowser();
const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
const errors = [];
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
p.on('pageerror', (e) => errors.push(e.message));

for (const [w, h] of [
  [961, 700],
  [1024, 768],
  [1366, 768],
  [1920, 1080],
]) {
  await p.setViewportSize({ width: w, height: h });
  await p.goto(BASE + '#start', { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  const lay = await p.evaluate(() => {
    const top = document.querySelector('.top');
    const vis = (s) => getComputedStyle(document.querySelector(s)).display !== 'none';
    const panel = document
      .querySelector('.slide[data-slide="start"] .panel')
      .getBoundingClientRect();
    const title = document.querySelector('.hero-title').getBoundingClientRect();
    return {
      pageX: document.documentElement.scrollWidth,
      topOverflow: top.scrollWidth - top.clientWidth,
      tabbar: vis('.tabbar'),
      topnav: vis('.topnav'),
      hero: document
        .querySelector('.slide[data-slide="start"] .slide__bg img')
        .currentSrc.split('/')
        .pop(),
      centered:
        Math.abs((panel.left + panel.right) / 2 - innerWidth / 2) < 2 &&
        Math.abs((title.left + title.right) / 2 - innerWidth / 2) < 2,
      panelInView: panel.bottom <= document.querySelector('.views').getBoundingClientRect().bottom,
      gap: (() => {
        const b = document.querySelector('.brand').getBoundingClientRect();
        const [l, r] = [...document.querySelectorAll('.topnav__group')].map((g) =>
          g.getBoundingClientRect(),
        );
        return Math.round(Math.min(b.left - l.right, r.left - b.right));
      })(),
      titleBelow: title.top - top.getBoundingClientRect().bottom,
    };
  });
  ok(lay.gap >= 12, `${w}px: logo na środku nie dotyka menu (odstęp ${lay.gap} px)`);
  ok(
    lay.titleBelow >= 8,
    `${w}px: tytuł pod headerem, nie za nim (${Math.round(lay.titleBelow)} px)`,
  );
  ok(
    lay.pageX <= w && lay.topOverflow <= 0,
    `${w}px: bez przewijania w bok, header się mieści (nadmiar ${lay.topOverflow})`,
  );
  ok(!lay.tabbar && lay.topnav, `${w}px: menu w headerze, bez dolnego paska`);
  ok(lay.hero === 'hero-start-lg.webp', `${w}px: duże zdjęcie startu (${lay.hero})`);
  ok(lay.centered && lay.panelInView, `${w}px: tytuł i karty na środku, całe na ekranie`);
  await p.screenshot({ path: shotPath(`desk-${w}-start.png`) });
}

// Header w PL, EN i DE (E1-T25, U2): logo ma po 12 px odstępu od menu po obu stronach, nic na nic nie nachodzi.
const widths = [961, 1024, 1100, 1199, 1200, 1279, 1280, 1340, 1366, 1440, 1920];
for (const [lang, prefix] of [
  ['PL', ''],
  ['EN', 'en/'],
  ['DE', 'de/'],
]) {
  const bad = [];
  for (const w of widths) {
    await p.setViewportSize({ width: w, height: 768 });
    await p.goto(BASE + prefix + '#start', { waitUntil: 'networkidle' });
    await p.waitForTimeout(200);
    const hd = await p.evaluate(() => {
      const r = (e) => e.getBoundingClientRect();
      const brand = r(document.querySelector('.brand'));
      const [l, rt] = [...document.querySelectorAll('.topnav__group')].map(r);
      const top = document.querySelector('.top');
      const boxes = [...document.querySelectorAll('.topnav a, .topnav button')]
        .filter((e) => e.checkVisibility())
        .map(r)
        .concat([brand]);
      let overlaps = 0;
      boxes.forEach((a, i) =>
        boxes.slice(i + 1).forEach((c) => {
          if (a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom)
            overlaps++;
        }),
      );
      return {
        left: Math.round(brand.left - l.right),
        right: Math.round(rt.left - brand.right),
        overflow: top.scrollWidth - top.clientWidth,
        overlaps,
      };
    });
    if (hd.left < 12 || hd.right < 12 || hd.overflow > 0 || hd.overlaps > 0)
      bad.push(`${w}: ${hd.left}/${hd.right} px, nadmiar ${hd.overflow}, nachodzi ${hd.overlaps}`);
    await p.screenshot({ path: shotPath(`desk-${lang}-${w}-start.png`) });
  }
  ok(
    bad.length === 0,
    `${lang}: header przy ${widths.length} szerokościach bez nachodzenia${bad.length ? ': ' + bad.join('; ') : ''}`,
  );
}

await p.setViewportSize({ width: 1366, height: 768 });
await p.goto(BASE + '#start', { waitUntil: 'networkidle' });
ok(
  (await p.locator('.arrow--prev').isHidden()) && (await p.locator('.arrow--next').isVisible()),
  'start: tylko strzałka w prawo',
);
await p.click('.arrow--next');
await p.waitForTimeout(400);
ok((await hash(p)) === '#morze', 'strzałka w prawo -> #morze');
await p.click('.topnav__link[data-tab="plaza"]');
await p.waitForTimeout(400);
ok(
  (await hash(p)) === '#plaza' &&
    (await p.locator('.topnav__link[data-tab="plaza"][aria-current="page"]').count()) === 1,
  'menu Plaża -> #plaza, pozycja podświetlona',
);
ok(await p.locator('.arrow--next').isHidden(), 'Plaża: brak strzałki w prawo');
await p.screenshot({ path: shotPath('desk-1366-plaza.png') });
await p.click('.slide[data-slide="plaza"] a.btn--beach');
await p.waitForTimeout(300);
const cols = await p.evaluate(
  () =>
    new Set(
      [...document.querySelectorAll('#g-list .photo')]
        .slice(0, 3)
        .map((e) => Math.round(e.getBoundingClientRect().left)),
    ).size,
);
ok((await hash(p)) === '#galeria-plaza' && cols === 3, `galeria w 3 kolumnach (${cols})`);
ok(
  (await p.locator('.topnav__link[data-tab="plaza"][aria-current="page"]').count()) === 1,
  'galeria Plaży: Plaża podświetlona w menu',
);
await p.screenshot({ path: shotPath('desk-1366-galeria.png') });
await p.click('#g-list .photo >> nth=2');
await p.waitForTimeout(500);
ok(
  (await p.getAttribute('#lb-img', 'src')).endsWith('-lg.webp'),
  'podgląd zdjęcia: wersja 1600 px',
);
await p.keyboard.press('ArrowRight');
ok(
  (await p.textContent('#lb-cap')).startsWith('4 / 10'),
  'podgląd: strzałka na klawiaturze -> 4 / 10',
);
await p.screenshot({ path: shotPath('desk-1366-podglad.png') });
await p.keyboard.press('Escape');

await p.click('.top__book');
await p.waitForTimeout(300);
const dlg = await p.evaluate(() => {
  const r = document.querySelector('#dlg-booking').getBoundingClientRect();
  return { top: r.top, bottom: r.bottom, w: r.width, h: innerHeight };
});
ok(await p.isChecked('#apt-plaza'), 'Rezerwuj z galerii Plaży -> Plaża zaznaczona');
ok(
  dlg.top > 10 && dlg.bottom < dlg.h - 10 && dlg.w <= 560,
  `rezerwacja na środku ekranu (${Math.round(dlg.top)}-${Math.round(dlg.bottom)}, szer. ${dlg.w})`,
);
await p.screenshot({ path: shotPath('desk-1366-rezerwacja.png') });
await p.keyboard.press('Escape');

await p.click('.topnav__link[data-tab="opinie"]');
await p.waitForTimeout(300);
const rvCols = await p.evaluate(
  () =>
    new Set(
      [...document.querySelectorAll('#rv-list .rv')].map((e) =>
        Math.round(e.getBoundingClientRect().left),
      ),
    ).size,
);
ok(rvCols === 3, `opinie w 3 kolumnach (${rvCols})`);
const rvRows = await p.evaluate(() => {
  const rows = {};
  document.querySelectorAll('#rv-list .rv').forEach((e) => {
    const r = e.getBoundingClientRect();
    (rows[Math.round(r.top)] ||= []).push([Math.round(r.width), Math.round(r.height)]);
  });
  return Object.values(rows);
});
const rvWidths = new Set(rvRows.flat().map((c) => c[0]));
const uneven = rvRows.filter((row) => new Set(row.map((c) => c[1])).size > 1).length;
ok(
  rvWidths.size === 1 && uneven === 0,
  `opinie: kolumny o równej szerokości (${[...rvWidths]}), równa wysokość kart w ${rvRows.length - uneven} z ${rvRows.length} wierszy`,
);
await p.screenshot({ path: shotPath('desk-1366-opinie.png') });

await p.click('.topnav__link[data-open="dlg-map"]');
await p.waitForSelector('.pin--morze', { timeout: 10000 }).catch(() => {});
await p.waitForTimeout(1200);
ok((await p.locator('.pin--morze').count()) === 1, 'Lokalizacja: mapa z pinezkami');
const zoom = await p.evaluate(() =>
  ['in', 'out'].map((k) => {
    const a = document.querySelector(`.leaflet-control-zoom-${k}`);
    const r = a.getBoundingClientRect();
    return [
      r.width,
      r.height,
      a.getAttribute('aria-label'),
      getComputedStyle(a).fontFamily.includes('Montserrat'),
    ];
  }),
);
ok(
  zoom.every(([w, h, , font]) => w >= 44 && h >= 44 && font) &&
    zoom[0][2] === 'Przybliż mapę' &&
    zoom[1][2] === 'Oddal mapę',
  `mapa: przyciski zoomu 44 px, font strony, etykiety po polsku (${JSON.stringify(zoom)})`,
);
await p.screenshot({ path: shotPath('desk-1366-mapa.png') });
await p.click('.pin--morze');
await p.waitForTimeout(400);
ok((await hash(p)) === '#morze', 'pinezka Morze -> #morze');

await p.click('.topnav__link[data-open="dlg-contact"]');
await p.waitForTimeout(300);
ok((await p.locator('#dlg-contact[open]').count()) === 1, 'Kontakt: okno otwarte');
await p.screenshot({ path: shotPath('desk-1366-kontakt.png') });
await p.keyboard.press('Escape');
await p.click('.topnav__link[data-open="dlg-info"]');
ok((await p.locator('#dlg-info[open]').count()) === 1, 'Informacje: okno otwarte');
await p.keyboard.press('Escape');

// Podtytuł na zdjęciu (E1-D18, U11): tło pigułki złożone z bieli daje co najmniej 4,5:1 względem tekstu.
await p.goto(BASE + '#start', { waitUntil: 'networkidle' });
const sub = await p.evaluate(() => {
  const cs = getComputedStyle(document.querySelector('.hero-sub'));
  return [cs.backgroundColor, cs.color];
});
const [sr, sg, sb, sa = 1] = sub[0].match(/[\d.]+/g).map(Number);
const fg = sub[1]
  .match(/[\d.]+/g)
  .slice(0, 3)
  .map(Number);
const bgc = [sr, sg, sb].map((c) => 255 * (1 - sa) + c * sa);
const subRatio = (Math.max(lum(fg), lum(bgc)) + 0.05) / (Math.min(lum(fg), lum(bgc)) + 0.05);
ok(
  subRatio >= 4.5,
  `1366 px: podtytuł, kontrast pigułki z tekstem na bieli ${subRatio.toFixed(2)}:1 (min. 4,5:1), tło ${sub[0]}`,
);

// Aktywny język (U56): warstwy od headera do pigułki złożone nad białą stroną, najgorszy przypadek dla białego tekstu.
await p.goto(BASE + 'de/#opinie', { waitUntil: 'networkidle' });
const layers = await p.evaluate(() => {
  const out = [];
  for (let e = document.querySelector('.lang a[aria-current]'); e; e = e.parentElement) {
    out.push(getComputedStyle(e).backgroundColor);
    if (e.classList.contains('top')) break;
  }
  return out.reverse();
});
let under = [255, 255, 255];
for (const c of layers) {
  const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number);
  under = under.map((u, i) => u * (1 - a) + [r, g, b][i] * a);
}
const langRatio = 1.05 / (lum(under) + 0.05);
ok(
  layers.length >= 3 && langRatio >= 4.5,
  `DE: aktywny język w headerze nad białą stroną ${langRatio.toFixed(2)}:1 (min. 4,5:1), warstwy ${layers.join(' / ')}`,
);

// Układ (E1-T30): ostatni rząd galerii jest wyśrodkowany, karty na Starcie mają równą wysokość.
await p.goto(BASE + '#galeria-morze', { waitUntil: 'networkidle' });
await p.waitForSelector('#g-list li', { timeout: 5000 }).catch(() => {});
const gal = await p.evaluate(() => {
  const list = document.querySelector('#g-list');
  const items = [...list.querySelectorAll('.photo')].map((e) => e.getBoundingClientRect());
  const lastRow = items.filter((r) => Math.abs(r.top - items.at(-1).top) < 2);
  const lr = list.getBoundingClientRect();
  const padL = parseFloat(getComputedStyle(list).paddingLeft);
  const padR = parseFloat(getComputedStyle(list).paddingRight);
  return {
    n: items.length,
    inRow: lastRow.length,
    row: (Math.min(...lastRow.map((r) => r.left)) + Math.max(...lastRow.map((r) => r.right))) / 2,
    box: (lr.left + padL + lr.right - padR) / 2,
  };
});
ok(
  gal.n > 0 && Math.abs(gal.row - gal.box) <= 2,
  `galeria: ostatni rząd (${gal.inRow} z ${gal.n} zdjęć) wyśrodkowany (środek rzędu ${gal.row}, środek listy ${gal.box})`,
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
    `${lang} 1366 px: karty apartamentów na Starcie o równej wysokości (${hs})`,
  );
}

// Okna (E1-T29, U8, U18): „Wiadomość gotowa” ma wysokość treści i jeden tytuł, Informacje otwierają się od początku.
await mockAvailability(p, { morze: [], plaza: [] });
await p.setViewportSize({ width: 1366, height: 900 });
await p.goto(BASE + '#start');
await p.reload({ waitUntil: 'networkidle' }); // sam goto z innym hashem nie przeładowałby kalendarza z fikstury
await p.click('.top__book');
await p.waitForTimeout(300);
await p.check('#apt-morze');
await p.fill('#f-in', day(10));
await p.fill('#f-out', day(12));
await p.fill('#f-name', 'Jan Testowy');
await p.fill('#f-email', 'jan@example.com');
await p.fill('#f-phone', '600 100 200');
await p.click('#booking-submit');
await p.waitForSelector('#booking-done:not([hidden])', { timeout: 3000 }).catch(() => {});
const done = await p.evaluate(() => ({
  h: document.querySelector('#dlg-booking').getBoundingClientRect().height,
  h3: document.querySelectorAll('#dlg-booking h3').length,
  title: document.querySelector('#booking-title').textContent,
  primary: document.querySelector('#booking-close').classList.contains('btn--primary'),
}));
ok(
  done.h < 500 && done.h3 === 0 && done.title === 'Wiadomość gotowa' && done.primary,
  `„Wiadomość gotowa”: okno ${done.h} px (poniżej 500), tytuł „${done.title}” bez drugiego nagłówka (${done.h3}), Zamknij jako przycisk główny (${done.primary})`,
);
await p.click('#booking-close');
// Mapa (E1-D19, U30): karta z adresem to pasek pod mapą, bez pustego panelu obok.
await p.click('.topnav__link[data-open="dlg-map"]');
await p.waitForTimeout(300);
const mc = await p.evaluate(() => {
  const d = document.querySelector('#dlg-map').getBoundingClientRect();
  const card = document.querySelector('#dlg-map .map-card');
  const content = Math.max(...[...card.children].map((e) => e.getBoundingClientRect().bottom));
  return {
    gap: Math.round(d.bottom - content),
    empty: Math.round(card.getBoundingClientRect().bottom - content),
    mapW: Math.round(document.querySelector('#dlg-map .map-wrap').getBoundingClientRect().width),
    dlgW: Math.round(d.width),
  };
});
ok(
  mc.gap <= 24 && mc.empty <= 100 && mc.mapW >= mc.dlgW - 1,
  `mapa 1366×900: treść karty ${mc.gap} px nad dołem okna (max 24), pusty obszar karty ${mc.empty} px (max 100), mapa ${mc.mapW} z ${mc.dlgW} px szerokości okna`,
);
await p.keyboard.press('Escape');
await p.setViewportSize({ width: 1366, height: 768 });
await p.click('.topnav__link[data-open="dlg-info"]');
await p.waitForTimeout(300);
const info = await p.evaluate(() => {
  const d = document.querySelector('#dlg-info');
  const body = d.querySelector('.sheet__body');
  body.scrollTop = 200;
  return {
    h: d.getBoundingClientRect().height,
    win: innerHeight,
    scrollable: body.scrollHeight > body.clientHeight,
    top: body.scrollTop,
  };
});
await p.keyboard.press('Escape');
await p.click('.topnav__link[data-open="dlg-info"]');
await p.waitForTimeout(300);
const top = await p.evaluate(() => document.querySelector('#dlg-info .sheet__body').scrollTop);
ok(
  info.scrollable && info.top > 0 && top === 0 && info.h <= 0.88 * info.win + 1,
  `Informacje: ponowne otwarcie od początku (przewinięte ${info.top} -> ${top}), okno ${info.h} z ${info.win} px`,
);
await p.keyboard.press('Escape');

// Stopka formularza równa polom (E1-T28, U22). Headless chowa paski przewijania, więc pomiar robi osobna przeglądarka z paskami.
const bs = await launchBrowser({ ignoreDefaultArgs: ['--hide-scrollbars'] });
const ps = await bs.newPage({ viewport: { width: 1366, height: 768 } });
await ps.goto(BASE + '#start', { waitUntil: 'networkidle' });
await ps.click('.top__book');
await ps.waitForTimeout(300);
const gw = await ps.evaluate(() => {
  const bodyEl = document.querySelector('#dlg-booking .sheet__body');
  const width = (s) => document.querySelector(s).getBoundingClientRect().width;
  return {
    bar: bodyEl.offsetWidth - bodyEl.clientWidth,
    field: width('#f-name'),
    submit: width('#booking-submit'),
  };
});
ok(
  gw.bar > 0 && Math.abs(gw.field - gw.submit) <= 1,
  `formularz: przycisk wysyłki równy polom (pole ${gw.field}, przycisk ${gw.submit}, pasek ${gw.bar} px)`,
);
await bs.close();

ok(errors.length === 0, `konsola bez błędów${errors.length ? ': ' + errors.join(' | ') : ''}`);
finish();
await b.close();
