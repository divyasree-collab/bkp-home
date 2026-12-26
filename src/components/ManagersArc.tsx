import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, reduceMotion } from '../lib/scroll';

const MANAGERS = [
  { id: 'jakeer-hussain', name: 'Jakeer Hussain Shaik Kogatam', role: 'Manager' },
  { id: 'priyanka-jyothi', name: 'Priyanka Jyothi Avula', role: 'Manager' },
  { id: 'aditya-vardhan', name: 'Aditya Vardhan Kata', role: 'Orders Manager' },
  { id: 'naga-dhanasri', name: 'Naga Dhanasri Thirumala', role: 'Leads Manager' },
  { id: 'lakesh-pitla', name: 'Lakesh Pitla', role: 'Complaints Manager' },
  { id: 'praveen-n', name: 'Praveen Nippatlapalli', role: 'Curtains Manager' },
  { id: 'ghouse-mohammed', name: 'Ghouse Mohammed', role: 'Dispatch Manager' },
  { id: 'venkata-sathish', name: 'Venkata Sathish Thumati', role: 'Accounts Manager' },
  { id: 'shekar-reddy', name: 'Shekar Reddy Nerallapally', role: 'Workshop Manager' },
  { id: 'faiyaz-mohammed', name: 'Faiyaz Mohammed', role: 'Workshop Manager' },
];

// each manager appears twice; the portraits fill 300 of the wheel's 360 degrees and the gap sits
// out of sight at the bottom, so six portraits share the visible arc
const SLOTS = MANAGERS.length * 2;
const STEP = 15;            // degrees between two portraits
const SPAN = SLOTS * STEP;  // 300
const SPEED = 7;            // degrees per second, right to left

type Dims = { W: number; R: number; cw: number; ch: number; top: number };

function measure(W: number): Dims {
  const cw = gsap.utils.clamp(92, 160, W * 0.105);
  const ch = cw * 1.22;
  // a big wheel, wider than the page, so only its top shows as a gentle arc
  const R = Math.max(W * 0.62, 420);
  return { W, R, cw, ch, top: 24 };
}

const wrap = (a: number) => ((((a + SPAN / 2) % SPAN) + SPAN) % SPAN) - SPAN / 2;

