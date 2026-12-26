import { useEffect, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, reduceMotion } from '../lib/scroll';
import { CHAIRS, chairSrc, formatINR } from './chairs';

/**
 * The chairs stand round the edge of a stadium-shaped platform seen in perspective. Scrolling carries
 * them once round it: chairs at the back are smaller and dimmer, chairs at the front come forward.
 * Clicking a chair opens it up close.
 */
export default function Collections({ onPick, onCatalogue }: { onPick: (i: number) => void; paused?: boolean; onCatalogue: () => void }) {
  const root = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLDivElement>(null);
  const inlay = useRef<HTMLDivElement>(null);
  const floor = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLAnchorElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const shadows = useRef<(HTMLDivElement | null)[]>([]);
  const geo = useRef({ cx: 0, cy: 0, a: 0, b: 0, k: 0.42, pw: 0 });
  const offset = useRef({ now: 0, target: 0 });
  const hover = useRef(-1);

  // where every chair stands for the current turn of the ring
  const place = () => {
    const { cx, cy, a, b, k, pw } = geo.current;
    if (!pw) return;
    const R = b * 0.66, Ls = a * 0.82 - R;              // the chairs' track: a stadium inside the platform's edge
    const P = 4 * Ls + 2 * Math.PI * R;
    CHAIRS.forEach((c, i) => {
      let s = (((i / CHAIRS.length) * P + offset.current.now * P) % P + P) % P;
      let x: number, y: number;
      if (s < 2 * Ls) { x = -Ls + s; y = R; }                                   // front straight, left to right
      else if ((s -= 2 * Ls) < Math.PI * R) { const t = s / R; x = Ls + Math.sin(t) * R; y = Math.cos(t) * R; } // right end
      else if ((s -= Math.PI * R) < 2 * Ls) { x = Ls - s; y = -R; }           // back straight, right to left
      else { s -= 2 * Ls; const t = s / R; x = -Ls - Math.sin(t) * R; y = -Math.cos(t) * R; }               // left end
      const depth = (y + R) / (2 * R);                    // 0 at the back, 1 at the front
      const scale = 0.7 + 0.34 * depth;
      const h = pw * 0.23 * c.h * scale;
      const el = items.current[i], sh = shadows.current[i];
      if (!el || !sh) return;
      const lift = hover.current === i ? -h * 0.05 : 0;
      el.style.transform = `translate3d(${cx + x}px, ${cy + y * k + lift}px, 0)`;
      el.querySelector('img')!.style.height = `${h}px`;
      el.style.zIndex = String(10 + Math.round(depth * 100));
      el.style.filter = `brightness(${0.86 + 0.14 * depth}) saturate(${0.85 + 0.15 * depth})`;
      sh.style.transform = `translate3d(${cx + x}px, ${cy + y * k}px, 0) translate(-50%, -50%)`;
      sh.style.width = `${h * 0.78}px`;
      sh.style.height = `${h * 0.13}px`;
      sh.style.zIndex = String(9 + Math.round(depth * 100));
    });
    if (hover.current >= 0) showLabel(hover.current);
  };

  const showLabel = (i: number) => {
    const el = items.current[i], tag = label.current;
    if (!el || !tag || !stage.current) return;
    const r = el.getBoundingClientRect(), s = stage.current.getBoundingClientRect();
    tag.style.transform = `translate(${r.left + r.width / 2 - s.left}px, ${r.top - s.top - 10}px) translate(-50%, -100%)`;
  };

  // size the platform to the space it has
  useEffect(() => {
    const st = stage.current!;
    const size = () => {
      const W = st.clientWidth, H = st.clientHeight;
      const pw = Math.min(W * 0.94, H * 2.5);
      const a = pw / 2, b = pw * 0.25, k = 0.4, hb = b * k, cx = W / 2, cy = H * 0.6, T = pw * 0.024;
      geo.current = { cx, cy, a, b, k, pw };
      const shape = (el: HTMLDivElement | null, w: number, hh: number, dy = 0) => {
        if (!el) return;
        Object.assign(el.style, { left: `${cx - w / 2}px`, top: `${cy - hh / 2 + dy}px`, width: `${w}px`, height: `${hh}px`, borderRadius: `${(hh / k) / 2}px / ${hh / 2}px` });
      };
      shape(top.current, 2 * a, 2 * hb);
      shape(side.current, 2 * a, 2 * hb, T);
      shape(inlay.current, 2 * a * 0.9, 2 * hb * 0.8);
      shape(floor.current, 2 * a * 1.06, 2 * hb * 1.25, T * 2.2);
      // the catalogue button rests just under the platform's front rim, never past the bottom of the stage
      if (cta.current) cta.current.style.top = `${Math.min(cy + hb + T + 18, H - cta.current.offsetHeight - 4)}px`;
      place();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(st);
    return () => ro.disconnect();
  }, []);

  useGSAP(() => {
    ScrollTrigger.create({
      // a long pin so the platform turns gently: about one chair per scroll rather than the whole ring in two
      trigger: root.current, start: 'top top', end: '+=480%', pin: inner.current, scrub: true,
      onUpdate: (s) => { offset.current.target = s.progress; },
    });
    // ease towards the scroll position, so the chairs glide rather than jump
    const tick = () => {
      const o = offset.current;
      const d = o.target - o.now;
      if (Math.abs(d) < 0.0001 && !reduceMotion) return;
      o.now = reduceMotion ? o.target : o.now + d * 0.12;
      place();
    };
    gsap.ticker.add(tick);
    // the chairs rise onto the platform as the section arrives
    if (!reduceMotion) {
      gsap.from('.chair-img', { y: 40, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 70%' } });
    }
    return () => gsap.ticker.remove(tick);
  }, { scope: root });

  const enter = (i: number) => {
    hover.current = i;
    const tag = label.current;
    if (tag) {
      tag.innerHTML = `<strong class="font-serif text-[17px] font-normal">${CHAIRS[i].name}</strong><span class="ml-2 text-ink-soft">${formatINR(CHAIRS[i].price)}</span>`;
      tag.style.opacity = '1';
    }
    place();
  };
  const leave = () => {
    hover.current = -1;
    if (label.current) label.current.style.opacity = '0';
    place();
  };

  return (
    <section id="collections" ref={root} className="bg-gradient-to-b from-[#F4F2EE] to-[#ECE9E3]">
      <div ref={inner} className="gutter flex h-svh flex-col pb-[calc(90px+env(safe-area-inset-bottom))] pt-[84px] lg:pb-6 md:pt-24">
        <h2 className="display text-center">The chair <em>collection.</em></h2>
        <p className="mx-auto mt-3.5 max-w-[46ch] text-center text-ink-soft">Scroll to turn the platform. Choose a chair to see it up close.</p>
        <div ref={stage} className="relative min-h-0 flex-1">
          {/* the platform: a soft floor shadow, the edge, the top and a paler inlay */}
          <div ref={floor} aria-hidden className="absolute bg-black/15 blur-2xl" />
          <div ref={side} aria-hidden className="absolute bg-[linear-gradient(#b9b8b3,#a4a39e)]" />
          <div ref={top} aria-hidden className="absolute bg-[radial-gradient(ellipse_at_50%_35%,#dcdbd7,#c9c8c3)] shadow-[inset_0_2px_0_#ffffff80]" />
          <div ref={inlay} aria-hidden className="absolute bg-[radial-gradient(ellipse_at_50%_30%,#f1f0ec,#e2e1dc)] shadow-[0_0_0_1px_#00000010]" />

          {CHAIRS.map((c, i) => (
            <div key={`s${c.id}`} ref={(el) => { shadows.current[i] = el; }} aria-hidden
              className="pointer-events-none absolute left-0 top-0 rounded-[50%] bg-black/35 blur-[6px]" />
          ))}
          {CHAIRS.map((c, i) => (
            <button
              key={c.id}
              ref={(el) => { items.current[i] = el; }}
              type="button"
              aria-label={`${c.name}, ${formatINR(c.price)}. Open details`}
              onClick={() => onPick(i)}
              onPointerEnter={() => enter(i)}
              onPointerLeave={leave}
              onFocus={() => enter(i)}
              onBlur={leave}
              className="absolute left-0 top-0 size-0 cursor-pointer overflow-visible border-0 bg-transparent p-0 will-change-transform focus-visible:outline-none"
            >
              {/* the wrapper stands the chair on its feet; the image inside is free to animate */}
              <span className="block -translate-x-1/2 -translate-y-full">
                <img src={chairSrc(c)} alt="" draggable={false} className="chair-img block w-auto max-w-none select-none" />
              </span>
            </button>
          ))}
          {/* sits on the front rim of the platform, above the chairs passing behind it */}
          <a ref={cta} href="/catalogue" onClick={(e) => { e.preventDefault(); onCatalogue(); }}
            className="group absolute left-1/2 z-[150] inline-flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full bg-ink py-2 pl-5 pr-2 text-[14px] font-medium text-paper shadow-[0_14px_30px_-12px_#26301F99] transition-colors hover:bg-rust md:text-[15px]">
            View full catalogue
            <span aria-hidden className="grid size-8 place-items-center rounded-full bg-paper text-ink transition-transform duration-300 group-hover:translate-x-0.5">
              <svg viewBox="0 0 20 20" className="size-4"><path d="M4 10h11M11 5.5 15.5 10 11 14.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          </a>
          <div ref={label} aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-[200] whitespace-nowrap rounded-full bg-white px-4 py-2 text-[13px] opacity-0 shadow-[0_10px_30px_-10px_#26301F55] transition-opacity" />
        </div>
      </div>
    </section>
  );
}
