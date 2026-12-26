// The chair collection: each one is a cut-out photo in /public/chairs.
export type Chair = {
  id: string;
  name: string;
  type: string;
  price: number;
  rating: number;
  reviews: number;
  desc: string;
  specs: Record<string, string>;
  /** height on the platform, relative to an average chair */
  h: number;
};

export const CHAIRS: Chair[] = [
  { id: 'channel-dining', name: 'Lehar channel chair', type: 'Dining armchair', price: 18900, rating: 4.7, reviews: 164, h: 1,
    desc: 'Deep vertical channels in soft charcoal velvet wrap round to the arms, on slim black steel legs.',
    specs: { Upholstery: 'Charcoal velvet', Legs: 'Powder-coated steel', Size: '58 × 56 × 84 cm' } },
  { id: 'curve-leather', name: 'Ghera bentwood chair', type: 'Dining chair', price: 22500, rating: 4.8, reviews: 98, h: 0.96,
    desc: 'One sweep of moulded walnut holds a padded black seat, with an open back that keeps it light.',
    specs: { Upholstery: 'Black leatherette', Frame: 'Bent walnut ply', Size: '57 × 54 × 79 cm' } },
  { id: 'boucle-lounge', name: 'Badal bouclé chair', type: 'Accent chair', price: 27900, rating: 4.6, reviews: 72, h: 0.98,
    desc: 'A rounded back that curls in to hold you, covered in nubby charcoal bouclé with a bolster cushion.',
    specs: { Upholstery: 'Charcoal bouclé', Legs: 'Black steel', Size: '70 × 72 × 80 cm' } },
  { id: 'tufted-wing', name: 'Nila tufted armchair', type: 'Armchair', price: 34900, rating: 4.9, reviews: 141, h: 1.06,
    desc: 'Button-tufted teal velvet, flared arms and a loose lumbar cushion, on tapered legs with brass caps.',
    specs: { Upholstery: 'Teal velvet', Legs: 'Ash, brass caps', Size: '78 × 80 × 92 cm' } },
  { id: 'saddle-tub', name: 'Santra channel tub chair', type: 'Lounge chair', price: 31500, rating: 4.7, reviews: 86, h: 0.98,
    desc: 'Tangerine leather stitched in fine channels, a deep round seat and a houndstooth cushion.',
    specs: { Upholstery: 'Orange leather', Legs: 'Black, brass caps', Size: '76 × 74 × 82 cm' } },
  { id: 'shell-velvet', name: 'Seep shell chair', type: 'Accent chair', price: 19900, rating: 4.5, reviews: 203, h: 0.92,
    desc: 'A scalloped shell back in soft teal velvet, on fine gold legs. Small enough for a bedroom corner.',
    specs: { Upholstery: 'Teal velvet', Legs: 'Gold-finish steel', Size: '66 × 64 × 80 cm' } },
  { id: 'frame-dining', name: 'Saral frame chair', type: 'Dining chair', price: 16500, rating: 4.6, reviews: 119, h: 0.9,
    desc: 'An open frame of dark-stained ash with a curved linen backrest and seat. Light, strong and stackable.',
    specs: { Frame: 'Solid ash, wenge stain', Upholstery: 'Oat linen', Size: '55 × 52 × 77 cm' } },
];

export const chairSrc = (c: Chair) => `/chairs/${c.id}.webp`;
export const formatINR = (n: number) => '₹' + n.toLocaleString('en-IN');
