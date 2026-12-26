// The "forest to home" story as a painted, lit scene: leafy shaded trees, layered hills with haze,
// a jointed maker (hips, knees, shoulders, elbows) and shaded furniture.
// Ids and classes are animated by Craft.tsx. The ground is at y = 520.
import type { ReactNode } from 'react';

export const GROUND = 520;

/* ---------------------------------------------------------------- helpers */

// deterministic "random" numbers so the scene is identical on every render
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** a shape painted in its colour, then lit from the upper left with a soft overlay */
function Lit({ d, fill, light = 'shadeH' }: { d: string; fill: string; light?: string }) {
  return (
    <>
      <path d={d} fill={fill} />
      <path d={d} fill={`url(#${light})`} />
    </>
  );
}

/* ---------------------------------------------------------------- trees */

const BLOBS: [number, number, number][] = [
  [0, -0.58, 0.42], [-0.42, -0.32, 0.4], [0.44, -0.3, 0.4], [-0.62, 0.12, 0.36], [0.62, 0.14, 0.36],
  [-0.26, 0.3, 0.42], [0.28, 0.3, 0.42], [0, 0.02, 0.48], [-0.22, -0.66, 0.3], [0.3, -0.7, 0.28],
];

/** a broadleaf tree: tapering bark trunk with two limbs, a crown of leafy clumps lit from the left */
function LeafTree({ x, rx, ry, leaf = 'leafA', seed = 1 }: { x: number; rx: number; ry: number; leaf?: string; seed?: number }) {
  const cy = GROUND - 30 - ry;
  const r = rng(seed);
  const tw = rx * 0.13;
  return (
    <g>
      <ellipse cx={x + 10} cy={GROUND + 2} rx={rx * 1.05} ry={9} fill="#2f4a22" opacity={0.28} filter="url(#blur6)" />
      <path
        d={`M${x - tw},${GROUND + 2} Q${x - tw * 0.6},${cy + ry * 0.6} ${x - tw * 0.4},${cy + 6} L${x + tw * 0.4},${cy + 6} Q${x + tw * 0.6},${cy + ry * 0.6} ${x + tw * 1.1},${GROUND + 2} Z`}
        fill="url(#bark)"
      />
      <path d={`M${x - 2},${cy + ry * 0.55} Q${x - rx * 0.35},${cy + ry * 0.2} ${x - rx * 0.45},${cy - 6} M${x + 2},${cy + ry * 0.4} Q${x + rx * 0.3},${cy + ry * 0.1} ${x + rx * 0.42},${cy - 12}`} stroke="#4a3322" strokeWidth={tw * 0.55} fill="none" strokeLinecap="round" />
      <g filter="url(#leafy)">
        {BLOBS.map(([dx, dy, k], i) => (
          <circle key={i} cx={x + dx * rx + (r() - 0.5) * 6} cy={cy + dy * ry + (r() - 0.5) * 6} r={k * rx * (0.92 + r() * 0.16)} fill={`url(#${leaf})`} />
        ))}
        {/* sunlit tips on the left and top */}
        {range(5).map((i) => (
          <circle key={`h${i}`} cx={x - rx * (0.1 + r() * 0.5)} cy={cy - ry * (0.2 + r() * 0.45)} r={rx * (0.12 + r() * 0.1)} fill="#d6e59a" opacity={0.35} />
        ))}
        {/* shade on the lower right */}
        {range(4).map((i) => (
          <circle key={`s${i}`} cx={x + rx * (0.15 + r() * 0.45)} cy={cy + ry * (0.15 + r() * 0.35)} r={rx * (0.14 + r() * 0.1)} fill="#1f3a1a" opacity={0.22} />
        ))}
      </g>
    </g>
  );
}

/** a conifer: tiers of ragged needles, lit side and shadow side */
function Pine({ x, h, w, far = false }: { x: number; h: number; w: number; far?: boolean }) {
  const top = GROUND - 14 - h;
  const tiers = range(6).reverse();
  return (
    <g opacity={far ? 0.75 : 1}>
      <ellipse cx={x + 8} cy={GROUND + 2} rx={w * 0.6} ry={7} fill="#2f4a22" opacity={0.25} filter="url(#blur6)" />
      <rect x={x - w * 0.05} y={GROUND - 22} width={w * 0.1} height={24} fill="url(#bark)" />
      <g filter="url(#needles)">
        {tiers.map((i) => {
          const ty = top + i * h * 0.15, by = ty + h * 0.3, hw = (w / 2) * (0.3 + i * 0.14);
          const pts = range(9).map((j) => `${x + hw - (j * 2 * hw) / 8},${by - (j % 2 ? 7 : 0)}`).join(' L');
          return (
            <g key={i}>
              <path d={`M${x},${ty} L${pts} Z`} fill={far ? 'url(#pineFar)' : 'url(#pine)'} />
              <path d={`M${x},${ty} L${x - hw},${by} L${x - hw * 0.2},${by - 4} Z`} fill="#b9d48c" opacity={0.18} />
            </g>
          );
        })}
      </g>
    </g>
  );
}

/* ---------------------------------------------------------------- people */

type Limb = 'thighL' | 'thighR' | 'shinL' | 'shinR' | 'armL' | 'armR' | 'foreL' | 'foreR';
type Look = { skin: string; hair: string; shirt: string; pants: string; shoe: string; cap?: string; apron?: string; hairStyle?: 'short' | 'bun' | 'long' };

