import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, lockForOverlay, reduceMotion } from '../lib/scroll';
import { PRODUCTS, priceLabel } from '../lib/products';
import { WHATSAPP_URL } from './Showrooms';

export type Opened = { list: string[]; index: number } | null;

type Props = {
  opened: Opened;
  onClose: () => void;
  onChange: (index: number) => void;
  inCart: (key: string) => boolean;
  onAdd: (key: string) => void;
  onViewCart: () => void;
};

const ROUND = 'grid place-items-center rounded-full bg-paper/85 text-ink shadow-sm backdrop-blur transition-colors hover:bg-ink hover:text-paper';

/** The details window for any product: a photo gallery with thumbnails, the details, and Add to cart. */
export default function ProductModal({ opened, onClose, onChange, inCart, onAdd, onViewCart }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [photo, setPhoto] = useState(0);
  const [zoom, setZoom] = useState(false);
  const swipe = useRef<number | null>(null);
  const open = opened !== null;
  const key = opened ? opened.list[opened.index] : '';

  // keep the page still behind the window, put focus inside it, and hand focus back afterwards
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const unlock = lockForOverlay();
    closeBtn.current?.focus();
    return () => { unlock(); back?.focus?.(); };
  }, [open]);

  useEffect(() => { setPhoto(0); setZoom(false); }, [key]);

  useGSAP(() => {
    if (!open || reduceMotion) return;
    gsap.fromTo('.pm-card', { y: 40, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
  }, { scope: root, dependencies: [open] });

  useGSAP(() => {
    if (!open || reduceMotion) return;
    gsap.fromTo('.pm-info > *', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: 'power2.out' });
  }, { scope: root, dependencies: [open, key] });

  useGSAP(() => {
    if (!open || reduceMotion) return;
    gsap.fromTo('.pm-photo', { opacity: 0, scale: 1.03 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' });
  }, { scope: root, dependencies: [open, key, photo] });

  const { contextSafe } = useGSAP({ scope: root });
  const close = contextSafe(() => {
    if (reduceMotion) return onClose();
    gsap.to('.pm-card', { y: 30, opacity: 0, duration: 0.28, ease: 'power2.in', onComplete: onClose });
  });

  const p = PRODUCTS[key];
  const total = p?.photos.length ?? 1;
  const go = (d: number) => setPhoto((i) => (i + d + total) % total);
  const nextProduct = (d: number) => opened && onChange((opened.index + d + opened.list.length) % opened.list.length);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (zoom) setZoom(false); else close(); }
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  if (!open || !p) return null;
  const added = inCart(p.key);
  const enquiry = `${WHATSAPP_URL}?text=${encodeURIComponent(`Hi BKP Homes, I'd like to know the customization options for ${p.title} (${p.code}).`)}`;
  const many = opened.list.length > 1;
  const img = (src: string, cls: string) => (
    <img src={src} alt="" draggable={false}
      className={`${cls} ${p.cutout ? 'object-contain p-[8%] drop-shadow-[0_24px_24px_#26301F40]' : 'object-cover'}`} />
  );

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-labelledby="pm-title" className="fixed inset-0 z-[200] grid place-items-end md:place-items-center md:p-6">
      <div className="absolute inset-0 bg-ink/45 backdrop-blur-md" onClick={close} />

      <div data-lenis-prevent
        className="pm-card relative grid max-h-[94svh] w-full max-w-[1120px] gap-x-[clamp(24px,3.5vw,56px)] gap-y-5 overflow-y-auto overscroll-contain rounded-t-[26px] bg-[#ECE3D4] px-4 pb-[calc(20px+env(safe-area-inset-bottom))] pt-14 shadow-[0_50px_100px_-40px_#26301F99] md:max-h-[calc(100svh-48px)] md:grid-cols-[1.05fr_1fr] md:rounded-[28px] md:p-[clamp(20px,2.4vw,36px)] md:pt-[clamp(20px,2.4vw,36px)]">

        {/* top-right: step through the other products, and close */}
        <div className="absolute right-3 top-3 z-20 flex gap-1.5">
          {many && <>
            <button type="button" onClick={() => nextProduct(-1)} aria-label="Previous product" className={`${ROUND} size-9 text-[18px]`}>‹</button>
            <button type="button" onClick={() => nextProduct(1)} aria-label="Next product" className={`${ROUND} size-9 text-[18px]`}>›</button>
          </>}
          <button ref={closeBtn} type="button" onClick={close} aria-label="Close" className={`${ROUND} size-9`}>✕</button>
        </div>

        {/* photos: the big one with arrows and a counter, and the thumbnails underneath */}
        <div className="min-w-0">
          <div className="relative overflow-hidden rounded-[22px] bg-[#F6EFE3] p-[clamp(10px,1.6vw,22px)]"
            onPointerDown={(e) => { swipe.current = e.clientX; }}
            onPointerUp={(e) => { if (swipe.current !== null && Math.abs(e.clientX - swipe.current) > 40) go(e.clientX < swipe.current ? 1 : -1); swipe.current = null; }}>
            <div className={`relative aspect-[5/4] overflow-hidden rounded-[8px] ${p.cutout ? 'bg-[radial-gradient(circle_at_50%_40%,#fff,#EFE7DA)]' : ''}`}>
              {img(p.photos[photo], 'pm-photo absolute inset-0 size-full select-none')}
            </div>
            <button type="button" onClick={() => setZoom(true)} aria-label="View the photo full size"
              className={`${ROUND} absolute right-[clamp(18px,2.4vw,32px)] top-[clamp(18px,2.4vw,32px)] size-10`}>
              <svg viewBox="0 0 20 20" className="size-4" aria-hidden><path d="M3 8V3h5M17 8V3h-5M3 12v5h5M17 12v5h-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
            </button>
            {total > 1 && <>
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`${ROUND} absolute bottom-[clamp(18px,2.4vw,32px)] left-[clamp(18px,2.4vw,32px)] size-10 text-[20px]`}>‹</button>
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`${ROUND} absolute bottom-[clamp(18px,2.4vw,32px)] right-[clamp(18px,2.4vw,32px)] size-10 text-[20px]`}>›</button>
              <span className="absolute bottom-[clamp(22px,2.6vw,36px)] left-1/2 -translate-x-1/2 rounded-full bg-paper/85 px-3 py-1 font-serif text-[13px] text-ink backdrop-blur" aria-live="polite">
                {photo + 1} / {total}
              </span>
            </>}
          </div>

          <div className="mt-3 flex gap-3" role="tablist" aria-label="Photos">
            {p.photos.map((src, i) => (
              <button key={src} type="button" role="tab" aria-selected={i === photo} aria-label={`Photo ${i + 1}`} onClick={() => setPhoto(i)}
                className={`relative aspect-[5/4] w-[clamp(64px,8vw,92px)] overflow-hidden rounded-[12px] bg-[#F6EFE3] p-1 transition-all ${i === photo ? 'ring-2 ring-[#6B4530] ring-offset-2 ring-offset-[#ECE3D4]' : 'opacity-70 hover:opacity-100'}`}>
                <span className={`relative block size-full overflow-hidden rounded-[8px] ${p.cutout ? 'bg-white' : ''}`}>
                  {img(src, 'absolute inset-0 size-full')}
                </span>
              </button>
            ))}
          </div>

          <p className="mt-4 hidden gap-2 text-[11.5px] leading-relaxed text-ink-soft md:flex">
            <span aria-hidden className="mt-px grid size-4 shrink-0 place-items-center rounded-full border border-ink-soft/60 text-[9px]">i</span>
            Images are for reference only. Final product, colour, finish, size and detailing may vary; please check with our team for real-time photos before ordering.
          </p>
        </div>

        {/* details */}
        <div className="pm-info flex min-w-0 flex-col md:pt-3">
          <p className="text-[12px] font-medium tracking-[0.22em] text-ink-soft">{p.code}</p>
          <h2 id="pm-title" className="mt-2 font-serif text-[clamp(30px,3.6vw,56px)] font-light leading-[1.04]">{p.title}</h2>
          <p className="mt-3 text-[clamp(14px,1.15vw,17px)] leading-relaxed text-ink-soft">{p.detail}</p>

          <p className="mt-6 font-serif text-[clamp(22px,1.8vw,27px)]">{priceLabel(p)}</p>
          <p className="mt-1 text-[13px] text-ink-soft">{p.price ? 'Starting price for the standard size and fabric.' : 'Let’s find the right fit for your home.'}</p>

          <dl className="mt-5 border-t border-ink/12">
            {p.rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[100px_1fr] gap-4 border-b border-ink/12 py-3.5 text-[14px] md:grid-cols-[120px_1fr]">
                <dt className="text-[12px] text-ink-soft">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          {p.custom && (
            <p className="mt-4 flex items-center gap-2.5 text-[13px] text-ink-soft">
              <svg viewBox="0 0 20 20" className="size-[18px]" aria-hidden><circle cx="10" cy="10" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="m6.5 10.2 2.3 2.3 4.7-4.8" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Customization available
            </p>
          )}

          {/* on phones the cart buttons stay pinned to the bottom of the window while the details scroll */}
          <div className="z-10 mt-6 grid gap-2.5 max-md:sticky max-md:-bottom-5 max-md:order-last max-md:-mx-4 max-md:mt-5 max-md:border-t max-md:border-ink/10 max-md:bg-[#ECE3D4]/95 max-md:px-4 max-md:pb-5 max-md:pt-3 max-md:backdrop-blur">
            <button type="button" onClick={() => onAdd(p.key)}
              className="flex items-center justify-center gap-3 rounded-full bg-[#6B4530] px-8 py-4 text-[16px] font-medium text-[#F6EFE3] transition-colors hover:bg-[#573626] active:scale-[0.99]">
              <span aria-hidden className="text-[22px] font-light leading-none">+</span>
              {added ? 'Add one more' : 'Add to cart'}
            </button>
            {added && (
              <button type="button" onClick={onViewCart}
                className="flex items-center justify-center gap-2.5 rounded-full border border-[#6B4530]/40 px-8 py-3.5 text-[15px] font-medium text-[#6B4530] transition-colors hover:bg-[#6B4530] hover:text-[#F6EFE3]">
                <svg viewBox="0 0 20 20" className="size-[18px]" aria-hidden><path d="m5 10.2 3.2 3.2L15 6.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                In your cart · View cart
              </button>
            )}
          </div>

          <a href={enquiry} target="_blank" rel="noopener noreferrer"
            className="group mt-5 inline-flex w-fit items-center gap-3 border-b border-ink/25 pb-1.5 text-[15px] transition-colors hover:border-rust hover:text-rust">
            Explore customization options
            <span aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
            <span className="sr-only">(opens WhatsApp)</span>
          </a>
          <p className="mt-4 text-[12px] leading-relaxed text-ink-soft">
            Our team will confirm final pricing, availability, custom dimensions and delivery for your enquiry.
          </p>
        </div>
      </div>

      {/* full-size photo */}
      {zoom && (
        <button type="button" onClick={() => setZoom(false)} aria-label="Close full-size photo"
          className="fixed inset-0 z-[210] grid cursor-zoom-out place-items-center bg-ink/90 p-4">
          <img src={p.photos[photo]} alt="" className={`max-h-full max-w-full rounded-[10px] object-contain ${p.cutout ? 'bg-[#F6EFE3] p-6' : ''}`} />
        </button>
      )}
    </div>
  );
}
