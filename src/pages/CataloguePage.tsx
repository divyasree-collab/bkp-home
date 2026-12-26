import { useCallback, useEffect, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, reduceMotion } from '../lib/scroll';
import type { Page } from '../components/Nav';
import FeaturedPieces from '../components/FeaturedPieces';
import WaveRibbon from '../components/WaveRibbon';
import StartingPrices from '../components/StartingPrices';
import Showrooms from '../components/Showrooms';
import { SOFAS } from '../components/sofas';
import { SOFA_KEYS } from '../lib/products';


const TICKER = ['Solid wood frames', 'Made in our own workshop', 'Custom sizes and fabrics', 'Sofas · Sectionals · Beds', 'Delivered and set up at home'];

/** The cards sit on the inside of a curve: flat in the middle, swinging toward you at the edges. */
function CurvedRow({ onOpen }: { onOpen: (i: number) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const el = stage.current!;
    let offset = 0;      // how far the row has moved, in px
    let velocity = 0;    // momentum from the wheel, a drag or the page scroll; it fades out
    let dragging = false;
    let lastX = 0;
    const drift = reduceMotion ? 0 : 0.8; // px per frame when left alone
    let speed = drift;   // the steady speed, eased toward target
    let target = drift;  // set by where the mouse hovers

    const tick = () => {
      const W = el.clientWidth;
      const cw = cards.current[0]?.offsetWidth ?? 280;
      const step = cw * 1.06;
      const total = step * SOFAS.length;
      speed += (target - speed) * 0.06;
      if (!dragging) { offset -= speed + velocity; velocity *= 0.94; }
      cards.current.forEach((card, i) => {
        if (!card) return;
        // place the card on the loop, then measure from the centre of the stage
        let x = (((i * step + offset) % total) + total) % total - total / 2 + step / 2;
        const u = x / (W / 2);                     // -1 at the left edge, 1 at the right
        const a = Math.min(Math.abs(u), 1.5);
        const rot = -Math.sign(u) * Math.min(a * 34, 48); // the edges turn toward the middle
        const z = a * a * 150;                     // and come closer
        x += -Math.sign(u) * a * a * cw * 0.16;    // tuck them in so the gaps stay even
        card.style.transform = `translate3d(${x - cw / 2}px, 0, ${z}px) rotateY(${rot}deg)`;
        card.style.zIndex = String(100 + Math.round(z));
        card.style.opacity = a > 1.35 ? String(Math.max(0, 1 - (a - 1.35) * 5)) : '1';
      });
    };
    gsap.ticker.add(tick);

    // drag to explore
    let downX = 0, downY = 0;
    const cardAt = (x: number, y: number) => {
      const c = document.elementFromPoint(x, y)?.closest<HTMLElement>('.sofa-card');
      return c ? Number(c.dataset.index) : null;
    };
    const down = (e: PointerEvent) => { downX = e.clientX; downY = e.clientY; dragging = true; lastX = e.clientX; velocity = 0; el.setPointerCapture(e.pointerId); el.classList.add('cursor-grabbing'); };
    const move = (e: PointerEvent) => {
      if (dragging) { const dx = e.clientX - lastX; lastX = e.clientX; offset += dx; velocity = -dx; return; }
      if (e.pointerType !== 'mouse') return;
      // hover steering: right side moves the row left, left side moves it right, the middle holds it still
      const r = el.getBoundingClientRect();
      const u = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      const dead = 0.14;
      target = Math.abs(u) < dead ? 0 : Math.sign(u) * ((Math.abs(u) - dead) / (1 - dead)) ** 1.5 * 12;
    };
    const up = (e: PointerEvent) => {
      dragging = false; el.classList.remove('cursor-grabbing');
      // a click (or tap) that didn't drag opens that sofa's details
      if (e.type === 'pointerup' && e.button === 0 && Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
        const i = cardAt(e.clientX, e.clientY); if (i !== null) onOpen(i);
      }
    };
    const leave = () => { target = drift; };
    // the up/down wheel scrolls the page as normal (and the page scroll nudges the row, below);
    // only a sideways trackpad swipe is taken by the row
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      velocity = gsap.utils.clamp(-60, 60, velocity + e.deltaX * (e.deltaMode === 1 ? 0.8 : 0.035));
    };
    el.addEventListener('pointerleave', leave);
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);

    // scrolling the page pushes the row along too
    const st = ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top',
      onUpdate: (s) => { velocity += (gsap.utils.clamp(-12, 12, s.getVelocity() / 260) - velocity) * 0.25; },
    });

    return () => {
      gsap.ticker.remove(tick);
      st.kill();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('wheel', wheel);
    };
  }, [onOpen]);

  return (
    <div ref={stage} data-lenis-prevent-horizontal className="relative h-[clamp(380px,40vw,540px)] cursor-pointer touch-pan-y active:cursor-grabbing select-none overflow-hidden [perspective:1100px]"
      role="region" aria-label="Sofa catalogue: drag to explore, click a sofa for details">
      <div className="absolute left-1/2 top-1/2 size-0 [transform-style:preserve-3d]">
        {SOFAS.map((s, i) => (
          <article key={s.id} ref={(n) => { cards.current[i] = n; }} data-index={i}
            tabIndex={0} aria-label={`${s.name}: press Enter for details`}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(i); } }}
            className="sofa-card outline-none focus-visible:ring-2 focus-visible:ring-[#E9A27C] absolute top-0 flex aspect-[3/4] w-[clamp(220px,19vw,300px)] -translate-y-1/2 flex-col overflow-hidden rounded-[18px] bg-ink text-paper shadow-[0_30px_60px_-30px_#26301F99] [backface-visibility:hidden]">
            <div className="relative h-[60%] shrink-0">
              <img src={`/sofas/${s.id}.webp`} alt={s.name} draggable={false} loading="lazy"
                className="pointer-events-none size-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent" />
              <span className="absolute left-3 top-3 grid size-8 place-items-center rounded-full bg-ink/80 text-[11px] font-medium backdrop-blur">
                {String(i + 1).padStart(2, '0')}
              </span>
            </div>
            <div className="flex flex-1 flex-col px-5 pb-5">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#E9A27C]">{s.kind}</p>
              <h3 className="mt-1.5 font-serif text-[clamp(20px,1.7vw,26px)] font-light leading-[1.1]">{s.name}</h3>
              <p className="mt-2 text-[13px] leading-snug text-paper/70">{s.text}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}