/**
 * A person standing with feet at the origin and facing right. Hips, knees, shoulders and elbows are
 * separate groups (with ids when `ids` is set) so they can bend naturally.
 */
function Figure({ look, ids = false, pose = {}, hand }: { look: Look; ids?: boolean; pose?: Partial<Record<Limb, number>>; hand?: ReactNode }) {
  const id = (n: string) => (ids ? n : undefined);
  const rot = (k: Limb) => (pose[k] ? `rotate(${pose[k]})` : undefined);
  // the leg: a thigh rounded at the front, a knee, a calf that swells at the back, a laced work boot
  const leg = (side: 'L' | 'R') => (
    <g transform="translate(0 -88)">
      <g id={id(`leg${side}`)} transform={rot(`thigh${side}`)}>
        <Lit d="M-8,-3 Q-9,10 -7.5,24 Q-6.5,36 -5.8,44 H5.6 Q7.4,30 8.2,16 Q8.6,4 7.6,-3 Z" fill={look.pants} />
        <path d="M3,6 Q4.4,22 3,38" stroke="#000" strokeOpacity={0.12} strokeWidth={1} fill="none" />
        <g transform="translate(0 43)">
          <g id={id(`shin${side}`)} transform={rot(`shin${side}`)}>
            <circle r={5.9} fill={look.pants} />
            <Lit d="M-5.8,0 Q-8.6,10 -7,22 Q-5.6,32 -4.4,37 H4.2 Q4.4,26 5,14 Q5.6,4 5.8,0 Z" fill={look.pants} />
            <Lit d="M-5.4,33 H4.4 Q6,36.5 10,38 Q15.6,39.6 16,43 V44 H-6.6 V40 Q-6.6,35 -5.4,33 Z" fill={look.shoe} light="shadeV" />
            <path d="M-6.6,43.4 H16.2 V45.6 H-6.6 Z" fill="#14100c" />
            <path d="M3,36 l3,1.4 M5.4,35.2 l2.6,1.6" stroke="#000" strokeOpacity={0.35} strokeWidth={0.7} />
          </g>
        </g>
      </g>
    </g>
  );
  // the arm: a rounded shoulder, a rolled sleeve at the elbow, a tapering forearm and a hand with a thumb
  const arm = (side: 'L' | 'R', x: number) => (
    <g transform={`translate(${x} -140)`}>
      <g id={id(`arm${side}`)} transform={rot(`arm${side}`)}>
        <Lit d="M-6.2,-4 Q0,-9 6.2,-4 Q7,8 5.4,22 L4.8,28 H-4.8 L-5.6,22 Q-7.2,8 -6.2,-4 Z" fill={look.shirt} />
        <path d="M-2,4 Q-3,14 -1,22" stroke="#000" strokeOpacity={0.09} strokeWidth={1.4} fill="none" />
        <g transform="translate(0 27)">
          <g id={id(`fore${side}`)} transform={rot(`fore${side}`)}>
            <Lit d="M-4.4,0 Q-5.2,8 -4,16 Q-3.2,22 -2.8,24 H3 Q3.6,18 4.4,10 Q4.8,4 4.4,0 Z" fill={look.skin} />
            <Lit d="M-5.6,-4 H5.6 V2.4 Q0,4 -5.6,2.4 Z" fill={look.shirt} light="shadeV" />
            <Lit d="M-3.2,23 Q-4.4,30 -2,32.5 Q1.8,34 3.6,31 Q4.6,28 3.4,23 Z" fill={look.skin} />
            <path d="M3,24 Q6,25.5 5.4,28.6 Q4.2,29 3.4,27 Z" fill={look.skin} />
            {side === 'R' && hand}
          </g>
        </g>
      </g>
    </g>
  );
  return (
    <>
      <g style={{ filter: 'brightness(0.78)' }}>{arm('L', -2)}{leg('L')}</g>
      {leg('R')}
      <Lit d="M-11.5,-94 H12 Q13.4,-84 8.6,-79 H-8.6 Q-13.6,-84 -11.5,-94 Z" fill={look.pants} />
      {/* torso in profile: chest forward, a slight curve in the back */}
      <Lit d="M-10,-147 Q-1,-151 7,-148 Q14,-143 14.5,-130 Q14.5,-112 12.5,-96 L12,-87 H-11 Q-13.5,-100 -13.5,-118 Q-14,-138 -10,-147 Z" fill={look.shirt} />
      <path d="M-6,-138 Q-4,-120 -7,-100 M5,-136 Q9,-122 8,-104 M-2,-112 Q2,-108 6,-110" stroke="#000" strokeOpacity={0.08} strokeWidth={1.6} fill="none" />
      <rect x={-11.4} y={-92} width={23.6} height={4} rx={1} fill="#3a2a1e" />
      <rect x={6} y={-92.4} width={4.4} height={4.8} rx={0.8} fill="none" stroke="#c9a46a" strokeWidth={0.9} />
      {look.apron && (
        <>
          <Lit d="M-2,-132 H12.6 Q14.4,-110 13.4,-84 Q5,-80 -3,-83 Z" fill={look.apron} />
          <path d="M0,-132 L-6,-148 M-12,-104 H-1" stroke={look.apron} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M1,-114 H11 V-104 H1 Z" fill="#000" opacity={0.1} />
        </>
      )}
      <Lit d="M-4.6,-157 Q-4,-150 -5,-145 H5.2 Q4.2,-150 4.6,-155 Z" fill={look.skin} />
      <path d="M3,-148.6 L8.4,-142 L10.6,-148 Z" fill={look.shirt} />
      <path d="M3,-148.6 L8.4,-142 L10.6,-148" stroke="#000" strokeOpacity={0.15} strokeWidth={0.8} fill="none" />
      {/* head in profile: cranium, brow, nose, lips, chin and jaw */}
      <path d="M-9.5,-168 Q-10,-178.5 -1,-180 Q9,-181 11.5,-172.5 Q12.2,-170 12,-168.6 L14.6,-163.4 Q15,-162.4 13.4,-162 L12.8,-161.5 Q13.6,-160.4 12.6,-159.6 Q13.2,-158.6 12.4,-157.6 Q12.4,-155.4 10.4,-154 Q7.4,-152.8 4.8,-154 L3,-152 L-4.6,-155 Q-9,-158.6 -9.5,-168 Z" fill={look.skin} />
      <path d="M-9.5,-168 Q-10,-178.5 -1,-180 Q9,-181 11.5,-172.5 Q12.2,-170 12,-168.6 L14.6,-163.4 Q15,-162.4 13.4,-162 L12.8,-161.5 Q13.6,-160.4 12.6,-159.6 Q13.2,-158.6 12.4,-157.6 Q12.4,-155.4 10.4,-154 Q7.4,-152.8 4.8,-154 L3,-152 L-4.6,-155 Q-9,-158.6 -9.5,-168 Z" fill="url(#skinShade)" />
      <path d="M-3,-157.4 Q3,-153.6 9,-154.6" stroke="#5a2e1a" strokeOpacity={0.18} strokeWidth={1.2} fill="none" />
      {look.cap && <path d="M-2,-160 Q2,-154 6,-153.6 Q10,-154 12.4,-157.6 L11,-159.6 Q6,-157 -2,-160 Z" fill={look.hair} opacity={0.22} />}
      <ellipse cx={-1.4} cy={-165} rx={2.7} ry={3.9} fill={look.skin} />
      <path d="M-1.4,-167.4 Q0.4,-165 -1,-162.6" stroke="#5a2e1a" strokeOpacity={0.35} strokeWidth={0.8} fill="none" />
      <path d="M6.4,-167.4 Q8.4,-168.8 10,-167.2 Q8.4,-166.3 6.4,-167.4 Z" fill="#fff" opacity={0.85} />
      <circle cx={8.6} cy={-167.4} r={0.95} fill="#2a1d14" />
      <path d="M5.6,-170.6 Q8.4,-172 11,-170.4" stroke={look.hair} strokeWidth={1.3} fill="none" strokeLinecap="round" />
      <path d="M12.4,-161.8 L13,-161.4" stroke="#5a2e1a" strokeOpacity={0.4} strokeWidth={0.8} />
      <path d="M9.4,-158.4 Q10.8,-157.9 12,-158.5" stroke="#8a4632" strokeWidth={0.9} fill="none" strokeLinecap="round" />
      {look.hairStyle === 'long' && <path d="M-9.5,-170 Q-13,-150 -9,-136 L-2,-139 Q-5.5,-154 -3.5,-167 Z" fill={look.hair} />}
      <path d="M-9.6,-168 Q-10.4,-177 -3,-179.6 Q6,-181.4 11.6,-173.4 Q6,-175 1,-173.6 Q-2.6,-172 -3.6,-166.4 L-3.4,-161 Q-8.8,-161.6 -9.6,-168 Z" fill={look.hair} />
      {look.hairStyle === 'bun' && <circle cx={-7} cy={-178} r={5.4} fill={look.hair} />}
      {look.cap && (
        <>
          <Lit d="M-10.4,-169.4 Q-10,-182.6 1.6,-182.4 Q12,-182 12.6,-171.4 Z" fill={look.cap} light="shadeV" />
          <path d="M9,-172.4 Q17,-172.6 21.6,-169.4 Q16,-168.4 10,-169.2 Z" fill={look.cap} />
          <path d="M9,-172.4 Q17,-172.6 21.6,-169.4 Q16,-168.4 10,-169.2 Z" fill="#000" opacity={0.22} />
          <path d="M1,-182.4 Q2,-176 1.6,-170" stroke="#000" strokeOpacity={0.12} strokeWidth={0.8} fill="none" />
        </>
      )}
      {arm('R', 0)}
    </>
  );
}

