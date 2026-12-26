// The original sofa photo with six (seven, counting both arms) zones traced on it. Pointing at a zone opens
// a window cut exactly to that zone's outline and shows what is inside; everything else stays the photo.
// All coordinates are pixels of /sofa.webp (1080 × 488).
import { useRef, type ReactNode } from 'react';

export const PHOTO = { w: 1080, h: 488 };
export const partOf = (zone: number) => (zone === 7 ? 5 : zone);
/** zones that show a listed part (the frame lives in both arms) */
export const zonesOf = (part: number) => (part === 5 ? [5, 7] : [part]);

// outlines traced on the photo
const OUTLINE: Record<number, string> = {
  1: 'M106,228 Q106,200 140,200 L520,200 Q538,200 538,222 L538,318 Q538,332 520,332 L126,332 Q106,332 106,312 Z',
  2: 'M542,222 Q542,200 562,200 L940,200 Q972,200 974,230 L976,312 Q976,332 955,332 L560,332 Q542,332 542,318 Z',
  3: 'M122,26 Q122,6 144,6 L518,6 Q538,6 538,26 L538,200 L160,200 L158,124 Q150,100 122,96 Z',
  4: 'M542,26 Q542,6 562,6 L934,6 Q955,6 955,28 L955,96 Q928,102 920,124 L918,200 L542,200 Z',
  5: 'M918,204 L922,130 Q930,102 975,98 L1020,98 Q1056,104 1058,145 L1056,370 Q1054,384 1040,384 L976,384 L976,240 Q970,212 918,204 Z',
  6: 'M106,334 L974,334 L974,384 L1040,384 L1038,398 L42,398 L40,384 L106,384 Z',
  7: 'M8,145 Q10,104 48,98 L100,96 Q150,100 156,130 L160,204 Q110,212 106,240 L106,384 L20,384 Q6,384 6,370 Z',
};
// the legs count as the base when pointed at, but the window never covers them
const LEGS = 'M62,398 L100,398 L96,478 L74,478 Z M126,398 L152,398 L150,422 L128,422 Z M926,398 L952,398 L950,422 L928,422 Z M978,398 L1018,398 L1006,478 L988,478 Z';

const range = (a: number, b: number, step: number) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);

/** a coil spring standing at x, from top to bottom */
function Spring({ x, top, bottom, back = false }: { x: number; top: number; bottom: number; back?: boolean }) {
  const turns = 6, step = (bottom - top) / turns;
  return (
    <g opacity={back ? 0.4 : 1}>
      <rect x={x - 14} y={top - 4} width={28} height={bottom - top + 8} rx={10} fill="#f4f1ec" stroke="#d6cfc3" strokeWidth={1.2} />
      {range(0, turns, 1).map((k) => (
        <ellipse key={k} cx={x} cy={top + k * step} rx={10} ry={3.4} fill="none" stroke="#7f8b98" strokeWidth={2.4} />
      ))}
      <path d={range(0, turns - 1, 1).map((k) => `M${x - 10},${top + k * step} L${x + 10},${top + (k + 1) * step}`).join(' ')} stroke="#9aa5b1" strokeWidth={2} />
    </g>
  );
}

/** an arm frame inside the box x0..x1 (outer side first) */
function ArmFrame({ outer, inner }: { outer: number; inner: number }) {
  const l = Math.min(outer, inner), r = Math.max(outer, inner);
  return (
    <g>
      <path d={`M${l + 8},150 Q${(l + r) / 2},92 ${r - 6},140`} fill="none" stroke="url(#wood)" strokeWidth={22} strokeLinecap="round" />
      <rect x={l + 10} y={130} width={20} height={248} rx={6} fill="url(#wood)" />
      <rect x={r - 30} y={140} width={20} height={238} rx={6} fill="url(#wood)" />
      <rect x={l + 10} y={352} width={r - l - 20} height={18} rx={5} fill="url(#wood)" />
      {range(l + 46, r - 44, 20).map((x) => <rect key={x} x={x} y={138} width={9} height={216} rx={3} fill="#e7ae63" stroke="#b8732c" strokeWidth={1} />)}
    </g>
  );
}

