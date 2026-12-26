import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger };
export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;

/** Smooth scrolling driven by GSAP's ticker so ScrollTrigger stays in sync. Starts locked (behind the door). */
export function initSmoothScroll() {
  document.body.classList.add('locked');
  if (reduceMotion || lenis) return;
  lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

export function setScrollLocked(locked: boolean) {
  document.body.classList.toggle('locked', locked);
  if (locked) lenis?.stop();
  else lenis?.start();
}

export function scrollToId(id: string, immediate = false) {
  const el = document.querySelector<HTMLElement>(id);
  if (!el) return;
  lenis?.resize(); // the page may have just changed height
  if (lenis) lenis.scrollTo(el, immediate ? { immediate: true, force: true } : { duration: 1.4 });
  else if (immediate) el.scrollIntoView();
  else el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}

/** Jump straight to the top of the page (used when switching pages). */
export function scrollToTop() {
  lenis?.resize();
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}

// windows (product details, cart) can open on top of each other, so the page stays still until the last one closes
let overlays = 0;
export function lockForOverlay() {
  overlays += 1;
  if (overlays === 1) setScrollLocked(true);
  let done = false;
  return () => {
    if (done) return;
    done = true;
    overlays -= 1;
    if (overlays === 0) setScrollLocked(false);
  };
}
