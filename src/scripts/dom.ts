/** Pierwszy element pasujący do selektora; brak elementu to błąd strony, nie sytuacja do obsłużenia. */
export function $<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Brak elementu: ${selector}`);
  return element;
}

export const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  [...root.querySelectorAll<T>(selector)];

/** Układ komputerowy zaczyna się od 961 px (zgodnie z `desktop.css`). */
export const desktop = matchMedia('(min-width: 961px)');
