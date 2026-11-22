import {
  apartmentOf,
  isSlide,
  parentOf,
  parseHash,
  slides,
  tabKeys,
  viewOf,
  type Route,
  type Slide,
} from '../lib/route';
import { $, $$ } from './dom';
import { renderGallery } from './gallery';
import { apartments, t } from './text';

let current: Route | null = null;
let previous: Route | null = null;

export const currentRoute = () => current;

export const go = (hash: string) => {
  location.hash = hash;
};

const slideNames = () => ({
  start: t('home.start'),
  morze: apartments.morze.name,
  plaza: apartments.plaza.name,
});

function title(route: Route) {
  const titles = {
    start: t('meta.title.home'),
    morze: apartments.morze.name,
    plaza: apartments.plaza.name,
    'galeria-morze': t('p.photosOf', { apt: apartments.morze.short }),
    'galeria-plaza': t('p.photosOf', { apt: apartments.plaza.short }),
    opinie: t('p.reviewsTitle'),
  };
  return route === 'start' ? titles.start : `${titles[route]} | ${t('brand')}`;
}

/** Nawigacja po hashach, żeby systemowe Wstecz działało jak „Wróć”. */
export function route() {
  const id = parseHash(location.hash);
  if (!id) return location.replace('#start');
  previous = current;
  current = id;
  const view = viewOf(id);
  const viewElement = $(`[data-view="${view}"]`);
  const wasHidden = Boolean(viewElement.hidden);
  $$('.view').forEach((element) => {
    element.hidden = element !== viewElement;
  });
  if (isSlide(id)) showSlide(id, wasHidden || previous === null);
  const apartment = apartmentOf(id);
  if (view === 'galeria' && apartment) renderGallery(apartment);
  if (view === 'opinie' && wasHidden) viewElement.scrollTop = 0;
  const keys = tabKeys(id);
  $$('[data-tab]').forEach((tab) => {
    if (keys.includes(tab.dataset['tab'] ?? '')) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  });
  document.title = title(id);
  // Zmiana języka zostaje na tym samym ekranie.
  $$<HTMLAnchorElement>('.lang a').forEach((link) => {
    link.hash = location.hash;
  });
}

export function back() {
  const parent = current ? parentOf(current) : 'start';
  if (previous === parent) history.back();
  else go(parent);
}

function showSlide(id: Slide, instant: boolean) {
  const track = $('.track');
  const index = slides.indexOf(id);
  const hadFocus = track.contains(document.activeElement);
  track.classList.toggle('no-anim', instant);
  track.style.transform = `translateX(${-100 * index}%)`;
  const slideElements = $$('.slide');
  slideElements.forEach((slide, k) => {
    slide.inert = k !== index;
  });
  const names = slideNames();
  const arrows: [HTMLButtonElement, Slide | undefined, string][] = [
    [$<HTMLButtonElement>('.arrow--prev'), slides[index - 1], t('p.prevSlide')],
    [$<HTMLButtonElement>('.arrow--next'), slides[index + 1], t('p.nextSlide')],
  ];
  for (const [button, target, word] of arrows) {
    button.hidden = !target;
    if (target) button.title = button.ariaLabel = `${word}: ${names[target]}`;
  }
  if (instant) {
    void track.offsetWidth;
    track.classList.remove('no-anim');
  }
  // Fokus na przesuniętym slajdzie przewinąłby kontener, więc bez przewijania.
  if (hadFocus) slideElements[index]?.querySelector<HTMLElement>('[aria-current], a, button')?.focus({ preventScroll: true });
}
