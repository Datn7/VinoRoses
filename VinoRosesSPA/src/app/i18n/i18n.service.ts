import { DOCUMENT, Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { DIGITAL_TIERS, VIRTUAL_GIFTS, PLANS, PRODUCTS, STEM_OPTIONS, WRAP_OPTIONS } from '../data/catalog';
import type { CartLine } from '../services/cart.service';
import { Dict, en } from './en';
import { ka } from './ka';
import { ru } from './ru';

export type Lang = 'ka' | 'en' | 'ru';

export const LANGS: { code: Lang; label: string; short: string; locale: string }[] = [
  { code: 'ka', label: 'ქართული', short: 'ქარ', locale: 'ka-GE' },
  { code: 'en', label: 'English', short: 'EN', locale: 'en-US' },
  { code: 'ru', label: 'Русский', short: 'RU', locale: 'ru-RU' },
];

export const DEFAULT_LANG: Lang = 'ka';
const DICTS: Record<Lang, Dict> = { ka, en, ru };
const STORAGE_KEY = 'vino-roses-lang';

const isLang = (v: unknown): v is Lang => v === 'ka' || v === 'en' || v === 'ru';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly doc = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private restored = false;
  /** True while a love page shows its own language; that choice is not saved. */
  private previewing = false;

  readonly lang = signal<Lang>(DEFAULT_LANG);
  readonly t = computed(() => DICTS[this.lang()]);
  readonly locale = computed(() => LANGS.find((l) => l.code === this.lang())!.locale);

  constructor() {
    this.applyDocument();
    effect(() => {
      this.applyDocument();
      if (this.isBrowser && this.restored && !this.previewing) {
        try {
          localStorage.setItem(STORAGE_KEY, this.lang());
        } catch {
          /* storage disabled */
        }
      }
    });
  }

  /** Pick up ?lang= or the saved choice. Call once after the app has rendered in the browser. */
  restore(): void {
    if (!this.isBrowser || this.restored) return;
    const fromUrl = new URLSearchParams(location.search).get('lang');
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* storage disabled */
    }
    const lang = isLang(fromUrl) ? fromUrl : isLang(saved) ? saved : null;
    if (lang && !this.previewing) this.lang.set(lang);
    this.restored = true;
  }

  /** Show the page in a given language without saving it as the visitor's choice (love pages). */
  preview(lang: Lang): void {
    this.previewing = true;
    this.lang.set(lang);
  }

  set(lang: Lang): void {
    this.previewing = false;
    this.restored = true;
    this.lang.set(lang);
  }

  /** Dictionary for a specific language (e.g. order details for the shop in Georgian). */
  dict(lang: Lang): Dict {
    return DICTS[lang];
  }

  // ---- cart helpers: cart lines store ids, text is resolved in the current language ----

  lineName(line: CartLine, lang: Lang = this.lang()): string {
    const t = DICTS[lang];
    if (line.kind === 'digital') {
      const tier = DIGITAL_TIERS.find((d) => d.id === line.productId);
      return tier ? t.digital.lineName(t.digital.tiers[tier.id].name) : line.productId;
    }
    if (line.kind === 'plan') {
      const plan = PLANS.find((p) => p.id === line.productId);
      return plan ? t.subs.lineName(t.subs.plans[plan.id].name) : line.productId;
    }
    const product = PRODUCTS.find((p) => p.id === line.productId);
    return product ? t.products[product.id].name : line.productId;
  }

  lineOptions(line: CartLine, lang: Lang = this.lang()): string {
    const t = DICTS[lang];
    const gift = VIRTUAL_GIFTS.find((g) => g.id === line.giftId);
    const giftText = gift ? t.gifts.option(t.gifts.items[gift.id]) : '';
    if (line.kind === 'digital') {
      return [line.note ? t.digital.lineFor(line.note.to) : '', giftText].filter(Boolean).join(' · ');
    }
    if (line.kind === 'plan') {
      const plan = PLANS.find((p) => p.id === line.productId);
      return plan ? t.subs.lineOptions(plan.stems, t.subs.plans[plan.id].cadence) : '';
    }
    const parts: string[] = [];
    const stem = STEM_OPTIONS.find((s) => s.id === line.stemId);
    if (stem) parts.push(`${t.stems[stem.id]} ${stem.cm} ${t.units.cm}`);
    const wrap = WRAP_OPTIONS.find((w) => w.id === line.wrapId);
    if (wrap) parts.push(t.wrapOf(t.wraps[wrap.id]));
    if (giftText) parts.push(giftText);
    return parts.join(' · ');
  }

  private applyDocument(): void {
    const t = this.t();
    this.doc.documentElement.lang = this.lang();
    this.title.setTitle(t.meta.title);
    this.meta.updateTag({ name: 'description', content: t.meta.description });
    this.meta.updateTag({ property: 'og:title', content: t.meta.title });
    this.meta.updateTag({ property: 'og:description', content: t.meta.description });
    this.meta.updateTag({ property: 'og:locale', content: this.locale().replace('-', '_') });
  }
}
