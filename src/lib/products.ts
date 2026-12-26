// One list of everything that can be opened and added to the cart: the sofas, the chairs and the featured pieces.
import { SOFAS } from '../components/sofas';
import { CHAIRS } from '../components/chairs';
import { PIECES } from '../components/featured';

export type Product = {
  key: string;
  code: string;
  title: string;
  detail: string;
  /** in rupees; leave out for "Price on request" */
  price?: number;
  /** the main photo first, then the close-up */
  photos: string[];
  /** cut-out photos (the chairs) sit on a soft backdrop instead of filling the frame */
  cutout: boolean;
  rows: [string, string][];
  custom: boolean;
};

const CONFIRM = 'Please confirm with our team';
const two = (folder: string, id: string) => [`/${folder}/${id}.webp`, `/${folder}/${id}-2.webp`];

const sofaProducts: Product[] = SOFAS.map((s) => ({
  key: 'sofa:' + s.id, code: s.code, title: s.title, detail: s.detail, photos: two('sofas', s.id), cutout: false,
  rows: [['Material', s.material], ['Finish', s.finish], ['Dimensions', s.dimensions]], custom: s.custom,
}));

const chairProducts: Product[] = CHAIRS.map((c, i) => ({
  key: 'chair:' + c.id, code: `BKPCH${String(i + 1).padStart(3, '0')}`, title: c.name, detail: c.desc, price: c.price,
  photos: two('chairs', c.id), cutout: true,
  rows: [['Type', c.type], ...Object.entries(c.specs)] as [string, string][], custom: true,
}));

const pieceProducts: Product[] = PIECES.map((p) => ({
  key: 'piece:' + p.id, code: p.code, title: p.name, detail: p.detail, photos: two('featured', p.id), cutout: false,
  rows: [['Material', p.material], ['Finish', p.finish], ['Dimensions', CONFIRM]], custom: true,
}));

export const PRODUCTS: Record<string, Product> = Object.fromEntries(
  [...sofaProducts, ...chairProducts, ...pieceProducts].map((p) => [p.key, p]),
);

export const SOFA_KEYS = sofaProducts.map((p) => p.key);
export const CHAIR_KEYS = chairProducts.map((p) => p.key);
export const PIECE_KEYS = pieceProducts.map((p) => p.key);

export const formatINR = (n: number) => '₹' + n.toLocaleString('en-IN');
export const priceLabel = (p: Product) => (p.price ? formatINR(p.price) : 'Price on request');
