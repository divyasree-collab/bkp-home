import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, reduceMotion } from '../lib/scroll';

const TEAM = [
  { id: 'bhanu-kiran-pasula', name: 'Bhanu Kiran Pasula', role: 'Founder & CEO', short: 'Founder' },
  { id: 'rishitha-posina', name: 'Rishitha Posina', role: 'Co-Founder & Director', short: 'Co-Founder' },
  { id: 'alok-raj-pasula', name: 'Alok Raj Pasula', role: 'Chief Operating Officer (COO)', short: 'COO' },
  { id: 'suresh-kiran-kata', name: 'Suresh Kiran Kata', role: 'Chief Financial Officer (CFO)', short: 'CFO' },
];

// every person is drawn twice so two cards can sit on each side of the centre at once
const COPIES = 2;
const SLOTS = TEAM.length * COPIES;
const AUTOPLAY_MS = 3000;

/** where a card sits: 0 is the big centre card, ±1 and ±2 are the portraits beside it */
function layout(d: number, stageW: number) {
  const H = gsap.utils.clamp(260, 420, stageW * 0.3);
  const gap = 14;
  const w0 = Math.min(stageW * (stageW < 640 ? 0.88 : 0.64), H * 1.62);
  const w1 = H * 0.5, h1 = H * 0.72;
  const w2 = H * 0.2, h2 = H * 0.48;
  const a = Math.abs(d), s = Math.sign(d);
  if (a === 0) return { x: -w0 / 2, w: w0, h: H, o: 1, z: 30 };
  if (a === 1) return { x: s > 0 ? w0 / 2 + gap : -w0 / 2 - gap - w1, w: w1, h: h1, o: 1, z: 20 };
  if (a === 2) return { x: s > 0 ? w0 / 2 + gap * 2 + w1 : -w0 / 2 - gap * 2 - w1 - w2, w: w2, h: h2, o: 1, z: 10 };
  // waiting just outside the ends, invisible
  return { x: s > 0 ? w0 / 2 + gap * 3 + w1 + w2 : -w0 / 2 - gap * 3 - w1 - w2 - w2 * 0.6, w: w2 * 0.6, h: h2 * 0.8, o: 0, z: 0 };
}

const offset = (i: number, active: number) => {
  let d = (((i - active) % SLOTS) + SLOTS) % SLOTS;
  if (d > SLOTS / 2) d -= SLOTS;
  return d;
};

