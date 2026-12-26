import { useEffect, useRef } from 'react';
import { gsap, reduceMotion } from '../lib/scroll';
import { PRODUCTS } from '../lib/products';

export type Toast = { key: string; id: number } | null;

type Props = { toast: Toast; onDone: () => void; onViewCart: () => void };

/** The "added to cart" message that drops in at the top of the screen for a few seconds. */
export default function CartToast({ toast, onDone, onViewCart }: Props) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!toast || !box.current) return;
    const el = box.current;
    const hide = () => {
      if (reduceMotion) return onDone();
      gsap.to(el, { y: -24, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: onDone });
    };
    if (!reduceMotion) gsap.fromTo(el, { y: -40, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.6)' });
    const t = window.setTimeout(hide, 3000);
    return () => { window.clearTimeout(t); gsap.killTweensOf(el); };
  }, [toast, onDone]);

  if (!toast) return null;
  const p = PRODUCTS[toast.key];
  if (!p) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(12px+env(safe-area-inset-top))] z-[240] flex justify-center px-3 md:top-5">
      <div ref={box} role="status" aria-live="polite"
        className="pointer-events-auto flex w-full max-w-[440px] items-center gap-3 rounded-[20px] border border-ink/10 bg-white/95 p-2.5 pr-3 shadow-[0_20px_44px_-18px_#26301F80] backdrop-blur-md">
        <span className={`relative size-14 shrink-0 overflow-hidden rounded-[14px] ${p.cutout ? 'bg-[#F6EFE3]' : 'bg-linen'}`}>
          <img src={p.photos[0]} alt="" className={`absolute inset-0 size-full ${p.cutout ? 'object-contain p-1' : 'object-cover'}`} />
          <span aria-hidden className="absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full bg-sage-deep text-white ring-2 ring-white">
            <svg viewBox="0 0 20 20" className="size-3"><path d="m5 10.4 3.2 3.2L15 6.8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold text-sage-deep">Added to cart successfully</span>
          <span className="block truncate font-serif text-[16px] leading-tight text-ink">{p.title}</span>
        </span>
        <button type="button" onClick={() => { onViewCart(); onDone(); }}
          className="shrink-0 rounded-full bg-ink px-4 py-2.5 text-[13px] font-medium text-paper transition-colors hover:bg-rust">
          View cart
        </button>
      </div>
    </div>
  );
}
