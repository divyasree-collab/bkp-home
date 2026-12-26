import { useEffect, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, lockForOverlay, reduceMotion } from '../lib/scroll';
import { PRODUCTS, formatINR, priceLabel } from '../lib/products';
import type { Cart } from '../lib/cart';
import { WHATSAPP_URL } from './Showrooms';

type Props = { open: boolean; cart: Cart; onClose: () => void; onOpenProduct: (key: string) => void };

/** The cart: slides in from the right on a computer and up from the bottom on a phone. */
export default function CartDrawer({ open, cart, onClose, onOpenProduct }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const unlock = lockForOverlay();
    closeBtn.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', k);
    return () => { unlock(); window.removeEventListener('keydown', k); back?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const wide = () => window.matchMedia('(min-width: 768px)').matches;

  useGSAP(() => {
    if (!open || reduceMotion) return;
    gsap.fromTo('.cart-panel', wide() ? { xPercent: 100 } : { yPercent: 100 }, { xPercent: 0, yPercent: 0, duration: 0.45, ease: 'power3.out' });
    gsap.fromTo('.cart-shade', { opacity: 0 }, { opacity: 1, duration: 0.3 });
  }, { scope: root, dependencies: [open] });

  const { contextSafe } = useGSAP({ scope: root });
  const close = contextSafe(() => {
    if (reduceMotion) return onClose();
    gsap.to('.cart-shade', { opacity: 0, duration: 0.25 });
    gsap.to('.cart-panel', { ...(wide() ? { xPercent: 100 } : { yPercent: 100 }), duration: 0.3, ease: 'power2.in', onComplete: onClose });
  });

  if (!open) return null;

  const items = cart.lines.map((l) => ({ ...l, p: PRODUCTS[l.key] })).filter((l) => l.p);
  const subtotal = items.reduce((n, l) => n + (l.p.price ?? 0) * l.qty, 0);
  const onRequest = items.filter((l) => !l.p.price).length;
  const message = [
    'Hi BKP Homes, I would like to order:',
    ...items.map((l) => `• ${l.qty} × ${l.p.title} (${l.p.code}) – ${priceLabel(l.p)}`),
    subtotal ? `Subtotal for priced items: ${formatINR(subtotal)}` : '',
  ].filter(Boolean).join('\n');
  const order = `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-labelledby="cart-title" className="fixed inset-0 z-[230]">
      <div className="cart-shade absolute inset-0 bg-ink/45 backdrop-blur-sm" onClick={close} />

      <aside className="cart-panel absolute inset-x-0 bottom-0 flex max-h-[88svh] flex-col rounded-t-[26px] bg-paper shadow-[0_-30px_60px_-30px_#26301F80] md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[min(440px,100vw)] md:rounded-none md:rounded-l-[26px]">
        <header className="flex items-center justify-between border-b border-ink/10 px-5 py-4 md:px-7 md:py-6">
          <div>
            <h2 id="cart-title" className="font-serif text-[26px] font-light leading-none">Your cart</h2>
            <p className="mt-1.5 text-[13px] text-ink-soft">{cart.count ? `${cart.count} item${cart.count === 1 ? '' : 's'}` : 'Nothing here yet'}</p>
          </div>
          <button ref={closeBtn} type="button" onClick={close} aria-label="Close cart"
            className="grid size-10 place-items-center rounded-full bg-linen text-ink transition-colors hover:bg-ink hover:text-paper">✕</button>
        </header>

        {items.length === 0 ? (
          <div className="grid flex-1 place-items-center px-6 py-14 text-center">
            <div>
              <p className="font-serif text-[22px] font-light">Your cart is empty.</p>
              <p className="mt-2 text-[14px] text-ink-soft">Open any sofa, chair or piece and tap “Add to cart”.</p>
              <button type="button" onClick={close} className="mt-6 rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-paper transition-colors hover:bg-rust">
                Keep browsing
              </button>
            </div>
          </div>
        ) : (
          <>
            <ul data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-5 md:px-7">
              {items.map(({ key, qty, p }) => (
                <li key={key} className="flex gap-4 border-b border-ink/10 py-4">
                  <button type="button" onClick={() => onOpenProduct(key)} aria-label={`Open ${p.title}`}
                    className={`relative size-[84px] shrink-0 overflow-hidden rounded-[14px] ${p.cutout ? 'bg-[#F6EFE3]' : 'bg-linen'}`}>
                    <img src={p.photos[0]} alt="" className={`absolute inset-0 size-full ${p.cutout ? 'object-contain p-1.5' : 'object-cover'}`} />
                  </button>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-[11px] font-medium tracking-[0.18em] text-ink-soft">{p.code}</p>
                    <button type="button" onClick={() => onOpenProduct(key)} className="truncate text-left font-serif text-[18px] leading-tight hover:text-rust">{p.title}</button>
                    <p className="mt-0.5 text-[14px] text-ink-soft">{priceLabel(p)}</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full border border-ink/15">
                        <button type="button" onClick={() => cart.setQty(key, qty - 1)} aria-label={`One fewer ${p.title}`} className="grid size-8 place-items-center rounded-full text-[18px] hover:bg-linen">−</button>
                        <span className="min-w-7 text-center text-[14px] tabular-nums" aria-label={`Quantity ${qty}`}>{qty}</span>
                        <button type="button" onClick={() => cart.setQty(key, qty + 1)} aria-label={`One more ${p.title}`} className="grid size-8 place-items-center rounded-full text-[18px] hover:bg-linen">+</button>
                      </div>
                      <button type="button" onClick={() => cart.remove(key)} className="text-[13px] text-ink-soft underline-offset-4 hover:text-rust hover:underline">Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t border-ink/10 px-5 pb-[calc(18px+env(safe-area-inset-bottom))] pt-4 md:px-7 md:pb-7">
              {subtotal > 0 && (
                <p className="flex items-baseline justify-between text-[15px]">
                  <span className="text-ink-soft">Subtotal</span>
                  <span className="font-serif text-[22px]">{formatINR(subtotal)}</span>
                </p>
              )}
              {onRequest > 0 && (
                <p className="mt-1 text-[12.5px] text-ink-soft">
                  {onRequest === items.length ? 'Our team will share prices for these items.' : `+ ${onRequest} item${onRequest === 1 ? '' : 's'} priced on request.`}
                </p>
              )}
              <a href={order} target="_blank" rel="noopener noreferrer"
                className="mt-4 flex items-center justify-center gap-2.5 rounded-full bg-[#6B4530] px-6 py-4 text-[16px] font-medium text-[#F6EFE3] transition-colors hover:bg-[#573626]">
                Send order on WhatsApp <span aria-hidden>↗</span>
              </a>
              <div className="mt-3 flex items-center justify-between text-[13px] text-ink-soft">
                <button type="button" onClick={close} className="hover:text-ink">Keep browsing</button>
                <button type="button" onClick={cart.clear} className="hover:text-rust">Empty cart</button>
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
