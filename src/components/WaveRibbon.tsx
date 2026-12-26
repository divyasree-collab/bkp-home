import { useEffect, useRef } from 'react';
import { gsap, reduceMotion, scrollToId } from '../lib/scroll';

// one repeat of the ribbon's message; parts in `hi` are drawn in the highlight colour
const SEGMENT: { t: string; hi?: boolean; star?: boolean }[] = [
  { t: 'Have a room to furnish ' },
  { t: 'like these?', hi: true },
  { t: '  ✦  ', star: true },
  { t: 'Visit a showroom →' },
  { t: '  ✦  ', star: true },
];
const REPEATS = 5;

const VB_W = 1600;   // SVG width
const MID = 120;     // resting height of the ribbon's centre line
const BAND = 88;     // ribbon thickness
const STITCH = 32;   // distance of the dashed stitching from the centre line

/**
 * A stitched fabric ribbon that waves across the page with text flowing along it.
 * Moving the mouse over it pulls a ripple through the ribbon, like a wave on a graph.
 */
export default function WaveRibbon() {
  const svg = useRef<SVGSVGElement>(null);
  const centre = useRef<SVGPathElement>(null);
  const band = useRef<SVGPathElement>(null);
  const stitchA = useRef<SVGPathElement>(null);
  const stitchB = useRef<SVGPathElement>(null);
  const textPath = useRef<SVGTextPathElement>(null);

  useEffect(() => {
    const el = svg.current!;
    let t = 0;               // time, drives the resting wave
    let offset = 0;          // how far the text has flowed
    let mouseX = VB_W / 2;   // pointer position in SVG units
    let mouseY = MID;
    let hover = 0;           // 0 → 1 while the pointer is over the ribbon (eased)
    let hoverTarget = 0;
    let pull = 0;            // vertical pull toward the pointer (eased, springy)
    let pullVel = 0;
    let speed = 1;           // text speed, rises on hover

    const segLen = () => (textPath.current ? textPath.current.getComputedTextLength() / REPEATS : 600);

    const y = (x: number) => {
      // two gentle sine waves make the resting S-curve, which slowly travels sideways
      const base = Math.sin(x / 520 + t * 0.4) * 12 + Math.sin(x / 1100 - t * 0.25) * 9;
      // around the pointer: a bulge toward the mouse plus a ripple that runs outward
      const d = x - mouseX;
      const bell = Math.exp(-(d * d) / (2 * 300 * 300));
      const ripple = Math.sin(d / 90 - t * 5) * 9 * Math.exp(-Math.abs(d) / 300);
      return MID + base + bell * pull + ripple * hover;
    };

    const tick = (_time: number, dt: number) => {
      const s = Math.min(dt, 50) / 1000;
      t += s;
      hover += (hoverTarget - hover) * 0.08;
      // spring the pull toward the pointer's height (or back to flat)
      const want = hoverTarget ? gsap.utils.clamp(-26, 26, (mouseY - MID) * 0.6) : 0;
      pullVel += (want - pull) * 0.06;
      pullVel *= 0.82;
      pull += pullVel;
      speed += ((hoverTarget ? 2.4 : 1) - speed) * 0.05;

      // centre line, then the two stitch lines offset along the normal
      const pts: [number, number][] = [];
      for (let x = -120; x <= VB_W + 120; x += 16) pts.push([x, y(x)]);
      const line = (k: number) =>
        pts.map(([x, yy], i) => {
          const [x2, y2] = pts[Math.min(i + 1, pts.length - 1)];
          const [x0, y0] = pts[Math.max(i - 1, 0)];
          const dx = x2 - x0, dy = y2 - y0, len = Math.hypot(dx, dy) || 1;
          return `${i ? 'L' : 'M'}${(x - (dy / len) * k).toFixed(1)} ${(yy + (dx / len) * k).toFixed(1)}`;
        }).join('');
      const d = line(0);
      centre.current?.setAttribute('d', d);
      band.current?.setAttribute('d', d);
      stitchA.current?.setAttribute('d', line(-STITCH));
      stitchB.current?.setAttribute('d', line(STITCH));

      if (!reduceMotion) {
        offset -= 70 * speed * s;
        const L = segLen();
        if (offset < -L) offset += L;
        textPath.current?.setAttribute('startOffset', offset.toFixed(1));
      }
    };
    if (reduceMotion) tick(0, 0);
    else gsap.ticker.add(tick);

    const toSvg = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouseX = ((e.clientX - r.left) / r.width) * VB_W;
      mouseY = ((e.clientY - r.top) / r.height) * 240;
    };
    const enter = (e: PointerEvent) => { toSvg(e); hoverTarget = 1; };
    const move = (e: PointerEvent) => { toSvg(e); hoverTarget = 1; };
    const leave = () => { hoverTarget = 0; };
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      gsap.ticker.remove(tick);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <button type="button" onClick={() => scrollToId('#showrooms')}
      className="group relative -mt-[clamp(10px,2vw,30px)] block w-full cursor-pointer"
      aria-label="Have a room to furnish like these? Visit a showroom">
      <svg ref={svg} viewBox={`0 0 ${VB_W} 240`} className="block w-full overflow-visible" aria-hidden>
        <defs>
          <filter id="ribbonShadow" filterUnits="userSpaceOnUse" x="-200" y="-120" width="2000" height="480">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#26301F" floodOpacity="0.28" />
          </filter>
          <linearGradient id="ribbonSheen" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#2F3B27" />
            <stop offset="0.5" stopColor="#26301F" />
            <stop offset="1" stopColor="#2F3B27" />
          </linearGradient>
        </defs>
        <path ref={centre} id="ribbonLine" fill="none" />
        <path ref={band} fill="none" stroke="url(#ribbonSheen)" strokeWidth={BAND} filter="url(#ribbonShadow)"
          className="transition-[stroke-width] duration-500 group-hover:[stroke-width:96px]" />
        <path ref={stitchA} fill="none" stroke="#FAF8F3" strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="7 6" />
        <path ref={stitchB} fill="none" stroke="#FAF8F3" strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="7 6" />
        <text dominantBaseline="central" style={{ whiteSpace: 'pre' }} className="fill-paper text-[46px] font-semibold tracking-[-0.01em]">
          <textPath ref={textPath} href="#ribbonLine">
            {Array.from({ length: REPEATS }, (_, k) =>
              SEGMENT.map((p, j) => (
                <tspan key={`${k}-${j}`} className={p.hi ? 'fill-[#E9A27C]' : p.star ? 'fill-[#E9A27C]' : ''}>{p.t}</tspan>
              )),
            )}
          </textPath>
        </text>
      </svg>
    </button>
  );
}
