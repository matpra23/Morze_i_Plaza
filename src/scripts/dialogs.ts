import { isBookingDone, prepareBooking } from './booking';
import { $ } from './dom';
import { loadMap } from './map';

export function openDialog(id: string) {
  // Po wysłaniu formularz zaczyna od nowa i od góry; bez wysyłki zostaje, gdzie był.
  const sent = id === 'dlg-booking' && isBookingDone();
  if (id === 'dlg-booking') prepareBooking();
  const dialog = $<HTMLDialogElement>(`#${id}`);
  dialog.showModal();
  // Po showModal(), bo zamknięty dialog nie ma układu i przewijanie nic by nie zrobiło.
  if (id === 'dlg-info' || id === 'dlg-contact' || sent) $('.sheet__body', dialog).scrollTop = 0;
  if (id === 'dlg-map') loadMap();
}