const INSIDE: Record<number, ReactNode> = {
  // 1 · comfort foam in the seat cushion: quilted topper, soft foam, firm base layer
  1: (
    <g>
      <rect x={112} y={206} width={420} height={40} rx={14} fill="#f7eedb" />
      <path d={range(130, 510, 38).map((x) => `M${x},214 q19,22 38,0`).join(' ')} fill="none" stroke="#e3d3b2" strokeWidth={2} />
      <rect x={112} y={248} width={420} height={46} rx={10} fill="url(#pores-yellow)" />
      <rect x={112} y={296} width={420} height={30} rx={10} fill="#8fb6de" />
    </g>
  ),
  // 2 · pocket springs in the seat cushion
  2: (
    <g>
      {range(575, 950, 34).map((x) => <Spring key={`b${x}`} x={x + 17} top={210} bottom={300} back />)}
      {range(575, 950, 34).map((x) => <Spring key={x} x={x} top={222} bottom={322} />)}
    </g>
  ),
  // 3 · high-density foam in the back
  3: (
    <g>
      <rect x={130} y={14} width={400} height={182} rx={16} fill="#f3ecdf" />
      <rect x={142} y={24} width={376} height={164} rx={12} fill="url(#pores-blue)" />
    </g>
  ),
  // 4 · green elastic webbing on the back frame
  4: (
    <g>
      <rect x={556} y={16} width={386} height={178} rx={8} fill="none" stroke="url(#wood)" strokeWidth={16} />
      {range(590, 900, 66).map((x) => <rect key={x} x={x} y={20} width={34} height={172} rx={3} fill="#2f9a58" />)}
      {range(42, 170, 40).map((y, row) => (
        <g key={y}>
          <rect x={566} y={y} width={366} height={24} rx={3} fill="#46b46f" />
          {/* woven: every other crossing the vertical strap passes over */}
          {range(590, 900, 66).filter((_, i) => (i + row) % 2 === 0).map((x) => <rect key={x} x={x} y={y - 1} width={34} height={26} fill="#2f9a58" />)}
        </g>
      ))}
    </g>
  ),
  // 5 / 7 · solid wood frame in the arms
  5: <ArmFrame outer={1050} inner={926} />,
  7: <ArmFrame outer={12} inner={152} />,
  // 6 · slatted base: slat ends between the rails
  6: (
    <g>
      <rect x={100} y={334} width={880} height={64} fill="#5d3d24" />
      {range(116, 960, 30).map((x) => <rect key={x} x={x} y={344} width={18} height={36} rx={2} fill="#dcae73" />)}
      <rect x={42} y={382} width={996} height={16} rx={3} fill="url(#wood)" />
      <rect x={100} y={334} width={880} height={9} fill="url(#wood)" />
    </g>
  ),
};

type Props = {
  /** zones that are open now */
  open: number[];
  /** the zone under the pointer (or -1), with the pointer event for placing the name tag */
  onZone: (zone: number, e: React.PointerEvent | null) => void;
};

export default function SofaCutaway({ open, onZone }: Props) {
  // moving from one zone straight into the next fires leave then enter: wait a moment before closing,
  // so passing over an edge never makes the sofa blink shut and open again
  const leaving = useRef<number | undefined>(undefined);
  const enter = (z: number) => (e: React.PointerEvent) => { window.clearTimeout(leaving.current); onZone(z, e); };
  const leave = () => {
    window.clearTimeout(leaving.current);
    leaving.current = window.setTimeout(() => onZone(-1, null), 120);
  };

  return (
    <svg viewBox={`0 0 ${PHOTO.w} ${PHOTO.h}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eaa955" />
          <stop offset="1" stopColor="#c7792b" />
        </linearGradient>
        <pattern id="pores-yellow" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill="#f2d27e" />
          <circle cx="4" cy="4" r="1.6" fill="#ddb55a" /><circle cx="11" cy="10" r="1.2" fill="#ddb55a" />
        </pattern>
        <pattern id="pores-blue" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill="#7fb0e0" />
          <circle cx="4" cy="5" r="1.7" fill="#5f93c8" /><circle cx="11" cy="11" r="1.3" fill="#5f93c8" />
        </pattern>
        <filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter>
        {Object.entries(OUTLINE).map(([z, d]) => <clipPath key={z} id={`zone-${z}`}><path d={d} /></clipPath>)}
      </defs>

      {/* the open windows: pale inside, a soft shadow along the cut edge, then the structure */}
      {Object.keys(OUTLINE).map(Number).map((z) => (
        <g key={z} className="transition-opacity duration-300 ease-out" style={{ opacity: open.includes(z) ? 1 : 0 }} pointerEvents="none">
          <g clipPath={`url(#zone-${z})`}>
            <rect width={PHOTO.w} height={PHOTO.h} fill="#f3efe8" />
            {INSIDE[z]}
            <path d={OUTLINE[z]} fill="none" stroke="#3b2f22" strokeOpacity={0.35} strokeWidth={16} filter="url(#soft)" />
          </g>
          <path d={OUTLINE[z]} fill="none" stroke="#fffaf2" strokeWidth={2.5} />
        </g>
      ))}

      {/* where the pointer is tested: exactly the traced outlines */}
      {Object.entries(OUTLINE).map(([z, d]) => (
        <path key={z} d={z === '6' ? `${d} ${LEGS}` : d} fill="transparent" pointerEvents="all" style={{ cursor: 'crosshair' }}
          onPointerEnter={enter(+z)} onPointerMove={enter(+z)} onPointerLeave={leave} />
      ))}
    </svg>
  );
}
