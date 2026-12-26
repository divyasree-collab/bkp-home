import { useEffect, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, reduceMotion } from '../lib/scroll';
import Logo from './Logo';

type Props = { onReveal: () => void; onDone: () => void };

/** Opening scene: the real front entrance; its door swings open and the camera walks through into the living room. */
export default function DoorIntro({ onReveal, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const { contextSafe } = useGSAP({ scope: root });
  const open = useRef(() => {});
  open.current = contextSafe(() => {
    if (started.current) return;
    started.current = true;
    if (reduceMotion) {
      onReveal();
      gsap.to(root.current, { opacity: 0, duration: 0.4, onComplete: onDone });
      return;
    }
    // about three seconds: the door swings in, warm light spills out, and we walk through the doorway
    gsap.timeline({ onComplete: onDone })
      .to('.enter', { opacity: 0, duration: 0.3 })
      .to('.door-leaf', { rotateY: 96, duration: 1.5, ease: 'power2.inOut' }, '<')
      .to('.door-leaf-shade', { opacity: 0.75, duration: 1.5, ease: 'power2.inOut' }, '<')
      .to('.door-spill', { opacity: 1, duration: 1.1, ease: 'power1.out' }, '<0.25')
      .to('.door-scene', { scale: 6.5, duration: 1.4, ease: 'power3.in' }, '-=0.45')
      .to('.fade-early', { opacity: 0, duration: 0.4 }, '<')
      .call(onReveal, [], '-=0.5')
      .to(root.current, { opacity: 0, duration: 0.45 }, '-=0.4');
  });

  useEffect(() => {
    const go = () => open.current();
    const key = (e: KeyboardEvent) => {
      if (['Enter', ' ', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); go(); }
    };
    const t = window.setTimeout(go, 2200); // opens by itself, like walking up to it
    window.addEventListener('keydown', key);
    window.addEventListener('wheel', go, { passive: true });
    window.addEventListener('touchmove', go, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', key);
      window.removeEventListener('wheel', go);
      window.removeEventListener('touchmove', go);
    };
  }, []);

  return (
    <div ref={root} className="fixed inset-0 z-[100] overflow-hidden bg-[#2b2622]">
      {/* the entrance photo, sized to cover the screen and centred on the door */}
      <div className="door-scene absolute left-1/2 top-1/2 aspect-square w-[max(100vw,100svh)] will-change-transform"
        style={{ translate: '-50.3% -54.7%', transformOrigin: '50.3% 54.7%' }}>
        <img src="/door/entrance.webp" alt="" aria-hidden draggable={false} className="absolute inset-0 h-full w-full select-none" />

        {/* the doorway: the room waiting inside, with the door itself swinging away from us on its right-hand hinges */}
        <div className="absolute overflow-hidden [perspective:900px]" style={{ left: '39.67%', top: '31.25%', width: '21.2%', height: '46.9%' }}>
          {/* on a phone the room is laid out exactly as the home screen behind it, so walking in lands on the same view */}
          <div className="absolute inset-0 bg-[#f3e3c8] portrait:bg-[linear-gradient(180deg,#c8bcb0_0,#c3b7aa_26%,#cfcbc1_55%,#d8d3c9_100%)]">
            <img src="/hero.webp" alt="" aria-hidden draggable={false}
              className="absolute inset-0 h-full w-full object-cover object-[56%_62%] portrait:inset-auto portrait:left-[-20%] portrait:top-[20%] portrait:h-auto portrait:w-[140%] portrait:max-w-none portrait:object-contain portrait:[mask-image:linear-gradient(180deg,transparent,#000_9%,#000_90%,transparent)]" />
            <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_45%,#ffe2ae30,transparent_70%)] mix-blend-screen" />
            <div className="absolute inset-0 shadow-[inset_0_0_24px_8px_#00000088]" />
          </div>
          <div className="door-leaf absolute inset-0 origin-right will-change-transform [transform-style:preserve-3d]">
            <img src="/door/leaf.webp" alt="" aria-hidden draggable={false} className="absolute inset-0 h-full w-full select-none" />
            {/* the leaf darkens as it turns away from the light */}
            <div className="door-leaf-shade absolute inset-0 bg-[linear-gradient(90deg,#000,#000a)] opacity-0" />
          </div>
        </div>

        {/* warm light spilling out over the step once the door is open */}
        <div className="door-spill pointer-events-none absolute opacity-0 mix-blend-screen"
          style={{ left: '30%', top: '62%', width: '40%', height: '30%', background: 'radial-gradient(50% 45% at 50% 35%, #ffd79a99, #ffbf7333 55%, transparent 75%)' }} />
      </div>

      <div className="fade-early absolute left-[var(--gutter)] top-7 z-10 rounded-full bg-white/80 px-4 py-2.5 backdrop-blur-md"><Logo /></div>
      <button
        type="button"
        onClick={() => open.current()}
        className="enter absolute bottom-[calc(6vh+env(safe-area-inset-bottom))] left-1/2 z-10 -translate-x-1/2 rounded-full bg-white/85 px-6 py-3 text-[15px] font-medium text-ink shadow-[0_10px_30px_-10px_#0008] backdrop-blur-md transition hover:bg-white"
      >
        Open the door
      </button>
    </div>
  );
}
