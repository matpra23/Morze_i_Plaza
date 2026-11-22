/** Slajdy sceny w kolejności przesuwania. */
export const slides = ['start', 'morze', 'plaza'] as const;
export type Slide = (typeof slides)[number];
export type Apartment = 'morze' | 'plaza';
export type Route = Slide | 'opinie' | `galeria-${Apartment}`;
export type View = 'stage' | 'galeria' | 'opinie';

const parents: Record<Exclude<Route, 'start'>, Route> = {
  morze: 'start',
  plaza: 'start',
  'galeria-morze': 'morze',
  'galeria-plaza': 'plaza',
  opinie: 'start',
};

const isRoute = (id: string): id is Route => id === 'start' || id in parents;

/** Adres z `location.hash` (pusty to start); `null`, gdy adres nie jest znany. */
export function parseHash(hash: string): Route | null {
  const id = hash.replace(/^#/, '') || 'start';
  return isRoute(id) ? id : null;
}

export const isSlide = (route: Route): route is Slide =>
  (slides as readonly string[]).includes(route);

export function viewOf(route: Route): View {
  if (isSlide(route)) return 'stage';
  return route === 'opinie' ? 'opinie' : 'galeria';
}

/** Dokąd prowadzi „Wróć”. */
export function parentOf(route: Route): Route {
  return route === 'start' ? 'start' : parents[route];
}

/** Sąsiedni slajd o `step` miejsc; poza slajdami i na krańcach brak. */
export function neighbour(route: Route, step: number): Slide | undefined {
  return isSlide(route) ? slides[slides.indexOf(route) + step] : undefined;
}

/** Apartament, którego dotyczy ekran (slajd albo galeria); inaczej `null`. */
export function apartmentOf(route: Route): Apartment | null {
  const id = route.replace('galeria-', '');
  return id === 'morze' || id === 'plaza' ? id : null;
}

/** Klucze `data-tab` oznaczone jako bieżące: dolny pasek zna Start i Opinie, menu komputerowe także apartament. */
export function tabKeys(route: Route): string[] {
  return [route === 'opinie' ? 'opinie' : 'start', route.replace('galeria-', '')];
}
