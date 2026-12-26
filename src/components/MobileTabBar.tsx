import { useEffect, useState } from 'react';
import type { Page } from './Nav';

type Tab = { key: string; label: string; to: Page; section?: string; icon: React.ReactNode };

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const TABS: Tab[] = [
  { key: 'home', label: 'Home', to: 'home',
    icon: <path {...S} d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.5Z" /> },
  { key: 'collections', label: 'Chairs', to: 'home', section: 'collections',
    icon: <><path {...S} d="M7 11V5.5A1.5 1.5 0 0 1 8.5 4h7A1.5 1.5 0 0 1 17 5.5V11" /><path {...S} d="M5 11h14v3.5H5zM6.5 14.5V20M17.5 14.5V20" /></> },
  { key: 'catalogue', label: 'Catalogue', to: 'catalogue',
    icon: <><rect {...S} x="4" y="4" width="7" height="7" rx="1.5" /><rect {...S} x="13" y="4" width="7" height="7" rx="1.5" /><rect {...S} x="4" y="13" width="7" height="7" rx="1.5" /><rect {...S} x="13" y="13" width="7" height="7" rx="1.5" /></> },
  { key: 'showrooms', label: 'Showrooms', to: 'catalogue', section: 'showrooms',
    icon: <><path {...S} d="M12 20.5s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" /><circle {...S} cx="12" cy="9.5" r="2.3" /></> },
  { key: 'about', label: 'About', to: 'about',
    icon: <><circle {...S} cx="9" cy="8.5" r="3" /><path {...S} d="M3.5 19.5a5.5 5.5 0 0 1 11 0" /><circle {...S} cx="16.5" cy="9" r="2.4" /><path {...S} d="M15.5 14.2a4.6 4.6 0 0 1 5 5.3" /></> },
];

/** Phone and tablet tab bar fixed to the bottom of the screen: one icon per page, the current one lit up. */
export default function MobileTabBar({ page, active, onNavigate }: { page: Page; active: string; onNavigate: (to: Page, section?: string) => void }) {
  // on the catalogue page, the Showrooms tab takes over once the showrooms section is on screen
  const [atShowrooms, setAtShowrooms] = useState(false);
  useEffect(() => {
    if (page !== 'catalogue') { setAtShowrooms(false); return; }
    const check = () => {
      const r = document.getElementById('showrooms')?.getBoundingClientRect();
      setAtShowrooms(!!r && r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.25);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { window.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, [page]);

  const current =
    page === 'about' ? 'about'
    : page === 'catalogue' ? (atShowrooms ? 'showrooms' : 'catalogue')
    : active === 'collections' ? 'collections' : 'home';

  return (
    <nav aria-label="Pages"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-ink/10 bg-white/92 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-18px_#26301F55] backdrop-blur-lg lg:hidden max-md:inset-x-3 max-md:bottom-[calc(10px+env(safe-area-inset-bottom))] max-md:rounded-[22px] max-md:border max-md:pb-0 max-md:shadow-[0_14px_34px_-14px_#26301F66]">
      <ul className="mx-auto grid max-w-[520px] grid-cols-5 px-1.5 pt-1.5 pb-1">
        {TABS.map((t) => {
          const on = current === t.key;
          const href = t.to === 'home' ? `/${t.section ? '#' + t.section : ''}` : `/${t.to}${t.section ? '#' + t.section : ''}`;
          return (
            <li key={t.key}>
              <a href={href} aria-current={on ? 'page' : undefined}
                onClick={(e) => { e.preventDefault(); onNavigate(t.to, t.section); }}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-1 text-[10.5px] font-medium transition-colors active:scale-95 ${on ? 'text-rust' : 'text-ink-soft'}`}>
                <span className={`grid h-8 w-12 place-items-center transition-colors duration-300 rounded-full ${on ? 'bg-rust/12' : ''}`}>
                  <svg viewBox="0 0 24 24" aria-hidden className="size-[21px]">{t.icon}</svg>
                </span>
                {t.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
