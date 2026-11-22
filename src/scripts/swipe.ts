/** Przeciągnięcie palcem w poziomie (co najmniej 50 px i 1,5 razy dalej niż w pionie): `callback(1)` w lewo, `callback(-1)` w prawo. */
export function onSwipe(element: HTMLElement, callback: (direction: 1 | -1) => void) {
  let startX: number | null = null;
  let startY = 0;
  element.addEventListener(
    'touchstart',
    (event) => {
      const touch = event.touches[0];
      if (!touch) return;
      startX = touch.clientX;
      startY = touch.clientY;
    },
    { passive: true },
  );
  element.addEventListener(
    'touchend',
    (event) => {
      const touch = event.changedTouches[0];
      if (startX === null || !touch) return;
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      startX = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) callback(dx < 0 ? 1 : -1);
    },
    { passive: true },
  );
}
