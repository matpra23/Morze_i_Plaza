import { neighbour } from '../lib/route';
import { initBooking } from './booking';
import { openDialog } from './dialogs';
import { $, $$ } from './dom';
import { openPhoto, showPhoto } from './gallery';
import { loadMap } from './map';
import { initMenu, isMenuOpen, menuContains, setMenu } from './menu';
import { back, currentRoute, go, route } from './router';
import { onSwipe } from './swipe';
import { lang } from './text';

initMenu();
initBooking();

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  // Klik poza otwartym menu tylko je zamyka.
  if (isMenuOpen() && !menuContains(target)) {
    setMenu(false);
    event.preventDefault();
    return;
  }
  if (target.closest('.topnav a, .topnav [data-open]')) setMenu(false);
  const open = target.closest<HTMLElement>('[data-open]');
  if (open?.dataset['open']) return openDialog(open.dataset['open']);
  const close = target.closest('[data-close]');
  if (close) return close.closest('dialog')?.close();
  if (target.closest('[data-back]')) return back();
  const slideStep = target.closest<HTMLElement>('[data-slide-step]');
  const current = currentRoute();
  if (slideStep && current) {
    const next = neighbour(current, Number(slideStep.dataset['slideStep']));
    if (next) go(next);
    return;
  }
  const photo = target.closest<HTMLElement>('.photo');
  if (photo) openPhoto(Number(photo.dataset['i']));
});

for (const dialog of $$<HTMLDialogElement>('dialog')) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
$('#map-retry').addEventListener('click', loadMap);
$('#lb-prev').addEventListener('click', () => showPhoto(-1));
$('#lb-next').addEventListener('click', () => showPhoto(1));
$('#dlg-photo').addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showPhoto(-1);
  if (event.key === 'ArrowRight') showPhoto(1);
});
onSwipe($('.stage'), (direction) => {
  const current = currentRoute();
  const next = current && neighbour(current, direction);
  if (next) go(next);
});
onSwipe($('#dlg-photo'), showPhoto);
window.addEventListener('hashchange', () => {
  setMenu(false);
  route();
});

for (const link of $$<HTMLAnchorElement>('.lang a')) {
  if (link.lang === lang) link.setAttribute('aria-current', 'true');
}
route();
