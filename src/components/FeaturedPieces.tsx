import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, reduceMotion, scrollToId } from '../lib/scroll';
import { PIECES } from './featured';
import { PIECE_KEYS } from '../lib/products';


/** "Featured pieces": a heading with a moving colour sweep, a glowing button, and a row of photos that glides left. */
export default function FeaturedPieces({ onOpen }: { onOpen: (list: string[], index: number) => void }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (reduceMotion) return;
    gsap.from('.feat-head > *', {
      y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: '.feat-head', start: 'top 85%' },
    });
    gsap.from('.feat-row', {
      x: 160, opacity: 0, duration: 1.3, ease: 'power3.out',
      scrollTrigger: { trigger: '.feat-row', start: 'top 92%' },
    });
  }, { scope: root });

  return (
    <section ref={root} id="featured" className="bg-paper pb-[clamp(28px,4vw,48px)] pt-2">
      <div className="feat-head gutter flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <p className="mb-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-ink-soft">
            <span className="size-1.5 rounded-full bg-rust" aria-hidden /> Featured pieces
          </p>
          <h2 className="font-serif text-[clamp(44px,5.6vw,92px)] font-light leading-[0.98] tracking-tight">
            Made for<br />
            <span className="sweep-text">every corner.</span>
          </h2>
        </div>
        <div className="flex max-w-[38ch] flex-col items-end gap-5 text-right">
          <p className="text-[15px] leading-relaxed text-ink-soft">
            Sofas, beds, dining, tables, consoles, curtains and swings: one workshop for the whole home.
          </p>
          <button type="button" onClick={() => scrollToId('#catalogue')} className="glow-btn">
            <span className="relative z-10 flex items-center gap-3 rounded-full bg-ink py-2 pl-6 pr-2 font-medium text-paper">
              Explore the sofas
              <span aria-hidden className="grid size-9 place-items-center rounded-full bg-paper text-ink">↑</span>
            </span>
          </button>
        </div>
      </div>

      {/* the photos glide left forever; hovering stops them so a piece can be looked at */}
      <div className="feat-row group mt-[clamp(32px,5vw,64px)] overflow-hidden" role="region" aria-label="Featured pieces">
        <div className="marquee flex w-max gap-[clamp(14px,1.6vw,24px)] pr-[clamp(14px,1.6vw,24px)] group-hover:[animation-play-state:paused]">
          {[0, 1].map((copy) =>
            PIECES.map((p, i) => (
              <figure key={`${copy}-${p.id}`} aria-hidden={copy === 1}
                className="group/card relative w-[clamp(250px,24vw,380px)] shrink-0 overflow-hidden rounded-[14px] bg-white shadow-[0_1px_0_#0000000a,0_18px_40px_-24px_#26301F59]">
                <div className="relative aspect-[4/3] overflow-hidden bg-linen">
                  <img src={`/featured/${p.id}.webp`} alt={copy ? '' : p.name} loading="lazy" draggable={false}
                    className="size-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.06]" />
                  <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-paper backdrop-blur">
                    {p.badge}
                  </span>
                </div>
                <figcaption className="flex items-center justify-between gap-3 border-t border-ink/10 px-[clamp(14px,1.4vw,20px)] py-[clamp(12px,1.2vw,16px)]">
                  <span className="truncate text-[clamp(15px,1.15vw,18px)] font-semibold text-ink">{p.name}</span>
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-paper transition-colors duration-300 group-hover/card:bg-rust">
                    <svg viewBox="0 0 16 16" className="size-3.5"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                </figcaption>
                {/* the whole card opens the piece's details */}
                <button type="button" onClick={() => onOpen(PIECE_KEYS, i)} tabIndex={copy === 1 ? -1 : 0}
                  aria-label={`${p.name}: see details`} className="absolute inset-0 z-10 cursor-pointer rounded-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust" />
              </figure>
            )),
          )}
        </div>
      </div>
    </section>
  );
}
