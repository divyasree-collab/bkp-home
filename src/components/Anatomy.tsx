import { Fragment, useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger, reduceMotion } from '../lib/scroll';
import SofaCutaway, { PHOTO, partOf, zonesOf } from './SofaCutaway';

// the sofa's box inside /hero.webp (1376 × 768), and the aspect of the cut-out /sofa.webp
const HERO = { w: 1376, h: 768, sofa: { x: 364, y: 474, w: 596, h: 269 } };
const PHOTO_RATIO = PHOTO.w / PHOTO.h;

type Part = { i: number; name: string; where: string; text: string; specs: [string, string][] };
// the six parts, numbered as marked on the reference sofa
const PARTS: Part[] = [
  { i: 1, name: 'Comfort foam', where: 'Left seat', text: 'A soft topper over a firmer core inside every seat cushion, for that first gentle sink.', specs: [['Topper', 'Soft polyurethane, 5 cm'], ['Core', 'HR foam, 8 cm'], ['Feel', 'Medium-soft']] },
  { i: 2, name: 'Pocket springs', where: 'Right seat', text: 'Individually wrapped coils inside the seat, each moving on its own to support every point of pressure.', specs: [['Material', 'Tempered steel'], ['Coils', '35 per seat'], ['Height', '15 cm']] },
  { i: 3, name: 'High-density foam', where: 'Left back', text: 'A firm blue foam core in the back and its cushions that keeps its shape for years.', specs: [['Material', 'HR foam'], ['Thickness', '12 cm'], ['Density', '40 kg/m³']] },
  { i: 4, name: 'Elastic webbing', where: 'Right back', text: 'Green interwoven straps stretched across the back frame that flex with you and spring back.', specs: [['Material', 'Rubberised webbing'], ['Strips', '8, woven'], ['Stretch', '8%']] },
  { i: 5, name: 'Solid wood frame', where: 'Arms', text: 'Kiln-dried hardwood posts, rails and spindles, glued, dowelled and screwed at every joint.', specs: [['Wood', 'Sheesham'], ['Joints', 'Dowel & glue'], ['Warranty', '15 years']] },
  { i: 6, name: 'Slatted base', where: 'Base', text: 'Spaced wooden slats under the seat carry the cushions and let the sofa breathe, on splayed oak legs.', specs: [['Slats', '13, beech'], ['Legs', 'Solid oak'], ['Height', '19 cm legs']] },
];
const byIndex = (i: number) => PARTS.find((l) => l.i === i)!;

