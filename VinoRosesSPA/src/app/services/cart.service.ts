import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BUSINESS } from '../data/business';
import type { StemId, WrapId } from '../data/catalog';

/** A bag line stores ids only; names are shown in the visitor's current language. */
export interface CartLine {
  key: string;
  kind: 'product' | 'plan';
  /** Product id, or plan id when kind is 'plan'. */
  productId: string;
  stemId?: StemId;
  wrapId?: WrapId;
  image: string;
  unitPrice: number;
  qty: number;
}

export type NewCartLine = Omit<CartLine, 'key' | 'qty'>;

const STORAGE_KEY = 'vino-roses-cart-v2';
const MAX_QTY = 99;

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private restored = false;

  readonly lines = signal<CartLine[]>([]);
  readonly drawerOpen = signal(false);
  /** The line most recently added, for the "added to bag" toast. */
  readonly lastAdded = signal<CartLine | null>(null);

  readonly count = computed(() => this.lines().reduce((n, l) => n + l.qty, 0));
  readonly subtotal = computed(() =>
    round(this.lines().reduce((sum, l) => sum + l.unitPrice * l.qty, 0)),
  );
  readonly hasSubscription = computed(() => this.lines().some((l) => l.kind === 'plan'));
  readonly delivery = computed(() => {
    const sub = this.subtotal();
    if (sub === 0 || sub >= BUSINESS.freeDeliveryFrom || this.hasSubscription()) return 0;
    return BUSINESS.deliveryFee;
  });
  readonly total = computed(() => round(this.subtotal() + this.delivery()));
  readonly toFreeDelivery = computed(() =>
    Math.max(0, round(BUSINESS.freeDeliveryFrom - this.subtotal())),
  );

  private toastTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const lines = this.lines();
      if (this.isBrowser && this.restored) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
        } catch {
          /* storage full or disabled: cart still works for this visit */
        }
      }
    });
  }

  /** Load the saved cart. Call once after the app has rendered in the browser. */
  restore(): void {
    if (!this.isBrowser || this.restored) return;
    this.restored = true;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) this.lines.set(parsed.filter(isCartLine));
    } catch {
      /* ignore corrupt storage */
    }
  }

  add(item: NewCartLine, qty = 1): void {
    const key = [item.kind, item.productId, item.stemId ?? '', item.wrapId ?? ''].join('|');
    let added!: CartLine;
    this.lines.update((lines) => {
      const existing = lines.find((l) => l.key === key);
      if (existing) {
        return lines.map((l) =>
          l.key === key ? (added = { ...l, qty: Math.min(MAX_QTY, l.qty + qty) }) : l,
        );
      }
      added = { ...item, key, qty: Math.min(MAX_QTY, qty) };
      return [...lines, added];
    });
    this.lastAdded.set(added);
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.lastAdded.set(null), 2800);
  }

  setQty(key: string, qty: number): void {
    if (qty <= 0) return this.remove(key);
    this.lines.update((lines) =>
      lines.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, Math.floor(qty)) } : l)),
    );
  }

  remove(key: string): void {
    this.lines.update((lines) => lines.filter((l) => l.key !== key));
  }

  clear(): void {
    this.lines.set([]);
  }
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

function isCartLine(v: unknown): v is CartLine {
  const l = v as CartLine;
  return (
    !!l &&
    typeof l.key === 'string' &&
    (l.kind === 'product' || l.kind === 'plan') &&
    typeof l.productId === 'string' &&
    typeof l.unitPrice === 'number' &&
    typeof l.qty === 'number' &&
    l.qty > 0
  );
}
