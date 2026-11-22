import { $ } from './dom';

const top = $('.top');
const button = $('.top__menu');

export const isMenuOpen = () => top.classList.contains('is-open');
export const menuContains = (target: Node) => top.contains(target);

export function setMenu(open: boolean) {
  top.classList.toggle('is-open', open);
  button.setAttribute('aria-expanded', String(open));
}

/** Menu w karcie headera (telefon); zamyka się po wyborze, kliknięciu obok i Escape. */
export function initMenu() {
  button.addEventListener('click', () => setMenu(!isMenuOpen()));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isMenuOpen()) {
      setMenu(false);
      button.focus();
    }
  });
}