export default function Anatomy() {
  const root = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const fit = useRef<HTMLDivElement>(null);     // the sofa photo and its cut-away windows, sized to fit
  const flyer = useRef<HTMLImageElement>(null); // the photo that travels down from the home page
  const box = useRef<HTMLDivElement>(null);
  const [hoverZone, setHoverZone] = useState(-1); // zone under the pointer
  const [pinned, setPinned] = useState(-1);       // part chosen in the list

  // what is open: the zone under the pointer, otherwise the part chosen in the list
  const open = hoverZone >= 0 ? [hoverZone] : pinned >= 0 ? zonesOf(pinned) : [];
  const active = hoverZone >= 0 ? partOf(hoverZone) : pinned;

  // fit the photo inside its cell, keeping its proportions
  useEffect(() => {
    const cell = box.current!, el = fit.current!;
    const size = () => {
      const w = Math.min(cell.clientWidth, cell.clientHeight * PHOTO_RATIO);
      el.style.width = `${w}px`;
      el.style.height = `${w / PHOTO_RATIO}px`;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cell);
    return () => ro.disconnect();
  }, []);

  useGSAP(() => {
    const img = flyer.current!, wrap = fit.current!;
    const setStage = (o: number) => { wrap.style.opacity = String(o); };
    if (reduceMotion) { setStage(1); img.style.display = 'none'; }
    else setStage(0); // the sofa here appears once the travelling photo has landed on it

    // where the sofa is in the home photo, and where it rests in this section, both in viewport px
    const from = () => {
      const h = document.querySelector<HTMLImageElement>('#home img');
      if (!h) return null;
      const R = h.getBoundingClientRect();
      const sc = Math.max(R.width / HERO.w, R.height / HERO.h);
      const ox = (R.width - HERO.w * sc) * 0.5, oy = (R.height - HERO.h * sc) * 0.4; // object-position 50% 40%
      return { x: R.left + ox + HERO.sofa.x * sc, y: R.top + oy + HERO.sofa.y * sc, w: HERO.sofa.w * sc, h: HERO.sofa.h * sc };
    };
    const to = () => {
      const r = wrap.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    };
    const place = (t: number) => {
      const a = from(), b = to();
      if (!a || !b.w) { img.style.opacity = '0'; return; }
      const e = gsap.parseEase('power2.inOut')(t);
      const x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e, w = a.w + (b.w - a.w) * e;
      img.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      img.style.width = `${w}px`;
    };

    // as the anatomy section rises, the sofa leaves the home photo and glides into place here
    // measured from the top of the home section, so it stays hidden until you actually scroll
    // (a phone's address bar sliding away must not start it)
    ScrollTrigger.create({
      trigger: document.getElementById('home') ?? root.current, start: 'top top', end: 'bottom top',
      onUpdate: (s) => {
        if (reduceMotion) return;
        const p = s.progress;
        const fade = Math.max(0, (p - 0.9) / 0.1); // last stretch: hand over to the sofa resting here
        place(p);
        img.style.opacity = p > 0.01 ? String(1 - fade) : '0';
        setStage(fade);
      },
      onLeave: () => { if (!reduceMotion) { img.style.opacity = '0'; setStage(1); } },
      onLeaveBack: () => { if (!reduceMotion) { img.style.opacity = '0'; setStage(0); } },
    });
  }, { scope: root });

  // pointing at a zone opens just that zone and names it in a small pill by the pointer
  const onZone = (z: number, e: React.PointerEvent | null) => {
    setHoverZone(z);
    const el = tag.current;
    if (!el) return;
    if (z < 0 || !e) { el.style.opacity = '0'; return; }
    const r = box.current!.getBoundingClientRect();
    el.textContent = byIndex(partOf(z)).name;
    el.style.opacity = '1';
    el.style.left = e.clientX - r.left + 'px';
    el.style.top = e.clientY - r.top + 'px';
  };

  return (
    <section id="anatomy" ref={root} className="bg-paper">
      <div ref={inner} className="gutter grid h-svh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] gap-x-[clamp(20px,4vw,64px)] pb-[calc(90px+env(safe-area-inset-bottom))] pt-[84px] lg:pb-8 md:grid-cols-[1.6fr_1fr] md:grid-rows-[auto_1fr] md:pt-24">
        <div className="md:col-span-2">
          <p className="mb-3.5 text-sm font-medium text-ink-soft">The anatomy</p>
          <h2 className="display">Under the <em>surface.</em></h2>
          <p className="mt-3.5 max-w-[46ch] text-ink-soft">Point at any part of the sofa, or choose one from the list, to see what is inside it.</p>
        </div>
        <div ref={box} className="relative grid min-h-0 place-items-center">
          <div ref={fit} className="relative">
            <img src="/sofa.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full select-none" draggable={false} />
            <SofaCutaway open={open} onZone={onZone} />
          </div>
          <div ref={tag} className="pointer-events-none absolute translate-x-3 -translate-y-[130%] whitespace-nowrap rounded-full bg-[#1f2420] px-2.5 py-1 font-sans text-[11px] font-medium tracking-wide text-white opacity-0 shadow-lg transition-opacity" />
        </div>
        <ol aria-label="The six parts of the sofa" className="max-h-[32svh] self-center overflow-auto md:max-h-full">
          {PARTS.map((l) => {
            const on = active === l.i;
            return (
              <li key={l.i} className={`border-t border-ink/10 ${on ? 'is-active' : ''}`}>
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setPinned(pinned === l.i ? -1 : l.i)}
                  className={`flex w-full items-baseline gap-3.5 py-3 text-left font-serif text-[clamp(18px,1.6vw,22px)] leading-tight transition-colors ${on ? 'italic text-ink' : active > 0 ? 'text-ink/35' : 'text-ink-soft'}`}
                >
                  <span className={`min-w-5 font-sans text-xs font-medium not-italic ${on ? 'text-rust' : 'text-ink/50'}`}>{String(l.i).padStart(2, '0')}</span>
                  {l.name}
                  <span className="ml-auto font-sans text-xs not-italic text-ink/45">{l.where}</span>
                </button>
                <div className="layer-detail text-sm text-ink-soft">
                  <p className="max-w-[40ch] pl-[34px]">{l.text}</p>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 pb-3.5 pl-[34px] pt-2.5">
                    {l.specs.map(([k, v]) => (
                      <Fragment key={k}><dt className="text-ink/50">{k}</dt><dd className="text-ink">{v}</dd></Fragment>
                    ))}
                  </dl>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <img
        ref={flyer}
        src="/sofa.webp"
        alt=""
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-40 h-auto max-w-none opacity-0 will-change-transform"
      />
    </section>
  );
}