const MAKER: Look = { skin: '#dfa27a', hair: '#3b2618', shirt: '#f3f1ec', pants: '#5b4031', shoe: '#2c221c', cap: '#d8572e', apron: '#6f8f5a' };

/** a person seated on the sofa, facing us; feet at the origin */
function Seated({ look }: { look: Look }) {
  const mirror = (node: ReactNode) => <>{node}<g transform="scale(-1 1)">{node}</g></>;
  return (
    <>
      {mirror(<ellipse cx={-8} cy={-2.4} rx={6.6} ry={3.6} fill={look.shoe} />)}
      {mirror(<Lit d="M-13.4,-50 H-2.6 L-3.6,-4 H-12.2 Z" fill={look.pants} />)}
      <Lit d="M-16.4,-64 H16.4 Q18.6,-55 14.6,-47 H-14.6 Q-18.6,-55 -16.4,-64 Z" fill={look.pants} light="shadeV" />
      {mirror(<ellipse cx={-8} cy={-50.5} rx={6} ry={3.4} fill="#fff" opacity={0.12} />)}
      <path d="M0,-63 V-48" stroke="#000" strokeOpacity={0.18} strokeWidth={1} />
      <Lit d="M-15.4,-113 Q0,-117 15.4,-113 Q18.4,-90 15.6,-62 H-15.6 Q-18.4,-90 -15.4,-113 Z" fill={look.shirt} />
      <path d="M-8,-104 Q-6,-86 -9,-68 M8,-104 Q6,-86 9,-68" stroke="#000" strokeOpacity={0.07} strokeWidth={1.6} fill="none" />
      {mirror(
        <>
          <Lit d="M-15,-112 Q-21.6,-109 -21.8,-96 L-20.6,-80 H-14 L-13.6,-104 Z" fill={look.shirt} />
          <path d="M-17.4,-80 L-11.4,-62" stroke={look.skin} strokeWidth={6.6} strokeLinecap="round" />
          <ellipse cx={-10.4} cy={-59.6} rx={4.4} ry={3.8} fill={look.skin} />
          <ellipse cx={-10.4} cy={-59.6} rx={4.4} ry={3.8} fill="url(#shadeV)" />
        </>,
      )}
      <Lit d="M-4.4,-123 H4.4 V-112 H-4.4 Z" fill={look.skin} />
      <path d="M-6,-114 L0,-106 L6,-114" stroke="#000" strokeOpacity={0.18} strokeWidth={1.2} fill="none" />
      {look.hairStyle === 'long' && mirror(<path d="M-10.6,-137 Q-13.4,-118 -10.4,-106 L-6.6,-108 Q-9,-121 -8.6,-134 Z" fill={look.hair} />)}
      {mirror(<ellipse cx={-10} cy={-132} rx={2.4} ry={3.6} fill={look.skin} />)}
      <ellipse cx={0} cy={-132} rx={10} ry={12} fill={look.skin} />
      <ellipse cx={0} cy={-132} rx={10} ry={12} fill="url(#faceShade)" />
      {mirror(
        <>
          <ellipse cx={-3.8} cy={-133.4} rx={1.2} ry={1.4} fill="#2a1d14" />
          <path d="M-6,-136.6 Q-3.8,-137.8 -1.8,-136.6" stroke={look.hair} strokeWidth={1.1} fill="none" strokeLinecap="round" />
          <ellipse cx={-5.6} cy={-128.6} rx={2.2} ry={1.3} fill="#e0705a" opacity={0.18} />
        </>,
      )}
      <path d="M0.2,-132.4 Q1.4,-128.6 -0.8,-128" stroke="#5a2e1a" strokeOpacity={0.35} strokeWidth={0.9} fill="none" strokeLinecap="round" />
      <path d="M-3.2,-124.8 Q0,-122.4 3.2,-124.8" stroke="#8a4632" strokeWidth={1} fill="none" strokeLinecap="round" />
      <path d="M-10.4,-133 Q-11.4,-146.4 0,-146 Q11.4,-146.4 10.4,-133 Q9,-140.6 1,-140.4 Q-3,-137.4 -7.6,-138.4 Q-9.6,-136.6 -10.4,-133 Z" fill={look.hair} />
      {look.hairStyle === 'bun' && <circle cx={0} cy={-148} r={5.2} fill={look.hair} />}
    </>
  );
}

