// The featured pieces on the catalogue page. Names, codes and details are placeholders:
// change them to your real product details.
export type Piece = {
  id: string;        // image file name in /public/featured
  name: string;
  room: string;
  badge: string;
  code: string;
  detail: string;
  material: string;
  finish: string;
};

export const PIECES: Piece[] = [
  { id: 'l-sectional', name: 'Fluted L-sectional', room: 'Living room', badge: 'Sofas', code: 'BKPFP001',
    detail: 'L-shaped sectional with chaise, fluted base and arms, deep seat cushions', material: 'Premium fabric upholstery and frame options', finish: 'Rust and oat' },
  { id: 'channel-bed', name: 'Channel-stitched bed', room: 'Bedroom', badge: 'Beds', code: 'BKPFP002',
    detail: 'Tall channel-stitched headboard on a fully upholstered frame', material: 'Premium fabric upholstery and frame options', finish: 'Ivory fabric' },
  { id: 'sheer-curtains', name: 'Sheer curtains', room: 'Living room', badge: 'Curtains', code: 'BKPFP003',
    detail: 'Floor-length sheer curtains that soften the light, stitched to your window size', material: 'Sheer voile with lining options', finish: 'Catalogue reference finish' },
  { id: 'marble-dining', name: 'Marble dining set', room: 'Dining', badge: 'Dining', code: 'BKPFP004',
    detail: 'Marble-top dining table with a sculpted base and upholstered chairs', material: 'Marble top, metal base, upholstered chairs', finish: 'White marble, gold-tone base' },
  { id: 'shell-chair', name: 'Shell-back chair', room: 'Dining', badge: 'Chairs', code: 'BKPFP005',
    detail: 'Scalloped shell back in soft velvet on slim legs', material: 'Velvet upholstery, metal legs', finish: 'Catalogue reference finish' },
  { id: 'marble-coffee-table', name: 'Marble coffee table', room: 'Living room', badge: 'Tables', code: 'BKPFP006',
    detail: 'Round marble-top coffee table on a solid base', material: 'Marble top and solid base', finish: 'Catalogue reference finish' },
  { id: 'leaf-console', name: 'Leaf console', room: 'Entrance', badge: 'Consoles', code: 'BKPFP007',
    detail: 'Entrance console with a sculpted leaf base and stone top', material: 'Stone top, metal base', finish: 'Catalogue reference finish' },
  { id: 'arch-side-table', name: 'Arch side table', room: 'Living room', badge: 'Tables', code: 'BKPFP008',
    detail: 'Side table with an arched base, sized to sit beside a sofa or bed', material: 'Wood and stone options', finish: 'Catalogue reference finish' },
  { id: 'recliner', name: 'Tan recliner', room: 'Living room', badge: 'Recliners', code: 'BKPFP009',
    detail: 'Deep-seated recliner with padded arms and a smooth reclining action', material: 'Leatherette upholstery, recliner mechanism', finish: 'Tan' },
  { id: 'hanging-swing', name: 'Hanging swing', room: 'Balcony', badge: 'Swings', code: 'BKPFP010',
    detail: 'Hanging swing chair with a woven shell and a soft seat cushion', material: 'Woven shell, metal stand, cushion', finish: 'Catalogue reference finish' },
];
