import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, reduceMotion } from '../lib/scroll';
import { luxHover } from '../lib/hover';

export const PHONE_DISPLAY = '+91 92810 64747';
export const PHONE_TEL = 'tel:+919281064747';
export const WHATSAPP_URL = 'https://wa.me/919281064747';

export const SHOWROOMS = [
  {
    city: 'Kondapur',
    address: '2 91/6, BP Raju Marg, Kondapur, Venkat Enclave, Whitefields, HITEC City, Hyderabad, Telangana 500084',
    map: 'https://www.google.com/maps/place/BKP+Homes+Furniture/data=!4m2!3m1!1s0x0:0x45da564461069d6d',
  },
  {
    city: 'Karmanghat',
    address: 'Sy no 32, Ground floor, SV Constructions Building, opp. SBI Bank, Saroornagar, Adhikari Nagar, Vijaypuri Colony, Karmanghat, Hyderabad, Telangana 500035',
    map: 'https://www.google.com/maps/place/BKP+Homes+Furniture,+Karmanghat/data=!4m2!3m1!1s0x0:0xed44ab516faaa265',
  },
  {
    city: 'Vijayawada',
    address: 'Nehru Rd, 1 Town, Tarapet, Vijayawada, Kolanukonda, Andhra Pradesh 522501',
    map: 'https://www.google.com/maps/place/BKP+HOMES+FURNITURE/data=!4m2!3m1!1s0x0:0xefe5aa6e9195da17',
  },
];

const HOURS = 'Every day · 11 AM–9 PM';

/** "Come a little closer": phone number and the three showrooms with directions. */
export default function Showrooms() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (reduceMotion) return;
    gsap.from('.room', {
      y: 40, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: '.rooms', start: 'top 85%' },
    });
  }, { scope: root });

  return (
    <section ref={root} id="showrooms" className="gutter bg-paper py-[clamp(64px,8vw,120px)]">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-ink-soft">See it. Feel it. Make it yours.</p>
          <h2 className="font-serif text-[clamp(40px,5vw,80px)] font-light leading-[1] tracking-tight">Come a little <em className="text-rust">closer.</em></h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={PHONE_TEL} className="group/ph inline-flex items-center gap-3 rounded-full bg-ink py-2 pl-2 pr-6 font-medium text-paper transition-colors hover:bg-rust">
            <span aria-hidden className="grid size-9 place-items-center rounded-full bg-paper text-ink">
              <svg viewBox="0 0 24 24" className="size-4 group-hover/ph:animate-[phone-ring_0.6s_ease-in-out_infinite]"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8Z" fill="currentColor" /></svg>
            </span>
            {PHONE_DISPLAY}
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center rounded-full border border-ink/20 px-6 py-3 font-medium transition-colors hover:border-ink">
            WhatsApp us <span aria-hidden className="ml-2">↗</span><span className="sr-only">(opens WhatsApp)</span>
          </a>
        </div>
      </div>

      <ul className="rooms mt-[clamp(32px,4vw,56px)] grid gap-[clamp(14px,1.4vw,22px)] md:grid-cols-3">
        {SHOWROOMS.map((s, i) => (
          <li key={s.city} className="room flex">
            <div {...luxHover}
              className="lux-card group/card flex w-full flex-col rounded-[24px] border border-ink/10 bg-white/60 p-[clamp(22px,2vw,32px)] shadow-[0_1px_0_#0000000a] hover:bg-white hover:shadow-[0_40px_60px_-34px_#26301F66]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] font-medium tracking-[0.16em] text-ink-soft">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="relative mt-1 inline-block font-serif text-[clamp(26px,2.2vw,34px)] font-light">
                    {s.city}
                    <span aria-hidden className="absolute -bottom-0.5 left-0 h-[2px] w-full origin-left scale-x-0 bg-rust transition-transform duration-500 ease-out group-hover/card:scale-x-100" />
                  </h3>
                </div>
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-linen text-ink transition-colors duration-500 group-hover/card:bg-rust group-hover/card:text-paper">
                  <svg viewBox="0 0 24 24" className="size-5 group-hover/card:animate-[pin-bounce_0.9s_ease-in-out_infinite]">
                    <path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <circle cx="12" cy="10" r="2.3" fill="currentColor" />
                  </svg>
                </span>
              </div>
              <p className="mt-4 text-[14px] leading-relaxed text-ink-soft transition-colors duration-500 group-hover/card:text-ink">{s.address}</p>
              <p className="mb-6 mt-4 flex items-center gap-2.5 text-[13px] font-medium">
                <span aria-hidden className="relative flex size-2">
                  <span className="absolute inline-flex size-full rounded-full bg-sage-deep opacity-0 group-hover/card:animate-ping group-hover/card:opacity-70" />
                  <span className="relative inline-flex size-2 rounded-full bg-sage-deep" />
                </span>
                {HOURS}
              </p>
              <a href={s.map} target="_blank" rel="noopener noreferrer"
                className="relative isolate mt-auto flex items-center justify-between overflow-hidden rounded-full border border-ink/12 px-5 py-3 text-[14px] font-medium transition-colors duration-500 group-hover/card:border-ink group-hover/card:text-paper">
                <span aria-hidden className="absolute inset-0 -z-10 origin-left scale-x-0 rounded-full bg-ink transition-transform duration-500 ease-out group-hover/card:scale-x-100" />
                Get directions
                <span aria-hidden className="transition-transform duration-500 group-hover/card:translate-x-1 group-hover/card:-translate-y-0.5">↗</span>
                <span className="sr-only">to the {s.city} showroom on Google Maps (opens in a new tab)</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
