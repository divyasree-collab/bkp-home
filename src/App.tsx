import { useCallback, useEffect, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger, initSmoothScroll, setScrollLocked, scrollToId, scrollToTop } from './lib/scroll';
import DoorIntro from './components/DoorIntro';
import Nav, { SECTIONS, type Page } from './components/Nav';
import Hero from './components/Hero';
import Anatomy from './components/Anatomy';
import Craft from './components/Craft';
import Collections from './components/Collections';
import ProductModal, { type Opened } from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import CartToast, { type Toast } from './components/CartToast';
import { useCart } from './lib/cart';
import { CHAIR_KEYS, PIECE_KEYS, SOFA_KEYS } from './lib/products';
import Footer from './components/Footer';
import MobileTabBar from './components/MobileTabBar';
import AboutPage from './pages/AboutPage';
import CataloguePage from './pages/CataloguePage';

initSmoothScroll();
ScrollTrigger.clearScrollMemory('manual'); // each page starts at the top; ScrollTrigger keeps this setting

const pageFromPath = (): Page => {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/about' ? 'about' : path === '/catalogue' ? 'catalogue' : 'home';
};

/** The scrolling home page. Section highlighting is created here, after the pinned sections, so it measures their real lengths. */
function Home({ revealed, onActive, onPick, paused, onCatalogue }: { revealed: boolean; onActive: (id: string) => void; onPick: (i: number) => void; paused: boolean; onCatalogue: () => void }) {
  useGSAP(() => {
    SECTIONS.forEach(({ id }) =>
      ScrollTrigger.create({ trigger: '#' + id, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => s.isActive && onActive(id) }),
    );
  });
  return (
    <main>
      <Hero revealed={revealed} />
      <Anatomy />
      <Craft />
      <Collections onPick={onPick} paused={paused} onCatalogue={onCatalogue} />
    </main>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>(pageFromPath);
  // the door only opens when the visit starts on the home page
  const [revealed, setRevealed] = useState(page !== 'home');
  const [introDone, setIntroDone] = useState(page !== 'home');
  const [active, setActive] = useState('home');
  const cart = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [opened, setOpened] = useState<Opened>(null);
  const [toast, setToast] = useState<Toast>(null);
  const hideToast = useCallback(() => setToast(null), []);
  // add to the cart and say so at the top of the screen
  const addToCart = (key: string) => { cart.add(key); setToast({ key, id: Date.now() }); };
  const openProduct = useCallback((list: string[], index: number) => setOpened({ list, index }), []);
  // from the cart: open a product among the others of its kind
  const openByKey = (key: string) => {
    const list = [SOFA_KEYS, CHAIR_KEYS, PIECE_KEYS].find((l) => l.includes(key)) ?? [key];
    setCartOpen(false);
    openProduct(list, list.indexOf(key));
  };
  const [pendingSection, setPendingSection] = useState<string | null>(null);

  useEffect(() => {
    if (page !== 'home') setScrollLocked(false); // no door to wait for
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    return () => window.removeEventListener('load', refresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the browser's back and forward buttons move between the pages too
  useEffect(() => {
    const onPop = () => { setPage(pageFromPath()); setPendingSection(window.location.hash.slice(1) || null); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  /** go to a page, and on the home page optionally to one of its sections */
  const navigate = (to: Page, section?: string) => {
    if (to === page) {
      if (section) scrollToId('#' + section);
      else scrollToTop();
      return;
    }
    window.history.pushState(null, '', to === 'home' ? `/${section ? '#' + section : ''}` : '/' + to);
    setPage(to);
    setPendingSection(section ?? null);
    if (to !== 'home') setActive(to);
  };

  // after switching pages: start at the top, or at the section that was asked for
  useEffect(() => {
    scrollToTop();
    if (page === 'home') setActive('home');
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
      if (pendingSection) scrollToId('#' + pendingSection, true);
      setPendingSection(null);
    }, 120);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return (
    <>
      {page === 'home' && !introDone && (
        <DoorIntro
          onReveal={() => setRevealed(true)}
          onDone={() => { setIntroDone(true); setScrollLocked(false); ScrollTrigger.refresh(); }}
        />
      )}
      <Nav active={page === 'home' ? active : page} cart={cart.count} page={page} onNavigate={navigate} onOpenCart={() => setCartOpen(true)} />
      {page === 'home'
        ? <Home revealed={revealed} onActive={setActive} onPick={(i) => openProduct(CHAIR_KEYS, i)} paused={opened !== null} onCatalogue={() => navigate('catalogue')} />
        : page === 'about' ? <AboutPage /> : <CataloguePage onNavigate={navigate} onOpen={openProduct} />}
      <Footer onNavigate={navigate} />
      <MobileTabBar page={page} active={active} onNavigate={navigate} />
      <ProductModal opened={opened} onClose={() => setOpened(null)} onChange={(index) => setOpened((o) => (o ? { ...o, index } : o))}
        inCart={cart.has} onAdd={addToCart} onViewCart={() => setCartOpen(true)} />
      <CartToast toast={toast} onDone={hideToast} onViewCart={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} cart={cart} onClose={() => setCartOpen(false)} onOpenProduct={openByKey} />
    </>
  );
}