/** Catalogue: every sofa on a curved, drifting row you can drag. */
export default function CataloguePage({ onNavigate, onOpen }: { onNavigate: (to: Page, section?: string) => void; onOpen: (list: string[], index: number) => void }) {
  const root = useRef<HTMLElement>(null);
  const openSofa = useCallback((i: number) => onOpen(SOFA_KEYS, i), [onOpen]);

  useGSAP(() => {
    if (reduceMotion) return;
    gsap.from('.cat-head > *', { y: 36, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', delay: 0.1 });
    gsap.from('.sofa-card', { opacity: 0, duration: 1.2, stagger: 0.06, ease: 'power2.out', delay: 0.3 });
  }, { scope: root });

  return (
    <main ref={root} id="catalogue" className="overflow-hidden bg-paper pt-[clamp(110px,12vw,150px)]">
      <div className="cat-head gutter flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <p className="mb-3 text-sm font-medium text-ink-soft">Our sofas</p>
          <h1 className="display !text-[clamp(44px,6vw,96px)]">Every sofa. <em>Every room.</em></h1>
        </div>
        <div className="max-w-[34ch] pb-2 text-right">
          <p className="text-[15px] text-ink-soft">Sectionals, two-seaters, curved sofas and beds, all made to order.</p>
          <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-paper">
            <span aria-hidden>↔</span> Drag · click a sofa for details
          </p>
        </div>
      </div>

      <div className="mt-[clamp(16px,3vw,40px)]"><CurvedRow onOpen={openSofa} /></div>
      <WaveRibbon />

      <div className="flex flex-wrap justify-center gap-3 pb-1 pt-2">
        <button type="button" onClick={() => onNavigate('home', 'collections')}
          className="inline-flex items-center gap-3 rounded-full bg-ink py-2 pl-6 pr-2 font-medium text-paper transition-colors hover:bg-rust">
          See the chair collection <span aria-hidden className="grid size-9 place-items-center rounded-full bg-paper text-ink">→</span>
        </button>
        <button type="button" onClick={() => onNavigate('about')}
          className="rounded-full border border-ink/20 px-6 py-3 font-medium transition-colors hover:border-ink">
          About us
        </button>
      </div>

      <FeaturedPieces onOpen={onOpen} />

      {/* scrolling strip */}
      <div className="overflow-hidden bg-ink py-3.5 text-paper">
        <div className="ticker flex w-max">
          {[0, 1].map((k) => (
            <ul key={k} className="flex shrink-0" aria-hidden={k === 1}>
              {[...TICKER, ...TICKER].map((t, i) => (
                <li key={i} className="flex items-center gap-6 pr-6 text-[13px] font-medium uppercase tracking-[0.14em] whitespace-nowrap">
                  {t} <span className="text-[#E9A27C]">✦</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <StartingPrices />
      <Showrooms />
    </main>
  );
}
