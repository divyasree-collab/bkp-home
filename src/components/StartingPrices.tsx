import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, reduceMotion, scrollToId } from '../lib/scroll';
import { WHATSAPP_URL } from './Showrooms';
import { luxHover } from '../lib/hover';

type Price = { name: string; from: number; unit?: string; action: { label: string; go?: string; href?: string } };

const PRICES: Price[] = [
  { name: 'Sofas', from: 13000, unit: 'per seat', action: { label: 'Explore collection', go: '#catalogue' } },
  { name: 'Dining tables', from: 55000, action: { label: 'Explore collection', go: '#featured' } },
  { name: 'Beds', from: 25000, action: { label: 'Explore collection', go: '#featured' } },
  { name: 'Mattresses', from: 20000, action: { label: 'Enquire on WhatsApp', href: WHATSAPP_URL } },
  { name: 'Curtains', from: 5000, action: { label: 'Explore collection', go: '#featured' } },
];

const inr = (n: number) => '₹' + n.toLocaleString('en-IN');

const Arrow = () => (
  <span aria-hidden className="grid size-9 place-items-center rounded-full border border-ink/15 transition-all duration-500 group-hover/card:rotate-45 group-hover/card:border-ink group-hover/card:bg-ink group-hover/card:text-paper">
    <svg viewBox="0 0 16 16" className="size-3.5 -rotate-45">
      <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>
);

/** "A starting point": one card per category with its starting price. */
export default function StartingPrices() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (reduceMotion) return;
    gsap.from('.price-card', {
      y: 50, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out',
      scrollTrigger: { trigger: '.price-grid', start: 'top 85%' },
    });
  }, { scope: root });

  return (
    <section ref={root} id="prices" className="gutter bg-[#ECE3D4] py-[clamp(56px,7vw,100px)]">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-ink-soft">A starting point</p>
          <h2 className="font-serif text-[clamp(38px,4.4vw,68px)] font-light leading-[1.02] tracking-tight">Plan a home you’ll love.</h2>
        </div>
        <p className="text-[14px] leading-relaxed text-ink-soft md:text-right">
          Category starting prices.<br />Your chosen design is quoted individually.
        </p>
      </div>

      <ul className="price-grid mt-[clamp(28px,3.5vw,48px)] grid gap-[clamp(14px,1.4vw,22px)] [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
        {PRICES.map((p) => {
          const inner = (
            <>
              <span className="text-[14px]">{p.action.label}</span>
              <Arrow />
            </>
          );
          const footer = 'relative flex items-center justify-between pt-5 text-ink transition-colors duration-300 hover:text-rust';
          return (
            <li key={p.name} className="price-card flex">
              <div {...luxHover}
                className="lux-card group/card flex min-h-[250px] w-full flex-col rounded-[26px] border border-white/70 bg-[linear-gradient(150deg,#FBF5EA_0%,#F3E7D3_100%)] p-[clamp(20px,1.8vw,28px)] shadow-[inset_0_1px_0_#ffffff,0_1px_2px_#7A4E2D14,0_24px_40px_-28px_#7A4E2D66] hover:shadow-[inset_0_1px_0_#ffffff,0_2px_4px_#7A4E2D1f,0_40px_60px_-30px_#7A4E2D99]">
                <h3 className="flex items-center gap-2 font-serif text-[clamp(24px,2vw,30px)] font-light">
                  {p.name}
                  <span aria-hidden className="size-2 scale-0 rounded-full bg-rust transition-transform duration-500 group-hover/card:scale-100" />
                </h3>
                <p className="mt-6 text-[12px] text-ink-soft">Starting from</p>
                <p className="mt-1 origin-left font-serif text-[clamp(34px,2.9vw,44px)] font-light leading-none transition-[color,scale] duration-500 group-hover/card:scale-[1.06] group-hover/card:text-rust">{inr(p.from)}</p>
                <p className="mb-6 mt-2 h-4 text-[12px] text-ink-soft">{p.unit ?? ''}</p>
                <div className="relative mt-auto h-px bg-ink/12">
                  <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-rust transition-transform duration-700 ease-out group-hover/card:scale-x-100" />
                </div>
                {p.action.href ? (
                  <a href={p.action.href} target="_blank" rel="noopener noreferrer" className={footer}>
                    {inner}<span className="sr-only">(opens WhatsApp)</span>
                  </a>
                ) : (
                  <button type="button" onClick={() => scrollToId(p.action.go!)} className={footer + ' text-left'}>{inner}</button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 max-w-[95ch] text-[12px] leading-relaxed text-ink-soft">
        Starting prices are category guidance, not individual model prices. Taxes, delivery and the curtain pricing unit are
        confirmed with your quote. Mattress models are available by enquiry.
      </p>
    </section>
  );
}
