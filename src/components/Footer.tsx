import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, reduceMotion, scrollToTop } from '../lib/scroll';
import type { Page } from './Nav';
import { PHONE_DISPLAY, PHONE_TEL, SHOWROOMS, WHATSAPP_URL } from './Showrooms';

type Go = (to: Page, section?: string) => void;
type Item = { label: string; to?: Page; section?: string; href?: string };

const COLS: { title: string; items: Item[] }[] = [
  { title: 'Shop', items: [
    { label: 'Sofas', to: 'catalogue' }, { label: 'Chairs', to: 'home', section: 'collections' },
    { label: 'Dining tables', to: 'catalogue' }, { label: 'Beds & mattresses', to: 'catalogue' }, { label: 'Curtains', to: 'catalogue' },
  ] },
  { title: 'Explore', items: [
    { label: 'Home', to: 'home' }, { label: 'Anatomy', to: 'home', section: 'anatomy' },
    { label: 'Craft', to: 'home', section: 'craft' }, { label: 'Catalogue', to: 'catalogue' }, { label: 'About us', to: 'about' },
  ] },
  { title: 'Showrooms', items: SHOWROOMS.map((s) => ({ label: s.city, href: s.map })) },
  { title: 'Contact', items: [
    { label: PHONE_DISPLAY, href: PHONE_TEL }, { label: 'WhatsApp us', href: WHATSAPP_URL }, { label: 'Every day · 11 AM–9 PM' },
  ] },
];

const AUTOFY_MESSAGE = [
  'Hi Autofy.ai Team! 👋',
  '',
  'I came across your amazing work and would love to connect with you.',
  '',
  "I'm interested in learning more about:",
  '✅ Your services and expertise',
  '✅ How you can help my business grow',
  '✅ Pricing and packages',
].join('\n');
const AUTOFY_CHAT = `https://wa.me/919392472134?text=${encodeURIComponent(AUTOFY_MESSAGE)}`;

const ICON = 'grid size-10 place-items-center rounded-full border border-ink/12 bg-white text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-paper';

/** Footer: logo and links on top, and the name standing huge in a warm landscape below. */
export default function Footer({ onNavigate }: { onNavigate: Go }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (reduceMotion) return;
    // stage one: the name waits blurred and faint; stage two: it sharpens into clear dark letters
    gsap.fromTo('.foot-word', { yPercent: 14, opacity: 0.3, filter: 'blur(8px)' }, {
      yPercent: 0, opacity: 1, filter: 'blur(0px)', ease: 'none',
      scrollTrigger: { trigger: '.foot-scene', start: 'top bottom', end: 'bottom bottom', scrub: true },
    });
  }, { scope: root });

  const link = (it: Item) => {
    const cls = 'group/l inline-flex items-center text-[14px] text-ink-soft transition-colors hover:text-rust';
    const dash = <span aria-hidden className="h-px w-0 bg-rust transition-all duration-300 group-hover/l:mr-1.5 group-hover/l:w-3" />;
    if (it.to) {
      const href = it.to === 'home' ? `/${it.section ? '#' + it.section : ''}` : '/' + it.to;
      return <a href={href} onClick={(e) => { e.preventDefault(); onNavigate(it.to!, it.section); }} className={cls}>{dash}{it.label}</a>;
    }
    if (it.href) {
      const out = it.href.startsWith('http');
      return <a href={it.href} {...(out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={cls}>{dash}{it.label}</a>;
    }
    return <span className="text-[14px] text-ink-soft">{it.label}</span>;
  };

  return (
    <footer ref={root} className="relative overflow-hidden bg-paper text-ink">
      {/* logo, line and links */}
      <div className="gutter grid gap-12 pb-[clamp(20px,2.4vw,36px)] pt-[clamp(56px,7vw,96px)] lg:grid-cols-[1fr_1.7fr]">
        <div>
          <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('home'); }} className="inline-flex items-center gap-3" aria-label="BKP Homes, home">
            <img src="/logo-bkp.webp" alt="" className="-my-2 h-[88px] w-auto" />
            <span className="font-serif text-[28px] font-light leading-none tracking-tight">BKP Homes</span>
          </a>
          <p className="mt-4 max-w-[34ch] text-[14px] leading-relaxed text-ink-soft">
            Furniture made in our own workshop, for homes that are lived in every day.
          </p>
          <div className="mt-6 flex gap-2.5">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className={ICON}>
              <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden><path fill="currentColor" d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.3 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.9a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1Zm4.5-6c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z" /></svg>
            </a>
            <a href={PHONE_TEL} aria-label={`Call ${PHONE_DISPLAY}`} className={ICON}>
              <svg viewBox="0 0 24 24" className="size-[17px]" aria-hidden><path fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" d="M5 3.5h3.2l1.6 4-2 1.3a10.5 10.5 0 0 0 7.4 7.4l1.3-2 4 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5Z" /></svg>
            </a>
            <a href="/catalogue" onClick={(e) => { e.preventDefault(); onNavigate('catalogue', 'showrooms'); }} aria-label="Our showrooms" className={ICON}>
              <svg viewBox="0 0 24 24" className="size-[17px]" aria-hidden><path fill="none" stroke="currentColor" strokeWidth="1.7" d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
          {COLS.map((c) => (
            <div key={c.title}>
              <h4 className="text-[14px] font-semibold text-ink">{c.title}</h4>
              <ul className="mt-4 grid gap-2.5">{c.items.map((it) => <li key={it.label}>{link(it)}</li>)}</ul>
            </div>
          ))}
        </div>

      </div>

      {/* the big name sits right under the links in dark ink, fading softly at the very bottom */}
      <div className="foot-scene relative -mt-0.5 sm:-mt-[clamp(10px,2.2vw,34px)] h-[13.6vw] overflow-hidden">
        <p aria-hidden
          className="foot-word absolute inset-x-0 top-0 select-none whitespace-nowrap text-center font-serif text-[17.6vw] font-normal leading-[0.8] tracking-[-0.035em] text-ink [mask-image:linear-gradient(180deg,#000_0%,#000_62%,#0008_86%,#0003_100%)]">
          BKP Homes
        </p>
      </div>

      <div className="gutter">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 py-5 text-[13px] text-ink-soft">
          <span>© 2026 BKP Homes Furniture. All rights reserved.</span>
          <a href="#" onClick={(e) => { e.preventDefault(); scrollToTop(); }}
            className="group inline-flex items-center gap-2 transition-colors hover:text-rust">
            Back to the top
            <span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5">↑</span>
          </a>
        </div>

        {/* the studio that made the site: a bigger pill at the very bottom, centred; tapping the name opens a WhatsApp chat with Autofy */}
        <div className="flex justify-center pb-7 pt-1 sm:pb-9">
          <p className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full bg-[#F1EEE4] px-6 py-3.5 text-center text-[15px] font-semibold tracking-[-0.01em] text-ink shadow-[0_14px_34px_-16px_#26301F66] ring-1 ring-ink/10 sm:px-8 sm:py-4 sm:text-[18px]">
            Designed and Developed by
            <a href={AUTOFY_CHAT} target="_blank" rel="noopener noreferrer" aria-label="Chat with Autofy.ai on WhatsApp"
              className="rounded-full bg-rust px-3.5 py-1 text-[16px] font-bold text-paper shadow-[0_6px_16px_-6px_#B4532A99] transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink sm:text-[19px]">
              Autofy.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
