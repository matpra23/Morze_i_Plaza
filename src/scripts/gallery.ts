import type { Apartment } from '../lib/route';
import { $, desktop } from './dom';
import { apartments, t } from './text';

let galleryApartment: Apartment = 'morze';
let lightboxIndex = 0;

/** Galeria wybranego apartamentu: tytuł, przyciski i lista zdjęć. */
export function renderGallery(id: Apartment) {
  galleryApartment = id;
  const apartment = apartments[id];
  const otherId: Apartment = id === 'morze' ? 'plaza' : 'morze';
  const other = apartments[otherId];
  $('#g-title').textContent = apartment.name;
  const bookLabel = $('#g-book').lastChild;
  if (bookLabel) bookLabel.nodeValue = t('p.bookApt', { apt: apartment.short });
  $<HTMLAnchorElement>('#g-other').href = `#galeria-${otherId}`;
  $('#g-other').textContent = t('p.otherPhotos', { apt: other.short });
  $('[data-view="galeria"]').scrollTop = 0;
  $('#g-count').textContent = t('p.photoCount', { n: apartment.photos.length });
  $('#g-list').replaceChildren(
    ...apartment.photos.map((photo, index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'photo';
      button.dataset['i'] = String(index);
      button.setAttribute('aria-label', t('p.enlarge', { room: photo.room }));
      const image = new Image(photo.width, photo.height);
      image.src = photo.src;
      image.alt = '';
      image.loading = index < 2 ? 'eager' : 'lazy';
      const caption = document.createElement('span');
      caption.className = 'photo__cap';
      caption.textContent = photo.room;
      button.append(image, caption);
      item.append(button);
      return item;
    }),
  );
}

/** Pokazuje zdjęcie o `step` dalej w podglądzie (zawija się na krańcach); komputer dostaje wersję 1600 px. */
export function showPhoto(step = 0) {
  const { name, photos } = apartments[galleryApartment];
  lightboxIndex = (lightboxIndex + step + photos.length) % photos.length;
  const photo = photos[lightboxIndex];
  if (!photo) return;
  const image = $<HTMLImageElement>('#lb-img');
  image.src = desktop.matches ? photo.big : photo.src;
  image.alt = `${name}: ${photo.room}`;
  $('#lb-cap').textContent = `${lightboxIndex + 1} / ${photos.length} · ${photo.room}`;
}

export function openPhoto(index: number) {
  lightboxIndex = index;
  showPhoto();
  $<HTMLDialogElement>('#dlg-photo').showModal();
}