/** "Our managers": portraits riding round the top of a big wheel. Tap one to stop it and see who it is. */
export default function ManagersArc() {
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGGElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const [dims, setDims] = useState<Dims>(() => measure(1200));
  const [picked, setPicked] = useState<number | null>(null);   // slot index that was tapped
  const state = useRef({ rot: 0, speed: 1, target: 1, hover: false, picked: null as number | null, dimT: 0 });

  useLayoutEffect(() => {
    const fit = () => setDims(measure(stage.current?.clientWidth ?? 1200));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  // the wheel itself: every frame, place each card on the circle
  useEffect(() => {
    const s = state.current;
    const { W, R, cw, ch, top } = dims;
    const cx = W / 2, cy = top + ch / 2 + R;
    // portraits simply ride the circle down and out past the sides of the page: no fading, no cutting
    const edge = (Math.asin(Math.min(1, (W / 2 + cw) / R)) * 180) / Math.PI + 8;
    let lastRot = s.rot, ringAng = 0;

    const draw = () => {
      cards.current.forEach((card, i) => {
        if (!card) return;
        const a = wrap(s.rot + i * STEP);
        const rad = (a * Math.PI) / 180;
        const x = cx + R * Math.sin(rad) - cw / 2;
        const y = cy - R * Math.cos(rad) - ch / 2;
        const on = Math.abs(a) < edge;
        const isPicked = s.picked === i;
        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${a.toFixed(2)}deg) scale(${isPicked ? 1.14 : 1})`;
        card.style.opacity = String(isPicked ? 1 : 1 - 0.55 * s.dimT);
        card.style.zIndex = String(isPicked ? 50 : 40 - Math.round(Math.abs(a)));
        card.style.visibility = on ? 'visible' : 'hidden';
        card.tabIndex = on && Math.abs(a) < edge - 20 ? 0 : -1;
      });
      // the tick dial turns along with the wheel, without jumping when the angle wraps round
      let d = s.rot - lastRot;
      if (d > SPAN / 2) d -= SPAN; else if (d < -SPAN / 2) d += SPAN;
      lastRot = s.rot;
      ringAng = (ringAng + d * 0.6) % 360;
      ring.current?.setAttribute('transform', `rotate(${ringAng.toFixed(2)} ${cx} ${cy})`);
    };

    const tick = (_t: number, dt: number) => {
      const sec = Math.min(dt, 50) / 1000;
      // slows right down while the mouse is over a portrait, stops when one is tapped
      s.target = s.picked !== null ? 0 : s.hover ? 0.18 : 1;
      s.speed += (s.target - s.speed) * 0.06;
      s.dimT += ((s.picked !== null ? 1 : 0) - s.dimT) * 0.1;   // others fade back softly when one is tapped
      s.rot -= SPEED * s.speed * sec;
      if (s.rot < -SPAN) s.rot += SPAN;
      draw();
    };
    draw();
    if (reduceMotion) return;
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); };
  }, [dims]);

  const pick = (i: number) => {
    const s = state.current;
    if (s.picked === i) return release();
    s.picked = i;
    setPicked(i);
    // turn the wheel the short way so the tapped portrait lands at the very top
    const to = s.rot - wrap(s.rot + i * STEP);
    gsap.to(s, { rot: to, duration: reduceMotion ? 0 : 0.9, ease: 'power3.inOut', overwrite: true });
  };
  const release = () => {
    gsap.killTweensOf(state.current);
    state.current.picked = null;
    setPicked(null);
  };

  useEffect(() => {
    if (picked === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') release(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [picked]);

  const { W, R, ch, top } = dims;
  const cy = top + ch / 2 + R;
  const ringR = R - ch / 2 - 30;
  const textTop = top + ch + 74;
  const m = picked === null ? null : MANAGERS[picked % MANAGERS.length];

  return (
    <section id="managers" className="relative overflow-hidden pb-[clamp(40px,5vw,80px)] pt-[clamp(16px,2vw,32px)]">
      <div ref={stage} className="relative mx-auto w-full max-w-[1600px]" style={{ height: textTop + 250 }}>
        {/* the dial of tick marks under the portraits */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            {/* the fade stays put (top of the dial strongest) while the ticks turn underneath it */}
            <linearGradient id="dialFade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={cy - ringR} y2={cy - ringR * 0.45}>
              <stop offset="0" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id="dialMask" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={cy}>
              <rect x="0" y="0" width={W} height={cy} fill="url(#dialFade)" />
            </mask>
          </defs>
          <g mask="url(#dialMask)">
            <g ref={ring}>
              <circle cx={W / 2} cy={cy} r={ringR} fill="none" stroke="#26301F" strokeOpacity="0.5" strokeWidth="16" strokeDasharray="1.4 7.6" />
            </g>
            <circle cx={W / 2} cy={cy} r={ringR - 16} fill="none" stroke="#26301F" strokeOpacity="0.25" strokeWidth="1" />
          </g>
        </svg>

        {Array.from({ length: SLOTS }, (_, i) => {
          const p = MANAGERS[i % MANAGERS.length];
          const isPicked = picked === i;
          return (
            <button key={i} type="button" ref={(n) => { cards.current[i] = n; }}
              onClick={() => pick(i)}
              onPointerEnter={() => { state.current.hover = true; }}
              onPointerLeave={() => { state.current.hover = false; }}
              aria-label={`${p.name}, ${p.role}`} aria-pressed={isPicked}
              style={{ width: dims.cw, height: dims.ch }}
              className={`group absolute left-0 top-0 origin-center cursor-pointer overflow-hidden rounded-[clamp(14px,1.4vw,22px)] bg-[radial-gradient(120%_90%_at_50%_0%,#FBF5EA_0%,#EADFCB_60%,#D9CBB4_100%)] transition-[box-shadow] duration-500 will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rust ${isPicked ? 'shadow-[0_0_0_3px_#B5562F,0_26px_40px_-20px_#26301F99]' : 'shadow-[0_0_0_4px_#ffffffcc,0_22px_36px_-22px_#26301F80] hover:shadow-[0_0_0_4px_#fff,0_30px_44px_-20px_#26301F99]'}`}>
              <img src={`/managers/${p.id}.webp`} alt="" draggable={false} loading="lazy"
                className="absolute bottom-0 left-1/2 h-[104%] w-auto max-w-none -translate-x-1/2 object-contain object-bottom transition-[scale] duration-500 group-hover:scale-[1.06]" />
              <span className="pointer-events-none absolute inset-x-1.5 bottom-1.5 translate-y-[140%] rounded-full bg-white/90 px-2 py-1 text-center text-[10px] font-semibold leading-tight text-ink opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                {p.name.split(' ')[0]}
              </span>
            </button>
          );
        })}

        {/* words in the middle of the wheel */}
        <div className="absolute inset-x-0 mx-auto flex max-w-[620px] flex-col items-center px-5 text-center" style={{ top: textTop }}>
          <p className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ink-soft shadow-sm">
            <span aria-hidden className="text-rust">✦</span> Our managers
          </p>

          {m ? (
            <div key={picked} className="mgr-info mt-4 flex flex-col items-center">
              <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-rust">{m.role}</p>
              <h2 className="mt-2 font-serif text-[clamp(32px,4vw,58px)] font-light leading-[1.04] text-ink">{m.name}</h2>
              <p className="mt-3 text-[14px] text-ink-soft">Part of the BKP Homes Furniture team.</p>
              <button type="button" onClick={release}
                className="group mt-6 inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3 text-[14px] font-medium text-paper transition-colors hover:bg-rust">
                <svg viewBox="0 0 20 20" aria-hidden className="size-4"><path d="M6 4.5v11l9-5.5z" fill="currentColor" /></svg>
                Keep the wheel moving
              </button>
            </div>
          ) : (
            <div className="mgr-info mt-4 flex flex-col items-center">
              <h2 className="font-serif text-[clamp(34px,4.4vw,64px)] font-light leading-[1.02] text-ink">
                The hands that keep <em className="text-rust">every order moving.</em>
              </h2>
              <p className="mt-4 max-w-[44ch] text-[clamp(14px,1.1vw,16px)] leading-relaxed text-ink-soft">
                From your first enquiry to the day your furniture arrives, these are the people looking after it.
                Tap a portrait to meet them.
              </p>
            </div>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{m ? `${m.name}, ${m.role}` : ''}</p>
    </section>
  );
}
