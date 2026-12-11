// Language-neutral catalogue data (ids, prices, images).
// All visible text lives in src/app/i18n/{ka,en,ru}.ts, keyed by these ids.

export type ProductId = 'single' | 'dozen' | 'two-dozen' | 'hatbox' | 'heart' | 'fifty' | 'hundred';
export type StemId = 'classic' | 'long' | 'grand';
export type WrapId = 'kraft' | 'noir' | 'ivory' | 'bordeaux';
export type PlanId = 'monthly' | 'biweekly' | 'weekly';
export type BadgeId = 'bestseller' | 'giftReady' | 'showstopper';

export interface Product {
  id: ProductId;
  stems: number;
  basePrice: number;
  image: string;
  badge?: BadgeId;
}

export interface StemOption {
  id: StemId;
  cm: number;
  multiplier: number;
}

export interface WrapOption {
  id: WrapId;
  swatch: string;
}

export interface Plan {
  id: PlanId;
  stems: number;
  price: number;
  featured?: boolean;
}

export const STEM_OPTIONS: StemOption[] = [
  { id: 'classic', cm: 50, multiplier: 1 },
  { id: 'long', cm: 70, multiplier: 1.25 },
  { id: 'grand', cm: 90, multiplier: 1.5 },
];

export const WRAP_OPTIONS: WrapOption[] = [
  { id: 'kraft', swatch: '#cfa577' },
  { id: 'noir', swatch: '#1d1a1b' },
  { id: 'ivory', swatch: '#f3ebdf' },
  { id: 'bordeaux', swatch: '#5a0f1e' },
];

export const PRODUCTS: Product[] = [
  { id: 'single', stems: 1, basePrice: 9, image: 'images/photos/single.webp' },
  { id: 'dozen', stems: 12, basePrice: 49, image: 'images/photos/dozen.webp', badge: 'bestseller' },
  { id: 'two-dozen', stems: 24, basePrice: 89, image: 'images/photos/two-dozen.webp' },
  { id: 'hatbox', stems: 20, basePrice: 119, image: 'images/photos/hatbox.webp', badge: 'giftReady' },
  { id: 'heart', stems: 36, basePrice: 149, image: 'images/photos/heart.webp' },
  { id: 'fifty', stems: 50, basePrice: 179, image: 'images/photos/fifty.webp' },
  { id: 'hundred', stems: 100, basePrice: 329, image: 'images/photos/hundred.webp', badge: 'showstopper' },
];

/** Products whose packaging is fixed (wrap choice does not apply). */
export const BOXED_PRODUCTS = new Set<ProductId>(['hatbox', 'heart']);

export const PLANS: Plan[] = [
  { id: 'monthly', stems: 12, price: 45 },
  { id: 'biweekly', stems: 12, price: 42, featured: true },
  { id: 'weekly', stems: 12, price: 39 },
];

export const PLAN_IMAGE = 'images/photos/subscription.webp';

/** Rose counts with a meaning; texts are in the same order in each dictionary. */
export const MEANING_COUNTS = [1, 3, 6, 11, 12, 24, 36, 50, 99, 100];

/** Icons for the occasion cards; texts are in the same order in each dictionary. */
export const OCCASION_ICONS = ['heart', 'ring', 'glass', 'cake', 'feather', 'dove'];
