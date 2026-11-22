import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

// Adresy podstron doklejamy do BASE, więc musi kończyć się na /.
export const BASE = process.env.E2E_URL ?? 'http://localhost:4401/';

const SHOTS = fileURLToPath(new URL('../../tmp/e2e-shots/', import.meta.url));
mkdirSync(SHOTS, { recursive: true });
export const shotPath = (name) => join(SHOTS, name);

/** Uruchamia Chromium; E2E_CHROMIUM wskazuje własny plik wykonywalny (np. chrome.exe). */
export async function launchBrowser(options) {
  const executablePath = process.env.E2E_CHROMIUM || undefined;
  try {
    return await chromium.launch({ executablePath, ...options });
  } catch (error) {
    if (executablePath) throw error;
    throw new Error(
      'Playwright nie znalazł Chromium dla tej wersji playwright-core. Ustaw E2E_CHROMIUM na ' +
        'ścieżkę do chrome albo zainstaluj przeglądarkę: npx playwright-core install chromium',
      { cause: error },
    );
  }
}

// Kalendarz jest w dokumencie jako <script type="application/json" id="availability">:
// mock podmienia jego treść w odpowiedzi na każdą nawigację (stąd przeładowanie po zmianie hasha w testach).
const DOCUMENTS = '**/*';
const AVAILABILITY_JSON = /(<script type="application\/json" id="availability">)[^<]*(<\/script>)/;
export const mockAvailability = (page, data) =>
  page.route(DOCUMENTS, async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const response = await route.fetch();
    const body = (await response.text()).replace(
      AVAILABILITY_JSON,
      (_, open, close) => open + JSON.stringify(data) + close,
    );
    return route.fulfill({
      response,
      body,
      headers: { ...response.headers(), 'content-length': String(Buffer.byteLength(body)) },
    });
  });
export const unmockAvailability = (page) => page.unroute(DOCUMENTS);

let passed = 0;
let failed = 0;

export function ok(cond, msg) {
  console.log(cond ? 'OK  ' : 'BŁĄD', msg);
  if (cond) passed++;
  else failed++;
}

/** Drukuje podsumowanie; przy choć jednym BŁĘDZIE kończy proces kodem 1. */
export function finish() {
  console.log(`OK=${passed} BŁĄD=${failed}`);
  if (failed) process.exitCode = 1;
}

export const day = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export const lum = (c) =>
  c
    .map((v, i) => {
      v /= 255;
      return (
        (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i]
      );
    })
    .reduce((a, b) => a + b);
