export interface Product {
  id: string;
  name: string;
  stems: number;
  basePrice: number;
  image: string;
  description: string;
  badge?: string;
}

export interface StemOption {
  id: 'classic' | 'long' | 'grand';
  label: string;
  length: string;
  multiplier: number;
}

export interface WrapOption {
  id: string;
  label: string;
  swatch: string;
}

export interface Plan {
  id: string;
  name: string;
  cadence: string;
  stems: number;
  price: number;
  perks: string[];
  featured?: boolean;
}

export const STEM_OPTIONS: StemOption[] = [
  { id: 'classic', label: 'Classic', length: '50 cm', multiplier: 1 },
  { id: 'long', label: 'Long', length: '70 cm', multiplier: 1.25 },
  { id: 'grand', label: 'Grand', length: '90 cm', multiplier: 1.5 },
];

export const WRAP_OPTIONS: WrapOption[] = [
  { id: 'kraft', label: 'Kraft', swatch: '#cfa577' },
  { id: 'noir', label: 'Noir', swatch: '#1d1a1b' },
  { id: 'ivory', label: 'Ivory', swatch: '#f3ebdf' },
  { id: 'bordeaux', label: 'Bordeaux', swatch: '#5a0f1e' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'single',
    name: 'The Single Stem',
    stems: 1,
    basePrice: 9,
    image: 'images/product-single.webp',
    description: 'One perfect bloom, gift-tied with a gold ribbon. Love at first sight.',
  },
  {
    id: 'dozen',
    name: 'Classic Dozen',
    stems: 12,
    basePrice: 49,
    image: 'images/product-dozen.webp',
    description: 'Twelve velvet-red roses, hand-tied. The timeless way to say "be mine".',
    badge: 'Bestseller',
  },
  {
    id: 'two-dozen',
    name: 'Two Dozen Romance',
    stems: 24,
    basePrice: 89,
    image: 'images/product-two-dozen.webp',
    description: 'Twenty-four roses for when one dozen simply is not enough.',
  },
  {
    id: 'hatbox',
    name: 'Signature Hatbox',
    stems: 20,
    basePrice: 119,
    image: 'images/product-hatbox.webp',
    description: 'Twenty roses set in our black and gold keepsake hatbox. No vase needed.',
    badge: 'Gift-ready',
  },
  {
    id: 'heart',
    name: 'Heart of Roses',
    stems: 36,
    basePrice: 149,
    image: 'images/product-heart.webp',
    description: 'Thirty-six roses arranged in a heart-shaped box. Made for proposals.',
  },
  {
    id: 'fifty',
    name: 'The Grand Fifty',
    stems: 50,
    basePrice: 179,
    image: 'images/product-fifty.webp',
    description: 'Fifty stems of pure statement. Unforgettable on any doorstep.',
  },
  {
    id: 'hundred',
    name: 'One Hundred Roses',
    stems: 100,
    basePrice: 329,
    image: 'images/product-hundred.webp',
    description: 'A hundred roses for a love that is complete. Our most iconic bouquet.',
    badge: 'Showstopper',
  },
];

/** Products whose packaging is fixed (wrap choice does not apply). */
export const BOXED_PRODUCTS = new Set(['hatbox', 'heart']);

export const PLANS: Plan[] = [
  {
    id: 'monthly',
    name: 'Monthly Muse',
    cadence: 'every month',
    stems: 12,
    price: 45,
    perks: ['12 Classic roses', 'Free delivery', 'Skip or pause anytime'],
  },
  {
    id: 'biweekly',
    name: 'Fortnight Flame',
    cadence: 'every two weeks',
    stems: 12,
    price: 42,
    perks: ['12 Long-stem roses', 'Free delivery', 'Priority delivery slot'],
    featured: true,
  },
  {
    id: 'weekly',
    name: 'Weekly Devotion',
    cadence: 'every week',
    stems: 12,
    price: 39,
    perks: ['12 Long-stem roses', 'Free delivery', 'Complimentary vase'],
  },
];