/** a family member seated on the sofa, scaled for age and lifted so their hips meet the cushion */
function Member({ id, x, scale, lift = 0, look }: { id: string; x: number; scale: number; lift?: number; look: Look }) {
  return (
    <g transform={`translate(${x} ${GROUND - lift}) scale(${scale})`}>
      {lift === 0 && <ellipse cx={0} cy={1} rx={20} ry={3.4} fill="#000" opacity={0.2} filter="url(#blur3)" />}
      <g className="person" id={id}><Seated look={look} /></g>
    </g>
  );
}

/* ---------------------------------------------------------------- the scene */

export default function CraftArt() {
  const grass = rng(7);
  const tufts = range(90).map(() => {
    const x = -300 + grass() * 2200, h = 6 + grass() * 12, lean = (grass() - 0.5) * 8;
    return `M${x},${GROUND + 4} q${lean / 2},${-h / 2} ${lean},${-h} M${x + 3},${GROUND + 4} q${lean},${-h * 0.4} ${lean * 1.6},${-h * 0.75} M${x - 3},${GROUND + 4} q${-lean / 3},${-h * 0.4} ${-lean / 2},${-h * 0.7}`;
  }).join(' ');
  const far = rng(3);
  const farLine = range(46).map((i) => {
    const x = -300 + i * 50 + far() * 20, h = 26 + far() * 30;
    return `M${x},452 l-14,0 l14,${-h} l14,${h} Z`;
  }).join(' ');

  return (
    <svg className="craft-scene" viewBox="0 0 1600 640" preserveAspectRatio="xMidYMax meet" role="img"
      aria-label="Illustrated story: a maker fells a tree, seasons the boards, builds a sofa and a family takes it home">
      <defs>
        {/* lighting overlays: light from the upper left */}
        <linearGradient id="shadeH" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" /><stop offset="0.45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id="shadeV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.25" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.25" />
        </linearGradient>
        <radialGradient id="skinShade" cx="0.65" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.18" /><stop offset="0.55" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#6b3a22" stopOpacity="0.35" />
        </radialGradient>
        <radialGradient id="faceShade" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" /><stop offset="0.6" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#6b3a22" stopOpacity="0.3" />
        </radialGradient>
        {/* foliage */}
        <radialGradient id="leafA" cx="0.32" cy="0.28" r="0.8">
          <stop offset="0" stopColor="#a9c46f" /><stop offset="0.55" stopColor="#6d954a" /><stop offset="1" stopColor="#3a5f2c" />
        </radialGradient>
        <radialGradient id="leafB" cx="0.32" cy="0.28" r="0.8">
          <stop offset="0" stopColor="#c6cf78" /><stop offset="0.55" stopColor="#87a04c" /><stop offset="1" stopColor="#4f6a2f" />
        </radialGradient>
        <radialGradient id="leafFar" cx="0.32" cy="0.28" r="0.8">
          <stop offset="0" stopColor="#bccbaa" /><stop offset="1" stopColor="#8ea688" />
        </radialGradient>
        <linearGradient id="pine" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#5d8a4c" /><stop offset="0.55" stopColor="#36603a" /><stop offset="1" stopColor="#1f3d28" />
        </linearGradient>
        <linearGradient id="pineFar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9fb59c" /><stop offset="1" stopColor="#6f8c78" />
        </linearGradient>
        <linearGradient id="bark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6a4c" /><stop offset="0.5" stopColor="#5a3f2b" /><stop offset="1" stopColor="#34241a" />
        </linearGradient>
        {/* land and sky */}
        <linearGradient id="farHill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b8c9c4" /><stop offset="1" stopColor="#d4ddd2" />
        </linearGradient>
        <linearGradient id="midHill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a7bf7c" /><stop offset="1" stopColor="#8fac63" />
        </linearGradient>
        <linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#97b462" /><stop offset="1" stopColor="#6f8f45" />
        </linearGradient>
        <radialGradient id="sunGlow">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.95" /><stop offset="0.25" stopColor="#ffd98a" stopOpacity="0.55" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sunDisc" cx="0.4" cy="0.4">
          <stop offset="0" stopColor="#fff2c2" /><stop offset="0.7" stopColor="#ffc26a" /><stop offset="1" stopColor="#f39a4a" />
        </radialGradient>
        {/* wood, metal, fabric */}
        <linearGradient id="plank" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0c487" /><stop offset="0.5" stopColor="#dca463" /><stop offset="1" stopColor="#b97d42" />
        </linearGradient>
        <linearGradient id="darkWood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8c5c3a" /><stop offset="1" stopColor="#5a3820" />
        </linearGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef0f2" /><stop offset="0.5" stopColor="#b3b9bf" /><stop offset="1" stopColor="#7d858c" />
        </linearGradient>
        <linearGradient id="fabric" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6dfd2" /><stop offset="1" stopColor="#b9ae9c" />
        </linearGradient>
        <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9c4a6" /><stop offset="1" stopColor="#c4a982" />
        </linearGradient>
        <radialGradient id="lampGlow">
          <stop offset="0" stopColor="#ffd99a" stopOpacity="0.8" /><stop offset="1" stopColor="#ffd99a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="endGrain">
          <stop offset="0" stopColor="#f3d5a0" /><stop offset="1" stopColor="#d9a866" />
        </radialGradient>
        {/* texture */}
        <filter id="leafy" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="needles" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.25 0.5" numOctaves="2" seed="9" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="blur3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id="blur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="cloud" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        <pattern id="pegs" width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#d7b98f" /><circle cx="9" cy="9" r="1.6" fill="#a88760" />
        </pattern>
      </defs>

      {/* indoor floor for the later chapters; the meadow covers it in the forest */}
      <g id="floor">
        <rect x={-1400} y={GROUND} width={4400} height={300} fill="url(#floorG)" />
        <path d={range(14).map((i) => `M-1400,${GROUND + 9 + i * i * 1.1} H3000`).join(' ')} stroke="#a98a62" strokeOpacity={0.35} strokeWidth={1} />
        <rect x={-1400} y={GROUND - 6} width={4400} height={6} fill="#efe7da" />
      </g>

      {/* ---------- 1 · forest ---------- */}
      <g id="sun">
        <circle cx={1290} cy={170} r={150} fill="url(#sunGlow)" />
        <circle cx={1290} cy={170} r={34} fill="url(#sunDisc)" />
      </g>
      <g id="clouds" fill="#fff" filter="url(#cloud)" opacity={0.85}>
        <ellipse cx={380} cy={130} rx={90} ry={18} /><ellipse cx={430} cy={118} rx={50} ry={20} />
        <ellipse cx={980} cy={90} rx={110} ry={16} /><ellipse cx={1030} cy={80} rx={50} ry={18} />
      </g>
      <g id="birds" fill="none" stroke="#3a3a35" strokeWidth={1.6} strokeLinecap="round">
        <path className="bird" d="M1040,130 q7,-6 14,-1 q7,-6 14,0" />
        <path className="bird" d="M1100,104 q5,-4 10,0 q5,-4 10,0" />
        <path className="bird" d="M1076,150 q4,-3 8,0 q4,-3 8,0" />
      </g>
      <g id="land">
        <path d="M-1400,640 V420 C-700,380 -300,360 0,392 S420,330 700,372 S1120,334 1400,368 S2200,350 3000,380 V640 Z" fill="url(#farHill)" />
        <path d={farLine} fill="#9fb3a3" opacity={0.6} />
        <path d="M-1400,640 V470 C-600,470 0,505 260,488 S560,404 780,424 S1080,470 1290,440 S1560,410 3000,452 V640 Z" fill="url(#midHill)" />
        <rect x={-1400} y={GROUND - 2} width={4400} height={300} fill="url(#meadow)" />
        <path d={`M-1400,${GROUND - 2} H3000`} stroke="#5f7f3b" strokeOpacity={0.5} strokeWidth={2} />
      </g>
      <g id="forest">
        <Pine x={330} h={170} w={70} far />
        <LeafTree x={1450} rx={46} ry={58} leaf="leafFar" seed={11} />
        <Pine x={520} h={210} w={96} />
        <LeafTree x={622} rx={44} ry={56} leaf="leafB" seed={2} />
        <Pine x={706} h={140} w={64} />
        <LeafTree x={1068} rx={62} ry={80} leaf="leafA" seed={5} />
        <Pine x={1180} h={180} w={84} />
        <LeafTree x={1290} rx={38} ry={48} leaf="leafB" seed={8} />
        <Pine x={1384} h={120} w={56} far />
      </g>
      <g id="chosenTree">
        <LeafTree x={850} rx={52} ry={68} leaf="leafA" seed={3} />
      </g>
      <g id="stump" opacity={0}>
        <path d={`M838,${GROUND + 2} L840,${GROUND - 16} H860 L862,${GROUND + 2} Z`} fill="url(#bark)" />
        <ellipse cx={850} cy={GROUND - 16} rx={10} ry={3.5} fill="url(#endGrain)" />
      </g>
      <g id="log" opacity={0}>
        <ellipse cx={945} cy={GROUND + 2} rx={86} ry={5} fill="#2f4a22" opacity={0.3} filter="url(#blur3)" />
        <rect x={868} y={GROUND - 24} width={150} height={24} rx={6} fill="url(#bark)" />
        <rect x={868} y={GROUND - 24} width={150} height={24} rx={6} fill="url(#shadeV)" />
        <path d="M886,503 q30,-3 60,1 M902,512 q40,3 90,-1" stroke="#2e2016" strokeOpacity={0.5} strokeWidth={1.2} fill="none" />
        <ellipse cx={1018} cy={GROUND - 12} rx={8} ry={12} fill="url(#endGrain)" stroke="#5a3f2b" strokeWidth={1.5} />
        <ellipse cx={1018} cy={GROUND - 12} rx={4} ry={6.5} fill="none" stroke="#c58f52" strokeWidth={0.8} />
      </g>
      <path id="grass" d={tufts} stroke="#567a35" strokeWidth={1.3} fill="none" strokeLinecap="round" />

      {/* ---------- 2 · seasoning: open-air rack and the clock ---------- */}
      <g id="rack" opacity={0}>
        <rect x={806} y={314} width={508} height={14} rx={2} fill="url(#darkWood)" />
        <rect x={830} y={328} width={10} height={GROUND - 328} fill="url(#darkWood)" />
        <rect x={1280} y={328} width={10} height={GROUND - 328} fill="url(#darkWood)" />
        <g id="stack">
          {range(7).map((i) => {
            const y = GROUND - 18 - i * 26;
            return (
              <g key={i} className="board">
                <rect x={856} y={y + 14} width={14} height={12} fill="#6b4529" />
                <rect x={1050} y={y + 14} width={14} height={12} fill="#6b4529" />
                <rect x={1230} y={y + 14} width={14} height={12} fill="#6b4529" />
                <rect x={850} y={y} width={400} height={14} rx={1.5} fill="url(#plank)" />
                <path d={`M860,${y + 5} q100,-3 200,1 t180,0 M880,${y + 10} q140,3 300,-1`} stroke="#a9733f" strokeOpacity={0.5} strokeWidth={0.9} fill="none" />
                <rect x={1246} y={y} width={4} height={14} fill="#c58f52" />
              </g>
            );
          })}
        </g>
        <g id="clock">
          <circle cx={1352} cy={402} r={34} fill="#000" opacity={0.15} filter="url(#blur3)" />
          <circle cx={1350} cy={400} r={33} fill="url(#darkWood)" />
          <circle cx={1350} cy={400} r={28} fill="#fbf8f1" />
          {range(12).map((i) => {
            const a = (i / 12) * Math.PI * 2;
            return <path key={i} d={`M${1350 + Math.sin(a) * 22},${400 - Math.cos(a) * 22} L${1350 + Math.sin(a) * 25.5},${400 - Math.cos(a) * 25.5}`} stroke="#2b2b26" strokeWidth={i % 3 ? 1 : 2} />;
          })}
          <path id="hourHand" d="M1350,402 V385" stroke="#2b2b26" strokeWidth={2.6} strokeLinecap="round" />
          <path id="minuteHand" d="M1350,404 V376" stroke="#c0392b" strokeWidth={1.4} strokeLinecap="round" />
          <circle cx={1350} cy={400} r={2.4} fill="#2b2b26" />
        </g>
      </g>

      {/* ---------- 3 · workshop: pegboard and bench ---------- */}
      <g id="toolboard" opacity={0}>
        <rect x={664} y={156} width={460} height={180} rx={4} fill="#000" opacity={0.15} filter="url(#blur6)" />
        <rect x={660} y={150} width={460} height={180} rx={4} fill="url(#pegs)" stroke="#8c6a44" strokeWidth={4} />
        <g className="tool">{/* saw */}
          <path d="M716,206 H830 L822,248 H716 Z" fill="url(#steel)" />
          <path d={range(11).map((i) => `M${718 + i * 10},248 l5,6 l5,-6`).join(' ')} fill="#9aa1a7" />
          <rect x={690} y={198} width={36} height={56} rx={14} fill="#c0582f" />
          <rect x={690} y={198} width={36} height={56} rx={14} fill="url(#shadeH)" />
          <ellipse cx={707} cy={225} rx={8} ry={13} fill="#d7b98f" />
        </g>
        <g className="tool">{/* square */}
          <path d="M852,180 H866 V298 H928 V312 H852 Z" fill="url(#steel)" />
          <path d="M852,180 H866 V250 H852 Z" fill="#7b4f2e" />
        </g>
        <g className="tool">{/* mallet */}
          <rect x={968} y={220} width={10} height={84} rx={3} fill="url(#plank)" />
          <rect x={950} y={190} width={46} height={32} rx={4} fill="url(#darkWood)" />
          <rect x={950} y={190} width={46} height={32} rx={4} fill="url(#shadeH)" />
        </g>
        <g className="tool">{/* chisels */}
          {range(3).map((i) => (
            <g key={i}>
              <rect x={1024 + i * 26} y={186} width={10} height={42} rx={4} fill={i === 1 ? '#b8452a' : '#6b4529'} />
              <rect x={1024 + i * 26} y={186} width={10} height={42} rx={4} fill="url(#shadeH)" />
              <rect x={1026.5 + i * 26} y={228} width={5} height={38 + i * 6} fill="url(#steel)" />
            </g>
          ))}
        </g>
      </g>
      <g id="bench" opacity={0}>
        <ellipse cx={880} cy={GROUND + 3} rx={300} ry={6} fill="#000" opacity={0.18} filter="url(#blur6)" />
        <rect x={622} y={448} width={14} height={GROUND - 448} fill="url(#darkWood)" />
        <rect x={1124} y={448} width={14} height={GROUND - 448} fill="url(#darkWood)" />
        <rect x={622} y={486} width={516} height={8} fill="url(#darkWood)" />
        <rect x={600} y={430} width={560} height={20} rx={2} fill="url(#plank)" />
        <path d="M610,437 q200,-3 400,1 t140,-1" stroke="#a9733f" strokeOpacity={0.5} strokeWidth={1} fill="none" />
        <rect x={700} y={418} width={300} height={12} rx={1.5} fill="url(#plank)" />
        <g id="plane">
          <rect x={760} y={400} width={58} height={18} rx={4} fill="#7b4f2e" />
          <rect x={760} y={400} width={58} height={18} rx={4} fill="url(#shadeV)" />
          <path d="M774,400 q4,-12 16,-12 q8,0 8,12" fill="#b8452a" />
          <rect x={792} y={394} width={4} height={8} fill="url(#steel)" />
          <g id="shavings" fill="none" stroke="#e6b06d" strokeWidth={2.2} strokeLinecap="round" opacity={0}>
            <path d="M800,396 q-2,-12 8,-14 q5,3 0,8" /><path d="M806,398 q6,-10 14,-6" />
          </g>
        </g>
      </g>

      {/* ---------- 4 · the sofa built up in layers ---------- */}
      <g id="build">
        {/* the frame and its layers, drawn to the size of the finished sofa */}
        <g id="layers" transform="translate(800 520) scale(0.79) translate(-800 -520)">
        <g id="bFrame">
          <rect className="fp" x={640} y={470} width={320} height={22} rx={2} fill="url(#plank)" />
          <path className="fp" d={`M660,492 l-6,${GROUND - 492} h8 l4,${-(GROUND - 492)} Z M940,492 l6,${GROUND - 492} h-8 l-4,${-(GROUND - 492)} Z`} fill="url(#darkWood)" />
          <rect className="fp" x={622} y={410} width={30} height={82} rx={4} fill="url(#plank)" />
          <rect className="fp" x={948} y={410} width={30} height={82} rx={4} fill="url(#plank)" />
          <rect className="fp" x={652} y={378} width={296} height={14} rx={2} fill="url(#plank)" />
          <path className="fp" d="M660,392 V470 M940,392 V470" stroke="#b97d42" strokeWidth={8} />
        </g>
        <g id="bWeb" opacity={0}>
          {range(6).map((i) => <rect key={i} x={680 + i * 42} y={392} width={16} height={76} fill="#4f9a63" />)}
          <rect x={664} y={412} width={272} height={12} fill="#3f8653" />
          <rect x={664} y={440} width={272} height={12} fill="#3f8653" />
          <rect x={664} y={392} width={272} height={76} fill="url(#shadeV)" />
        </g>
        <g id="bSprings" opacity={0} fill="none" stroke="url(#steel)" strokeWidth={2.4}>
          {range(7).map((i) => <path key={i} d={`M${676 + i * 38},468 l10,-6 -10,-6 10,-6 -10,-6 10,-6`} />)}
        </g>
        <g id="bFoam" opacity={0}>
          <rect x={664} y={436} width={272} height={34} rx={6} fill="#f1d27e" />
          <rect x={664} y={394} width={272} height={40} rx={6} fill="#8fb6de" />
          <rect x={664} y={394} width={272} height={76} rx={6} fill="url(#shadeV)" />
        </g>
        </g>
        {/* the finished sofa: the original BKP sofa itself */}
        <g id="bFabric" opacity={0}>
          <ellipse cx={800} cy={GROUND + 2} rx={160} ry={6} fill="#000" opacity={0.28} filter="url(#blur6)" />
          <image href="/sofa.webp" x={650} y={GROUND - 133} width={300} height={135.6} preserveAspectRatio="xMidYMax meet" />
        </g>
      </g>

      {/* ---------- 5 · home ---------- */}
      <g id="home" opacity={0}>
        <ellipse id="rug" cx={800} cy={GROUND + 22} rx={280} ry={22} fill="#e9b9ab" opacity={0.9} />
        <g id="picture">
          <rect x={749} y={199} width={108} height={84} fill="#000" opacity={0.15} filter="url(#blur3)" />
          <rect x={746} y={194} width={108} height={84} fill="url(#darkWood)" />
          <rect x={754} y={202} width={92} height={68} fill="#f7f1e6" />
          <rect x={760} y={208} width={80} height={56} fill="#cfe0e6" />
          <circle cx={806} cy={226} r={8} fill="#f0a35a" />
          <path d="M760,264 V246 q14,-14 28,-4 t28,-6 t24,4 V264 Z" fill="#8fac63" />
        </g>
        <g id="plant">
          <ellipse cx={555} cy={GROUND + 2} rx={28} ry={5} fill="#000" opacity={0.2} filter="url(#blur3)" />
          {[[-70, 46], [-40, 58], [-12, 64], [16, 60], [44, 52], [70, 40], [-90, 34], [90, 30]].map(([a, l], i) => (
            <g key={i} transform={`translate(554 482) rotate(${a})`}>
              <path d={`M0,0 Q${-l * 0.18},${-l * 0.5} 0,${-l} Q${l * 0.18},${-l * 0.5} 0,0 Z`} fill={i % 2 ? '#4f7d3c' : '#6b9a4e'} />
              <path d={`M0,0 L0,${-l * 0.95}`} stroke="#3c5f2d" strokeWidth={0.8} />
            </g>
          ))}
          <path d="M532,480 h44 l-6,40 h-32 Z" fill="#c4643f" />
          <path d="M532,480 h44 l-6,40 h-32 Z" fill="url(#shadeH)" />
          <rect x={529} y={476} width={50} height={8} rx={2} fill="#b2552f" />
        </g>
        <g id="lamp">
          <circle id="glow" cx={1150} cy={262} r={130} fill="url(#lampGlow)" opacity={0} />
          <path d={`M1150,262 V${GROUND - 3}`} stroke="#2f2f2b" strokeWidth={2.4} />
          <ellipse cx={1150} cy={GROUND - 2} rx={20} ry={4.5} fill="#2f2f2b" />
          <path d="M1124,264 H1176 L1164,226 H1136 Z" fill="#e2733f" />
          <path d="M1124,264 H1176 L1164,226 H1136 Z" fill="url(#shadeH)" />
          <ellipse cx={1150} cy={264} rx={26} ry={3} fill="#ffe2a8" />
        </g>
        <Member id="p1" x={732} scale={0.92}
          look={{ skin: '#8a5a3c', hair: '#1f1712', shirt: '#d8572e', pants: '#34455e', shoe: '#2a2520' }} />
        <Member id="p3" x={870} scale={0.9}
          look={{ skin: '#e3ac86', hair: '#5a3622', shirt: '#7e9e66', pants: '#efe9de', shoe: '#8a6a4c', hairStyle: 'long' }} />
        <Member id="p2" x={801} scale={0.66} lift={14}
          look={{ skin: '#c98e66', hair: '#4a2e1c', shirt: '#f0c03a', pants: '#5b4031', shoe: '#3a3a3a' }} />
      </g>

      {/* ---------- the maker (feet at his origin; Craft.tsx moves him) ---------- */}
      <g id="man">
        <ellipse cx={4} cy={2} rx={26} ry={4.5} fill="#000" opacity={0.22} filter="url(#blur3)" />
        <g id="manFlip"><g id="manBody">
          <Figure look={MAKER} ids hand={
            <>
              <g id="axe">
                <rect x={-1.8} y={18} width={4.4} height={72} rx={2} fill="url(#plank)" />
                <path d="M-1.8,74 L-17,69 Q-22,80 -17,93 L-1.8,88 Z" fill="url(#steel)" />
                <path d="M-17,69 Q-22,80 -17,93" stroke="#f6f7f8" strokeWidth={1.2} fill="none" />
              </g>
              <g id="mallet" opacity={0}>
                <rect x={-1.8} y={18} width={4.4} height={44} rx={2} fill="url(#plank)" />
                <rect x={-13} y={56} width={28} height={17} rx={3} fill="url(#darkWood)" />
              </g>
            </>
          } />
          <g id="shoulderPlank" opacity={0}>
            <rect x={-80} y={-154} width={140} height={11} rx={1.5} fill="url(#plank)" />
            <path d="M-74,-149 q60,-2 128,1" stroke="#a9733f" strokeOpacity={0.6} strokeWidth={0.8} fill="none" />
          </g>
        </g></g>
      </g>
    </svg>
  );
}
