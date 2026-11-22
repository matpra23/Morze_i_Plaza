import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

/** Gotowy plik obrazu z buildu: adres i wymiary do atrybutów `width` i `height`. */
export interface Variant {
  src: string;
  width: number;
  height: number;
}

/** Tylko webp: na serwerze produkcyjnym sharp działa wolno, więc bez AVIF i bez dodatkowych szerokości. */
async function webp(src: ImageMetadata, width: number, height?: number, quality = 68) {
  const image = await getImage({ src, format: 'webp', width, height, quality, fit: 'cover' });
  const variant: Variant = {
    src: image.src,
    width: Number(image.attributes.width),
    height: Number(image.attributes.height),
  };
  return variant;
}

/** Zdjęcie galerii: 900 px dla telefonu, 1600 px dla podglądu na komputerze. */
export async function galleryImage(src: ImageMetadata) {
  const [small, big] = await Promise.all([webp(src, 900), webp(src, 1600)]);
  return { ...small, big: big.src };
}

/**
 * Tło slajdu: 1920 px na komputer, 900x1600 (wycinek 9:16) na telefon w pionie,
 * 1280 px na telefon w poziomie i tablet. `tel` pozwala wziąć inne ujęcie dla pionu.
 */
export async function backgroundImage(src: ImageMetadata, tel: ImageMetadata = src) {
  const [lg, portrait, md] = await Promise.all([
    webp(src, 1920, undefined, 72),
    webp(tel, 900, 1600, 72),
    webp(src, 1280, undefined, 72),
  ]);
  return { lg, tel: portrait, md };
}

/** Miniatura apartamentu w menu (wyświetlana 56 px, plik 112 px). */
export const thumbImage = (src: ImageMetadata) => webp(src, 112, 112);

/** Logo w headerze (wyświetlane 32 px, plik 64 px). */
export const logoImage = (src: ImageMetadata) => webp(src, 64, 64, 80);
