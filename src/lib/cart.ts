import { useEffect, useState } from 'react';
import { PRODUCTS } from './products';

export type CartLine = { key: string; qty: number };

const STORE = 'bkp-cart';

const load = (): CartLine[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? '[]') as CartLine[];
    return raw.filter((l) => PRODUCTS[l.key] && l.qty > 0);
  } catch {
    return [];
  }
};

/** The cart: what is in it, kept in this browser so it is still there after a refresh. */
export function useCart() {
  const [lines, setLines] = useState<CartLine[]>(load);

  useEffect(() => {
    try { localStorage.setItem(STORE, JSON.stringify(lines)); } catch { /* private mode: the cart just won't be remembered */ }
  }, [lines]);

  const add = (key: string) =>
    setLines((ls) => (ls.some((l) => l.key === key) ? ls.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { key, qty: 1 }]));
  const setQty = (key: string, qty: number) =>
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.key !== key) : ls.map((l) => (l.key === key ? { ...l, qty } : l))));
  const remove = (key: string) => setLines((ls) => ls.filter((l) => l.key !== key));
  const clear = () => setLines([]);

  const count = lines.reduce((n, l) => n + l.qty, 0);
  const has = (key: string) => lines.some((l) => l.key === key);

  return { lines, add, setQty, remove, clear, count, has };
}

export type Cart = ReturnType<typeof useCart>;