export const MEANINGS: { count: number; meaning: string }[] = [
  { count: 1, meaning: 'Love at first sight, or a love that is still the only one.' },
  { count: 3, meaning: 'Three little words: I love you.' },
  { count: 6, meaning: 'I want to be yours.' },
  { count: 11, meaning: 'You are my one true love, the one I treasure most.' },
  { count: 12, meaning: 'Be mine. The classic declaration of love and gratitude.' },
  { count: 24, meaning: 'I am yours, every hour of every day.' },
  { count: 36, meaning: 'A romantic memory I will never forget.' },
  { count: 50, meaning: 'A love that is limitless and unconditional.' },
  { count: 99, meaning: 'I will love you until the day I die.' },
  { count: 100, meaning: 'A hundred years of devotion. Our love is complete.' },
];

export const OCCASIONS = [
  { icon: 'heart', title: "Valentine's Day", text: 'Order early. Our February slots sell out fast.' },
  { icon: 'ring', title: 'Proposals', text: 'Heart boxes and hundred-rose bouquets that help get a yes.' },
  { icon: 'glass', title: 'Anniversaries', text: 'One rose for every year together, or a dozen for every decade.' },
  { icon: 'cake', title: 'Birthdays', text: 'Turn an ordinary day into a red-carpet moment.' },
  { icon: 'feather', title: "I'm Sorry", text: 'When words are not enough, let a dozen roses speak.' },
  { icon: 'dove', title: 'Sympathy', text: 'Quiet, respectful arrangements delivered with care.' },
];

export const CARE_STEPS = [
  { title: 'Trim', text: 'Cut 2–3 cm off each stem at a 45° angle with a clean, sharp knife.' },
  { title: 'Strip', text: 'Remove any leaves that would sit below the waterline.' },
  { title: 'Feed', text: 'Fill a clean vase with cool water and add the flower food sachet.' },
  { title: 'Place', text: 'Keep away from direct sun, radiators and ripening fruit.' },
  { title: 'Refresh', text: 'Change the water and re-trim the stems every two days.' },
];

/**
 * PLACEHOLDER reviews to show the layout. Replace with genuine customer reviews before launch.
 */
export const TESTIMONIALS = [
  {
    quote: 'Your customer review goes here. Share what made the delivery special.',
    name: 'Customer name',
    detail: 'Classic Dozen',
  },
  {
    quote: 'A second review. Real words from real customers build the most trust.',
    name: 'Customer name',
    detail: 'Heart of Roses',
  },
  {
    quote: 'A third review. Mention freshness, timing or how the recipient reacted.',
    name: 'Customer name',
    detail: 'Weekly Devotion subscription',
  },
];

export const FAQS = [
  {
    q: 'Do you really only sell red roses?',
    a: 'Yes. We focus on one flower and one colour so every stem we send is the best red rose we can find. No fillers, no compromises.',
  },
  {
    q: 'Can you deliver today?',
    a: 'Order before 14:00 and we can deliver the same day within our local delivery area. After that, choose any date from tomorrow onwards.',
  },
  {
    q: 'How long will my roses last?',
    a: 'With the care steps above, our roses typically last 7–10 days. If they arrive in less than perfect condition, contact us within 7 days and we will replace them.',
  },
  {
    q: 'Can I add a personal message?',
    a: 'Every order includes a handwritten card. Add your message at checkout. You can also send anonymously.',
  },
  {
    q: 'What if the recipient is not home?',
    a: 'Our courier will call the recipient, then leave the flowers with a neighbour or in a safe place. If that is not possible, we will contact you to arrange redelivery.',
  },
  {
    q: 'How do subscriptions work?',
    a: 'Choose a plan and a delivery day. We deliver fresh roses on that schedule and you can skip, pause or cancel at any time.',
  },
  {
    q: 'Do you deliver for corporate events and weddings?',
    a: 'Absolutely. For orders of 200+ stems or recurring office deliveries, contact us for a tailored quote.',
  },
];
