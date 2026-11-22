import type { Map as LeafletMap } from 'leaflet';
import leafletCss from 'leaflet/dist/leaflet.css?url';
import { contact } from '../data/contact';
import { $ } from './dom';
import { go } from './router';
import { apartments, t } from './text';

let map: LeafletMap | null = null;
let loading = false;

/** Mapa: Leaflet i jego style ładują się dopiero po otwarciu okna, tak jak ma to kalendarz w rezerwacji. */
export function loadMap() {
  if (map) {
    map.invalidateSize();
    return;
  }
  if (loading) return;
  loading = true;
  $('#map-state').hidden = false;
  $('#map-error').hidden = true;
  void build()
    .catch(() => {
      map?.remove();
      map = null;
      $('#map-state').hidden = true;
      $('#map-error').hidden = false;
    })
    .finally(() => {
      loading = false;
    });
}

function loadCss(href: string) {
  return new Promise<void>((resolve, reject) => {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
    link.onload = () => resolve();
    link.onerror = reject;
    document.head.append(link);
  });
}

async function build() {
  // Styl jako adres (`?url`), a nie import: import CSS trafiłby do <head> strony i ładował się na starcie.
  const [{ default: L }] = await Promise.all([import('leaflet'), loadCss(leafletCss)]);
  const center = contact.coords;
  const instance = L.map('map', { zoomControl: false }).setView(center, 15);
  map = instance;
  L.control.zoom({ zoomInTitle: t('p.zoomIn'), zoomOutTitle: t('p.zoomOut') }).addTo(instance);
  instance.attributionControl.setPrefix(false);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    minZoom: 11,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
  }).addTo(instance);
  L.circleMarker(center, {
    radius: 6,
    color: '#fff',
    weight: 2,
    fillColor: getComputedStyle(document.documentElement).getPropertyValue('--danger').trim(),
    fillOpacity: 1,
    interactive: false,
  }).addTo(instance);
  // Dwie pinezki przy tym samym adresie: Morze po lewej, Plaża po prawej, przesunięte w pikselach.
  const width = 96;
  for (const [id, left] of [
    ['morze', true],
    ['plaza', false],
  ] as const) {
    const icon = L.divIcon({
      className: `pin pin--${id}`,
      html: apartments[id].short,
      iconSize: [width, 44],
      iconAnchor: left ? [width + 6, 52] : [-6, 52],
    });
    L.marker(center, { icon, title: apartments[id].name })
      .addTo(instance)
      .on('click', () => {
        $<HTMLDialogElement>('#dlg-map').close();
        go(id);
      });
  }
  $('#map-state').hidden = true;
  instance.invalidateSize();
}
