import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger } from '../lib/scroll';
import CraftArt, { GROUND } from './CraftArt';

const CHAPTERS = [
  { label: 'Forest', title: 'It starts with the right tree.', text: 'We choose sheesham and teak from managed forests, where every tree felled is replanted.' },
  { label: 'Seasoning', title: 'Patience, then heat.', text: 'Boards rest in open-air stacks for months, then finish in a kiln until the wood stops moving.' },
  { label: 'Workshop', title: 'Cut, shaped and joined by hand.', text: 'Our makers plane, cut and fit every frame. Joints are glued and pegged to outlast the fabric.' },
  { label: 'Upholstery', title: 'Built up in layers.', text: 'Webbing, springs, foam and fabric go on one at a time: the same layers you just looked inside.' },
  { label: 'Home', title: "Then it's yours.", text: 'Delivered, unwrapped and set in. Made to be the last sofa you need to buy.' },
];
// timeline time at which each chapter begins (the last entry is the end)
const STARTS = [0, 2.7, 4.6, 6.3, 8.2];

/** A scroll-scrubbed story: the maker fells a tree, seasons the boards, builds the sofa and a family takes it home. */
export default function Craft() {
  const root = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const [chapter, setChapter] = useState(0);

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const man = q('#man');
    const shoulder = { svgOrigin: '0 0' }; // limbs turn about the joint they hang from
    gsap.set(man, { x: -160, y: GROUND });
    gsap.set(q('#legL, #legR, #shinL, #shinR, #armL, #armR, #foreL, #foreR, #manFlip'), shoulder);
    gsap.set(q('#chosenTree'), { svgOrigin: `850 ${GROUND}` });
    gsap.set(q('#rug'), { svgOrigin: `800 ${GROUND + 18}`, scaleX: 0 });
    gsap.set(q('#minuteHand, #hourHand'), { svgOrigin: '1350 400' });
    gsap.set(q('#bFrame .fp'), { opacity: 0, y: -50 });
    gsap.set(q('#stack .board'), { opacity: 0, x: -30 });
    gsap.set(q('.tool'), { opacity: 0, y: -12 });
    gsap.set(q('.person'), { opacity: 0 });

    const tl = gsap.timeline({ defaults: { ease: 'none' } })
      // 1 · forest: he walks in and fells the tree
      .to(man, { x: 772, duration: 1.3 }, 0)
      // raise the axe overhead, then swing it into the trunk with the body behind it
      .to(q('#armR'), { rotation: -168, duration: 0.15, ease: 'power1.out' }, 1.3)
      .to(q('#foreR'), { rotation: -25, duration: 0.15 }, 1.3)
      .to(q('#armL'), { rotation: -150, duration: 0.15 }, 1.3)
      .to(q('#foreL'), { rotation: -30, duration: 0.15 }, 1.3)
      .to(q('#armR'), { rotation: -62, duration: 0.11, repeat: 4, yoyo: true, ease: 'power2.in' }, 1.45)
      .to(q('#foreR'), { rotation: -6, duration: 0.11, repeat: 4, yoyo: true, ease: 'power2.in' }, 1.45)
      .to(q('#armL'), { rotation: -55, duration: 0.11, repeat: 4, yoyo: true, ease: 'power2.in' }, 1.45)
      .to(q('#legR'), { rotation: -14, duration: 0.15 }, 1.3)
      .to(q('#legL'), { rotation: 10, duration: 0.15 }, 1.3)
      .to(q('#shinR'), { rotation: 10, duration: 0.15 }, 1.3)
      .to(q('#chosenTree'), { rotation: 3, duration: 0.05, repeat: 3, yoyo: true }, 1.55)
      .to(q('#armR, #foreR, #armL, #foreL, #legR, #legL, #shinR'), { rotation: 0, duration: 0.12 }, 2.0)
      .to(q('#chosenTree'), { rotation: 88, duration: 0.45, ease: 'power2.in' }, 2.0)
      .to(q('#chosenTree'), { opacity: 0, duration: 0.1 }, 2.42)
      .to(q('#stump, #log'), { opacity: 1, duration: 0.1 }, 2.4)
      .to(q('.bird'), { x: 160, y: -30, duration: 2.7 }, 0)
      .to(q('#clouds'), { x: 90, duration: 2.7 }, 0)

      // 2 · seasoning: the forest gives way to the drying rack, months pass on the clock
      .to(q('#forest, #land, #grass, #log, #stump, #sun, #birds, #clouds'), { opacity: 0, duration: 0.4 }, 2.7)
      .to(q('#craftSky'), { opacity: 0, duration: 0.4 }, 2.7)
      .to(q('#axe'), { opacity: 0, duration: 0.1 }, 2.75)
      .to(q('#shoulderPlank'), { opacity: 1, duration: 0.1 }, 2.85)
      // steadying the plank on his shoulder
      .to(q('#armR'), { rotation: -40, duration: 0.15 }, 2.85)
      .to(q('#foreR'), { rotation: -125, duration: 0.15 }, 2.85)
      .to(q('#rack'), { opacity: 1, duration: 0.3 }, 2.9)
      .to(q('#stack .board'), { opacity: 1, x: 0, stagger: 0.14, duration: 0.18, ease: 'power2.out' }, 3.1)
      .to(q('#minuteHand'), { rotation: 360 * 4, duration: 1.4 }, 3.1)
      .to(q('#hourHand'), { rotation: 120, duration: 1.4 }, 3.1)

      // 3 · workshop: tools go up on the board, he planes a board at the bench
      .to(q('#rack'), { opacity: 0, duration: 0.3 }, 4.6)
      .to(q('#shoulderPlank'), { opacity: 0, duration: 0.1 }, 4.6)
      .to(q('#armR, #foreR'), { rotation: 0, duration: 0.12 }, 4.6)
      .to(man, { x: 744, duration: 0.5 }, 4.65)
      .to(q('#bench, #toolboard'), { opacity: 1, duration: 0.3 }, 4.7)
      .to(q('.tool'), { opacity: 1, y: 0, stagger: 0.1, duration: 0.2, ease: 'back.out(2)' }, 4.85)
      // both hands on the plane, leaning into each stroke
      .to(q('#armR'), { rotation: -48, duration: 0.15 }, 5.2)
      .to(q('#foreR'), { rotation: -42, duration: 0.15 }, 5.2)
      .to(q('#armL'), { rotation: -40, duration: 0.15 }, 5.2)
      .to(q('#foreL'), { rotation: -48, duration: 0.15 }, 5.2)
      .to(q('#legR'), { rotation: -12, duration: 0.15 }, 5.2)
      .to(q('#legL'), { rotation: 12, duration: 0.15 }, 5.2)
      .to(q('#armR, #armL'), { rotation: '-=18', duration: 0.2, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 5.35)
      .to(q('#shavings'), { opacity: 1, duration: 0.1 }, 5.3)
      .to(q('#plane'), { x: 60, duration: 0.2, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 5.35)
      .to(man, { x: 768, duration: 0.2, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 5.35)

      // 4 · upholstery: the bench clears and the sofa is built up layer by layer
      .to(q('#bench, #toolboard'), { opacity: 0, duration: 0.3 }, 6.3)
      .to(q('#armR, #armL, #foreR, #foreL, #legR, #legL'), { rotation: 0, duration: 0.12 }, 6.3)
      .to(man, { x: 990, duration: 0.5 }, 6.35)
      .to(q('#manFlip'), { scaleX: -1, duration: 0.05 }, 6.86)
      .to(q('#mallet'), { opacity: 1, duration: 0.05 }, 6.9)
      .to(q('#bFrame .fp'), { opacity: 1, y: 0, stagger: 0.08, duration: 0.22, ease: 'back.out(1.6)' }, 6.5)
      .to(q('#armR'), { rotation: -70, duration: 0.08 }, 6.9)
      .to(q('#foreR'), { rotation: -95, duration: 0.08, repeat: 13, yoyo: true }, 6.95)
      .to(q('#bWeb'), { opacity: 1, duration: 0.2 }, 7.05)
      .to(q('#bSprings'), { opacity: 1, duration: 0.2 }, 7.3)
      .to(q('#bFoam'), { opacity: 1, duration: 0.2 }, 7.55)
      .to(q('#bFabric'), { opacity: 1, duration: 0.3 }, 7.8)
      .to(q('#layers'), { opacity: 0, duration: 0.15 }, 8.05)
      .to(q('#armR, #foreR'), { rotation: 0, duration: 0.08 }, 8.05)
      .to(q('#mallet'), { opacity: 0, duration: 0.05 }, 8.1)

      // 5 · home: he heads off, the room fills in and the family arrives
      .to(q('#manFlip'), { scaleX: 1, duration: 0.05 }, 8.2)
      .to(man, { x: 1800, duration: 0.9 }, 8.25)
      .to(q('#home'), { opacity: 1, duration: 0.3 }, 8.35)
      .to(q('#rug'), { scaleX: 1, duration: 0.4, ease: 'power2.out' }, 8.45)
      .fromTo(q('.person'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.15, duration: 0.3, ease: 'power2.out' }, 8.7)
      .to(q('#glow'), { opacity: 1, duration: 0.3 }, 9.1)
      .to({}, { duration: 0.5 });

    const total = tl.duration();
    const ends = [...STARTS.slice(1), total - 0.5];
    const manEl = man[0];
    const [legL, legR, shinL, shinR, armL, armR, foreL, foreR] = q('#legL, #legR, #shinL, #shinR, #armL, #armR, #foreL, #foreR');
    const body = q('#manBody')[0];
    // the stretches of the timeline where he walks; legs and arms swing only there, easing in and out
    const WALKS: [number, number][] = [[0, 1.3], [4.65, 5.15], [6.35, 6.85], [8.25, 9.15]];
    let last = -1;
    // runs on every frame the scrubbed timeline moves, so the text and bars never lag the picture
    tl.eventCallback('onUpdate', () => {
        const t = tl.time();
        const idx = STARTS.filter((b) => t >= b).length - 1;
        if (idx !== last) { last = idx; setChapter(idx); }
        bars.current.forEach((b, i) => {
          if (b) b.style.transform = `scaleX(${gsap.utils.clamp(0, 1, (t - STARTS[i]) / (ends[i] - STARTS[i]))})`;
        });
        // the walk cycle follows how far he has walked, so it runs forwards and backwards with the scroll:
        // hips swing, the knee bends as each leg comes through, arms swing against the legs
        const w = WALKS.find(([a, b]) => t >= a && t <= b);
        if (w) {
          const amp = gsap.utils.clamp(0, 1, Math.min(t - w[0], w[1] - t) / 0.06);
          const ph = Number(gsap.getProperty(manEl, 'x')) * 0.075;
          const hip = Math.sin(ph) * 24 * amp, knee = Math.cos(ph) * 38 * amp;
          gsap.set(legL, { rotation: hip });
          gsap.set(legR, { rotation: -hip });
          gsap.set(shinL, { rotation: Math.max(0, -knee) });
          gsap.set(shinR, { rotation: Math.max(0, knee) });
          gsap.set(armL, { rotation: -hip * 0.8 });
          gsap.set(armR, { rotation: hip * 0.8 });
          gsap.set([foreL, foreR], { rotation: -14 * amp });
          // the body rises a little as each leg passes under it
          gsap.set(body, { y: -(1 - Math.abs(Math.sin(ph))) * 2.4 * amp });
        } else gsap.set(body, { y: 0 });
    });
    // refreshPriority: this pin sits above the chair ring on the page, so it must be measured first, or the
    // ring's start is computed without this pin's extra length and the two sections overlap
    ScrollTrigger.create({ trigger: root.current, start: 'top top', end: '+=600%', pin: inner.current, scrub: 0.6, animation: tl, refreshPriority: 1 });
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    if (import.meta.env.DEV) (window as unknown as { craftTl: gsap.core.Timeline }).craftTl = tl; // for checking poses by hand
  }, { scope: root });

  return (
    <section id="craft" ref={root} className="bg-paper">
      <div ref={inner} className="relative h-svh overflow-hidden">
        {/* the forest sky; it fades away once the wood leaves the forest */}
        <div id="craftSky" aria-hidden className="absolute inset-0 bg-[linear-gradient(#a9c9de,#cfe1e6_45%,#f1efe0_80%)]" />

        <div className="craft-stage">
          <CraftArt />
        </div>

        <div className="gutter relative pt-[84px] md:pt-24">
          <h2 className="display !text-[clamp(52px,7.4vw,120px)]">From forest to <em>home.</em></h2>
          <div className="relative mt-[clamp(16px,3.5vh,36px)] min-h-[130px]" aria-live="polite">
            {CHAPTERS.map((c, i) => (
              <article key={c.title} className={`chapter ${i === chapter ? 'is-on' : ''}`} aria-hidden={i !== chapter}>
                <h3 className="mb-2.5 font-serif text-[clamp(22px,2.3vw,34px)] font-light leading-tight">{c.title}</h3>
                <p className="max-w-[38ch] text-[clamp(15px,1.15vw,17px)] leading-relaxed text-ink-soft">{c.text}</p>
              </article>
            ))}
          </div>
        </div>

        <ol className="gutter absolute inset-x-0 bottom-[calc(90px+env(safe-area-inset-bottom))] grid grid-cols-5 gap-3 lg:bottom-7 md:max-w-[680px] md:gap-5" aria-label="Chapters">
          {CHAPTERS.map((c, i) => (
            <li key={c.label} className="text-[11px] font-medium" aria-current={i === chapter ? 'step' : undefined}>
              <span className="block h-0.5 bg-ink/12">
                <span ref={(el) => { bars.current[i] = el; }} className="block h-full origin-left scale-x-0 bg-rust" />
              </span>
              <span className={`mt-2 block transition-colors ${i === chapter ? 'text-ink' : 'text-ink/40'}`}>{c.label}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
