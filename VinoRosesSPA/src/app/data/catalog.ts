// Language-neutral catalogue data (ids, prices in GEL, images).
// All visible text lives in src/app/i18n/{ka,en,ru}.ts, keyed by these ids.
//
// Gift bouquets use ODD numbers of roses: in Georgia (as across the region) even numbers
// are reserved for mourning. Keep every gift product odd.
//
// Prices were set against Tbilisi competitors in December 2026 (see the business plan):
// 11 roses 110–120 ₾, 25 roses ~250 ₾, 51 roses 510–612 ₾, 101 roses 800–1,350 ₾.

export type ProductId = 'single' | 'eleven' | 'twenty-five' | 'hatbox' | 'heart' | 'fifty-one' | 'hundred-one';
export type StemId = 'classic' | 'long' | 'grand';
export type WrapId = 'kraft' | 'noir' | 'ivory' | 'bordeaux';
export type PlanId = 'monthly' | 'biweekly' | 'weekly';
export type BadgeId = 'bestseller' | 'giftReady' | 'showstopper';
export type DigitalTierId = 'letter' | 'song' | 'eternal';

export interface Product {
  id: ProductId;
  stems: number;
  /** Price in GEL for the Classic (60 cm) stem. */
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

export interface DigitalTier {
  id: DigitalTierId;
  price: number;
  /** Features unlocked by this tier. */
  song: boolean;
  eternal: boolean;
  featured?: boolean;
}

export const STEM_OPTIONS: StemOption[] = [
  { id: 'classic', cm: 60, multiplier: 1 },
  { id: 'long', cm: 70, multiplier: 1.15 },
  { id: 'grand', cm: 80, multiplier: 1.3 },
];

export const WRAP_OPTIONS: WrapOption[] = [
  { id: 'kraft', swatch: '#cfa577' },
  { id: 'noir', swatch: '#1d1a1b' },
  { id: 'ivory', swatch: '#f3ebdf' },
  { id: 'bordeaux', swatch: '#5a0f1e' },
];

export const PRODUCTS: Product[] = [
  { id: 'single', stems: 1, basePrice: 12, image: 'images/photos/single.webp' },
  { id: 'eleven', stems: 11, basePrice: 109, image: 'images/photos/eleven.webp', badge: 'bestseller' },
  { id: 'twenty-five', stems: 25, basePrice: 229, image: 'images/photos/twenty-five.webp' },
  { id: 'hatbox', stems: 21, basePrice: 259, image: 'images/photos/hatbox.webp', badge: 'giftReady' },
  { id: 'fifty-one', stems: 51, basePrice: 489, image: 'images/photos/fifty-one.webp' },
  { id: 'heart', stems: 51, basePrice: 549, image: 'images/photos/heart.webp' },
  { id: 'hundred-one', stems: 101, basePrice: 899, image: 'images/photos/hundred-one.webp', badge: 'showstopper' },
];

/** Products whose packaging is fixed (wrap choice does not apply). */
export const BOXED_PRODUCTS = new Set<ProductId>(['hatbox', 'heart']);

export const PLANS: Plan[] = [
  { id: 'monthly', stems: 11, price: 99 },
  { id: 'biweekly', stems: 11, price: 95, featured: true },
  { id: 'weekly', stems: 11, price: 89 },
];

export const PLAN_IMAGE = 'images/photos/subscription.webp';

/** Digital QR love pages. Price in GEL. */
export const DIGITAL_TIERS: DigitalTier[] = [
  { id: 'letter', price: 9, song: false, eternal: false },
  { id: 'song', price: 19, song: true, eternal: false, featured: true },
  { id: 'eternal', price: 29, song: true, eternal: true },
];

/**
 * 3D gifts shown on a QR love page. A buyer picks one on any bouquet (or on a love page),
 * and it spins in 3D when the recipient scans the card.
 *
 * `modelUrl` is a .glb file. Until one is uploaded (planned admin panel), the love page draws
 * a built-in model for the gift's `shape`. Prices are in GEL.
 */
export type GiftId = 'heart' | 'ring' | 'diamond' | 'perfume' | 'lipstick' | 'bag' | 'car';
export type GiftShape = GiftId;

export interface VirtualGift {
  id: GiftId;
  price: number;
  shape: GiftShape;
  /** Main colour of the built-in model. */
  color: string;
  modelUrl?: string;
}

export const VIRTUAL_GIFTS: VirtualGift[] = [
  { id: 'heart', price: 5, shape: 'heart', color: '#b3122e' },
  { id: 'perfume', price: 9, shape: 'perfume', color: '#e0507a' },
  { id: 'lipstick', price: 9, shape: 'lipstick', color: '#c2183c' },
  { id: 'bag', price: 12, shape: 'bag', color: '#d66a8c' },
  { id: 'ring', price: 15, shape: 'ring', color: '#e6c27a' },
  { id: 'diamond', price: 15, shape: 'diamond', color: '#e9f4ff' },
  { id: 'car', price: 19, shape: 'car', color: '#d81b4a' },
];

export const findGift = (id: unknown) => VIRTUAL_GIFTS.find((g) => g.id === id);

export const DIGITAL_IMAGE = 'images/photos/hero.webp';
export const LOVE_MESSAGE_MAX = 600;

/** Rose counts with a meaning; texts are in the same order in each dictionary. */
export const MEANING_COUNTS = [1, 3, 5, 7, 9, 11, 15, 21, 25, 51, 101];

/** Icons for the occasion cards; texts are in the same order in each dictionary. */
export const OCCASION_ICONS = ['heart', 'ring', 'glass', 'cake', 'feather', 'dove'];
