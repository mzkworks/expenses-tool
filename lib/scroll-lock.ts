/**
 * Reference-counted body scroll lock that works correctly on iOS Safari.
 *
 * Setting `body { overflow: hidden }` is not enough on iOS — touch scroll
 * still works. We instead pin the body with `position: fixed` and a negative
 * top offset that preserves the visual scroll position. When the last lock
 * is released we restore the original styles and scrollTo the saved position.
 *
 * The counter is necessary because we open nested sheets (entry sheet → currency
 * picker). Without it, closing the inner sheet would prematurely release the
 * lock even though the outer sheet is still open.
 */

let lockCount = 0;
let savedScrollY = 0;
let saved: {
  position: string;
  top: string;
  left: string;
  right: string;
  width: string;
  overflow: string;
} | null = null;

export function lockBodyScroll(): void {
  if (typeof document === "undefined") return;
  lockCount += 1;
  if (lockCount > 1) return;

  const body = document.body;
  savedScrollY = window.scrollY || window.pageYOffset || 0;
  saved = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow,
  };
  body.style.position = "fixed";
  body.style.top = `-${savedScrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  body.style.overflow = "hidden";
}

export function unlockBodyScroll(): void {
  if (typeof document === "undefined") return;
  if (lockCount === 0) return;
  lockCount -= 1;
  if (lockCount > 0) return;

  const body = document.body;
  if (saved) {
    body.style.position = saved.position;
    body.style.top = saved.top;
    body.style.left = saved.left;
    body.style.right = saved.right;
    body.style.width = saved.width;
    body.style.overflow = saved.overflow;
    saved = null;
  }
  // Restore scroll position. Disable smooth scroll so it's instantaneous.
  const prevBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo(0, savedScrollY);
  document.documentElement.style.scrollBehavior = prevBehavior;
}
