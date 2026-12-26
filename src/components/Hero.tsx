import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, reduceMotion, scrollToId } from '../lib/scroll';

/** The living room behind the door: the hero photo, with the line about what we make beside the sofa. */
export default function Hero({ revealed }: { revealed: boolean }) {
  const root = useRef<HTMLElement>(null);
  const photo = useRef<HTMLImageElement>(null);

  useGSAP(() => {
    gsap.set('.reveal-photo, .reveal-copy', { opacity: 0 });
    // the room drifts slightly closer as you scroll away from it
    gsap.to('.photo-scroll', { scale: 1.08, yPercent: 6, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
  }, { scope: root });

  // after the door opens: the room settles into place, then the text arrives
  useGSAP(() => {
    if (!revealed) return;
    const d = reduceMotion ? 0 : 1;
    gsap.timeline()
      .fromTo('.reveal-photo', { scale: 1.18, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.4 * d, ease: 'power3.out' })
      .fromTo('.reveal-copy', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 * d, stagger: 0.1 * d }, '-=.6');
  }, { scope: root, dependencies: [revealed] });

  const { contextSafe } = useGSAP({ scope: root });
  const parallax = contextSafe((e: React.PointerEvent) => {
    if (reduceMotion) return;
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    gsap.to(photo.current, { x: -x * 24, y: -y * 12, duration: 0.9, ease: 'power2.out', overwrite: 'auto' });
  });

  return (
    <section id="home" ref={root} onPointerMove={parallax} className="hero-room relative h-svh min-h-[600px] overflow-hidden bg-[#919b86]">
      <h1 className="sr-only">BKP Homes</h1>
      <div className="photo-scroll absolute inset-0 origin-center">
        <div className="reveal-photo absolute inset-0">
          <img
            ref={photo}
            src="/hero.webp"
            alt="A sage-green living room: a grey two-seater sofa, round fluted wooden coffee table, orange armchair and marble dining table under the BKP Homes wordmark."
            {...{ fetchpriority: 'high' }}
            className="hero-photo absolute -inset-6 h-[calc(100%+48px)] w-[calc(100%+48px)] max-w-none object-cover object-[50%_40%] portrait:inset-auto portrait:left-[-20%] portrait:top-[20svh] portrait:h-auto portrait:w-[140%] portrait:object-contain portrait:[mask-image:linear-gradient(180deg,transparent,#000_9%,#000_90%,transparent)]"
          />
        </div>
      </div>
      <div className="reveal-copy absolute bottom-[clamp(20px,5vh,48px)] max-lg:bottom-[calc(94px+env(safe-area-inset-bottom))] left-[var(--gutter)] z-10 max-w-[min(340px,calc(100%-2*var(--gutter)))] rounded-[18px] bg-paper/90 px-5 py-4 backdrop-blur">
        <p className="mb-3.5 font-serif text-[clamp(16px,1.4vw,20px)] leading-snug">
          Sofas and chairs built by hand, layer by layer, in our own workshop.
        </p>
        <a
          href="#collections"
          onClick={(e) => { e.preventDefault(); scrollToId('#collections'); }}
          className="inline-block rounded-full bg-ink px-5 py-2.5 text-[15px] font-medium text-paper no-underline transition-colors hover:bg-rust"
        >
          See the chair collection
        </a>
      </div>
      <p className="reveal-copy absolute bottom-[clamp(20px,5vh,48px)] right-[var(--gutter)] z-10 rounded-full bg-paper/80 px-3 py-1.5 text-sm text-ink-soft backdrop-blur max-md:hidden" aria-hidden>
        Scroll to look inside
      </p>
    </section>
  );
}