/** "Our leadership": a centred carousel; the front card opens wide with the name and role, the others wait beside it. */
export default function Leadership() {
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const first = useRef(true);

  const place = useCallback((animate: boolean) => {
    const W = stage.current?.clientWidth ?? 1000;
    cards.current.forEach((card, i) => {
      if (!card) return;
      const d = offset(i, active);
      const L = layout(d, W);
      const photo = card.querySelector<HTMLElement>('.lead-photo');
      const text = card.querySelector<HTMLElement>('.lead-text');
      const front = d === 0;
      const dur = animate && !reduceMotion ? 0.85 : 0;
      gsap.to(card, {
        x: L.x, yPercent: -50, width: L.w, height: L.h, opacity: L.o, zIndex: L.z,
        borderRadius: front ? 26 : Math.abs(d) === 1 ? 20 : 14,
        duration: dur, ease: 'power3.inOut', overwrite: true,
      });
      gsap.to(photo, { width: front ? '47%' : '100%', duration: dur, ease: 'power3.inOut', overwrite: true });
      // the white panel opens first, then the words arrive
      gsap.to(text, { opacity: front ? 1 : 0, y: front ? 0 : 12, duration: front ? dur * 0.6 : dur * 0.25, delay: front ? dur * 0.7 : 0, ease: 'power2.out', overwrite: true });
      card.setAttribute('aria-hidden', String(Math.abs(d) > 2));
    });
  }, [active]);

  useLayoutEffect(() => { place(!first.current); first.current = false; }, [place]);

  useEffect(() => {
    const onResize = () => place(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [place]);

  // moves on by itself, unless the mouse is over it or motion is reduced
  useEffect(() => {
    if (paused || reduceMotion) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % SLOTS), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [active, paused]);

  const go = (d: number) => setActive((a) => (((a + d) % SLOTS) + SLOTS) % SLOTS);
  const person = active % TEAM.length;

  return (
    <section id="leadership"
      className="relative overflow-hidden pb-[clamp(48px,6vw,88px)] pt-[clamp(24px,3vw,40px)]">
      <div className="gutter text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-soft">Our leadership</p>
        <h2 className="mx-auto mt-3 max-w-[16ch] font-serif text-[clamp(36px,4.6vw,70px)] font-light leading-[1.02] text-ink">
          
          The people behind <em className="text-rust">BKP Homes.</em>
        </h2>
      </div>

      <div ref={stage} role="region" aria-roledescription="carousel" aria-label="Leadership team"
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}
        className="relative mx-auto mt-[clamp(32px,4vw,56px)] h-[clamp(260px,30vw,420px)] w-full max-w-[1400px]">
        {Array.from({ length: SLOTS }, (_, i) => {
          const p = TEAM[i % TEAM.length];
          return (
            <div key={i} ref={(n) => { cards.current[i] = n; }}
              onClick={() => { const d = offset(i, active); if (d !== 0) go(d); }}
              className="absolute left-1/2 top-1/2 cursor-pointer overflow-hidden bg-white shadow-[0_0_0_5px_#ffffffb3,0_0_40px_6px_#ffffff59,0_30px_50px_-30px_#26301F80]">
              {/* name and role, only shown on the front card */}
              <div className="lead-text absolute inset-y-0 left-0 flex w-[53%] flex-col p-[clamp(18px,2.2vw,32px)] opacity-0">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-rust">{String((i % TEAM.length) + 1).padStart(2, '0')} / {String(TEAM.length).padStart(2, '0')}</p>
                <h3 className="mt-3 text-[clamp(22px,2.1vw,32px)] font-semibold leading-[1.1] tracking-tight text-ink">{p.name}</h3>
                <p className="mt-3 font-serif text-[clamp(17px,1.5vw,22px)] italic text-ink-soft">{p.role}</p>
                <div className="mt-auto flex flex-wrap gap-2">
                  <span className="rounded-full bg-linen px-3 py-1 text-[11px] font-medium text-ink">BKP Homes Furniture</span>
                  <span className="rounded-full border border-ink/15 px-3 py-1 text-[11px] font-medium text-ink-soft">{p.short}</span>
                </div>
              </div>
              {/* portrait */}
              <div className="lead-photo absolute inset-y-0 right-0 w-full overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,#FBF5EA_0%,#EADFCB_60%,#D9CBB4_100%)]">
                <img src={`/team/${p.id}.webp`} alt={`Portrait of ${p.name}`} draggable={false}
                  className="absolute bottom-0 left-1/2 h-[96%] w-auto max-w-none -translate-x-1/2 object-contain object-bottom" />
              </div>
            </div>
          );
        })}
      </div>

      {/* arrows to move through the team by hand */}
      <div className="mt-[clamp(24px,3vw,40px)] flex items-center justify-center gap-5">
        <button type="button" onClick={() => go(-1)} aria-label="Previous person"
          className="group grid size-12 place-items-center rounded-full border border-ink/15 bg-white text-ink shadow-[0_10px_24px_-14px_#26301F66] transition-all duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-paper active:scale-95">
          <svg viewBox="0 0 20 20" aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5">
            <path d="M16 10H4M9 5l-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <span className="min-w-[64px] text-center text-[13px] font-medium tabular-nums tracking-[0.12em] text-ink-soft">
          {String(person + 1).padStart(2, '0')} / {String(TEAM.length).padStart(2, '0')}
        </span>
        <button type="button" onClick={() => go(1)} aria-label="Next person"
          className="group grid size-12 place-items-center rounded-full border border-ink/15 bg-white text-ink shadow-[0_10px_24px_-14px_#26301F66] transition-all duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-paper active:scale-95">
          <svg viewBox="0 0 20 20" aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5">
            <path d="M4 10h12M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{TEAM[person].name}, {TEAM[person].role}</p>
    </section>
  );
}
