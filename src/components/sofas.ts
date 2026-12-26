// Every sofa in the curved catalogue row, with the details shown when one is opened.
// Codes, names and details are placeholders written from the photos: replace them with your real catalogue data.
export type Sofa = {
  id: string;          // image file name in /public/sofas
  kind: string;        // small label on the card
  name: string;        // name on the card
  text: string;        // one line on the card
  code: string;        // catalogue code
  title: string;       // name in the details window
  detail: string;      // description in the details window
  material: string;
  finish: string;
  dimensions: string;
  custom: boolean;     // "Customization available"
};

const CONFIRM = 'Please confirm with our team';

export const SOFAS: Sofa[] = [
  {
    id: 'kesar-l-sectional', kind: 'L-sectional', name: 'Kesar L-sectional', text: 'Fluted rust base, oat cushions and a matching ottoman.',
    code: 'BKPSF001', title: 'Fluted L-Sectional',
    detail: 'L-shaped layout with chaise, fluted rust base and arms, oat seat cushions, matching ottoman',
    material: 'Premium fabric upholstery and frame options', finish: 'Rust fluted base, oat cushions', dimensions: CONFIRM, custom: true,
  },
  {
    id: 'shanti-bed', kind: 'Bedroom', name: 'Shanti channel bed', text: 'A tall channel-stitched headboard in soft ivory fabric.',
    code: 'BKPBD001', title: 'Channel Upholstered Bed',
    detail: 'Tall channel-stitched headboard, fully upholstered frame, soft ivory fabric look',
    material: 'Premium fabric upholstery and frame options', finish: 'Ivory fabric', dimensions: CONFIRM, custom: true,
  },
  {
    id: 'raat-u-sectional', kind: 'U-sectional', name: 'Raat leather sectional', text: 'Black leather, adjustable headrests and two deep chaises.',
    code: 'BKPSF002', title: 'Luxury Sectional',
    detail: 'Large sectional layout, deep seats, pillow arms, black leatherette look',
    material: 'Premium upholstery and frame options', finish: 'Catalogue reference finish', dimensions: CONFIRM, custom: true,
  },
  {
    id: 'moti-two-seater', kind: 'Two-seater', name: 'Moti two-seater', text: 'Channel-stitched back, flared arms and brass legs.',
    code: 'BKPSF003', title: 'Channel Two-Seater',
    detail: 'Two-seater with channel-stitched back, headrest bolster, flared arms and brass-tone legs',
    material: 'Premium fabric upholstery and frame options', finish: 'Ivory fabric, brass-tone legs', dimensions: CONFIRM, custom: true,
  },
  {
    id: 'neel-two-seater', kind: 'Two-seater', name: 'Neel quilted sofa', text: 'Diamond-quilted blue back with adjustable headrests.',
    code: 'BKPSF004', title: 'Quilted Two-Seater',
    detail: 'Two-seater with diamond-quilted back, adjustable headrests, track arms and brass-tone legs',
    material: 'Premium fabric upholstery and frame options', finish: 'Blue fabric, brass-tone legs', dimensions: CONFIRM, custom: true,
  },
  {
    id: 'koyla-chesterfield', kind: 'Three-seater', name: 'Koyla chesterfield', text: 'Deep button tufting and rolled arms in charcoal.',
    code: 'BKPSF005', title: 'Chesterfield Sofa',
    detail: 'Classic chesterfield with deep button tufting, rolled arms and loose seat cushions',
    material: 'Premium velvet-look upholstery and frame options', finish: 'Charcoal, dark metal legs', dimensions: CONFIRM, custom: true,
  },
  {
    id: 'lehar-curved', kind: 'Curved sofa', name: 'Lehar curved sofa', text: 'A sweeping teal curve, with poufs to match.',
    code: 'BKPSF006', title: 'Curved Sofa Set',
    detail: 'Sweeping curved sofa with a round ottoman and two poufs, soft textured fabric look',
    material: 'Premium fabric upholstery and frame options', finish: 'Teal, with mustard and ivory poufs', dimensions: CONFIRM, custom: true,
  },
  {
    id: 'rajmahal-grand', kind: 'Grand sectional', name: 'Rajmahal grand sectional', text: 'Two-tone leather and tilting headrests for the whole family.',
    code: 'BKPSF007', title: 'Grand Modular Sectional',
    detail: 'Extra-large modular U-sectional with chaise, tilting headrests and two-tone leatherette look',
    material: 'Premium upholstery and frame options', finish: 'Beige with brown base', dimensions: CONFIRM, custom: true,
  },
];

export const sofaSrc = (s: Sofa) => `/sofas/${s.id}.webp`;
