import { useEffect, useRef } from 'react';
import { gsap } from '../lib/scroll';
import Logo from './Logo';

export const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'anatomy', label: 'Anatomy' },
  { id: 'craft', label: 'Craft' },
  { id: 'collections', label: 'Collections' },
] as const;

export type Page = 'home' | 'about' | 'catalogue';

type Props = {
  active: string;
  cart: number;
  page: Page;
  onNavigate: (to: Page, section?: string) => void;
  onOpenCart: () => void;
};

const pill = (on: boolean) =>
  `whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs transition-colors duration-300 md:px-4 md:py-2 md:text-sm ${
    on ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
  }`;

export default function Nav({ active, cart, page, onNavigate, onOpenCart }: Props) {
  const cartRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (cart > 0) gsap.fromTo(cartRef.current, { scale: 1.25 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
  }, [cart]);

  // plain clicks stay in the app; ctrl/cmd-click still opens a new tab
  const go = (e: React.MouseEvent, to: Page, section?: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(to, section);
  };

  return (
    <header className="gutter pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-2 py-[18px] [&>*]:pointer-events-auto">
      <a href="/" onClick={(e) => go(e, 'home')} className="shrink-0 rounded-full bg-white/70 px-4 py-2.5 no-underline backdrop-blur-md" aria-label="BKP Homes, home"><Logo compact /></a>
      <nav aria-label="Main" className="hidden lg:flex max-w-full gap-0.5 overflow-x-auto rounded-full bg-white/70 p-[5px] shadow-[0_1px_0_#0000000d,0_8px_24px_-12px_#26301F40] backdrop-blur-md [scrollbar-width:none]">
        {SECTIONS.map((s) => {
          const on = page === 'home' && active === s.id;
          return (
            <a key={s.id} href={'/#' + s.id} onClick={(e) => go(e, 'home', s.id)} aria-current={on ? 'true' : undefined}
              className={`${pill(on)} ${s.id === 'collections' ? '' : 'hidden sm:inline'}`}>
              {s.id === 'collections' ? <><span className="sm:hidden">Chairs</span><span className="hidden sm:inline">{s.label}</span></> : s.label}
            </a>
          );
        })}
        <a href="/catalogue" onClick={(e) => go(e, 'catalogue')} aria-current={page === 'catalogue' ? 'page' : undefined} className={pill(page === 'catalogue')}>
          Catalogue
        </a>
        <a href="/about" onClick={(e) => go(e, 'about')} aria-current={page === 'about' ? 'page' : undefined} className={pill(page === 'about')}>
          About us
        </a>
      </nav>
      <button ref={cartRef} type="button" onClick={onOpenCart} aria-label={`Cart, ${cart} item${cart === 1 ? '' : 's'}`} className="relative grid size-[42px] shrink-0 place-items-center rounded-full bg-white/70 backdrop-blur-md">
        <svg viewBox="0 0 24 24" aria-hidden className="size-5">
          <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className={`absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-rust text-[11px] text-white transition-transform ${cart ? 'scale-100' : 'scale-0'}`}>
          {cart}
        </span>
      </button>
    </header>
  );
}
