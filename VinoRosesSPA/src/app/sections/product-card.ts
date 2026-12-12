import { Component, computed, inject, input, signal } from '@angular/core';
import {
  BOXED_PRODUCTS,
  Product,
  STEM_OPTIONS,
  StemOption,
  VIRTUAL_GIFTS,
  VirtualGift,
  WRAP_OPTIONS,
  WrapOption,
} from '../data/catalog';
import { I18nService } from '../i18n/i18n.service';
import { CartService } from '../services/cart.service';
import { Icon } from '../shared/icon';
import { MoneyPipe } from '../shared/money.pipe';

@Component({
  selector: 'app-product-card',
  imports: [Icon, MoneyPipe],
  template: `
    @let p = product();
    @let t = i18n.t();
    @let text = t.products[p.id];
    <article class="card">
      <div class="card__media">
        @if (p.badge) {
          <span class="card__badge">{{ t.badges[p.badge] }}</span>
        }
        <img [src]="p.image" [alt]="t.shop.imgAlt(text.name, p.stems)" width="800" height="800" loading="lazy" />
      </div>
      <div class="card__body">
        <div class="card__head">
          <h3>{{ text.name }}</h3>
          <span class="card__stems">{{ t.shop.stems(p.stems) }}</span>
        </div>
        <p class="card__desc">{{ text.description }}</p>

        <fieldset class="opts">
          <legend>{{ t.shop.stemLength }}</legend>
          <div class="opts__row">
            @for (s of stems; track s.id) {
              <button
                type="button"
                class="chip"
                [class.chip--on]="stem().id === s.id"
                [attr.aria-pressed]="stem().id === s.id"
                [title]="t.stems[s.id]"
                (click)="stem.set(s)"
              >
                {{ s.cm }} {{ t.units.cm }}
              </button>
            }
          </div>
        </fieldset>

        @if (!boxed()) {
          <fieldset class="opts">
            <legend>{{ t.shop.wrap }} · <span>{{ t.wraps[wrap().id] }}</span></legend>
            <div class="opts__row">
              @for (w of wraps; track w.id) {
                <button
                  type="button"
                  class="swatch"
                  [class.swatch--on]="wrap().id === w.id"
                  [style.background]="w.swatch"
                  [attr.aria-pressed]="wrap().id === w.id"
                  [attr.aria-label]="t.wrapOf(t.wraps[w.id])"
                  [title]="t.wraps[w.id]"
                  (click)="wrap.set(w)"
                ></button>
              }
            </div>
          </fieldset>
        }

        <fieldset class="opts opts--gift">
          <legend>
            {{ t.gifts.label }} ·
            <span>{{ gift() ? t.gifts.items[gift()!.id] + ' +' + (gift()!.price | money) : t.gifts.none }}</span>
          </legend>
          <div class="opts__row">
            <button
              type="button"
              class="gift-chip"
              [class.gift-chip--on]="!gift()"
              [attr.aria-pressed]="!gift()"
              [attr.aria-label]="t.gifts.none"
              [title]="t.gifts.none"
              (click)="gift.set(null)"
            >
              <app-icon name="close" [size]="16" />
            </button>
            @for (g of gifts; track g.id) {
              <button
                type="button"
                class="gift-chip"
                [class.gift-chip--on]="gift()?.id === g.id"
                [attr.aria-pressed]="gift()?.id === g.id"
                [attr.aria-label]="t.gifts.items[g.id]"
                [title]="t.gifts.items[g.id] + ' · ' + (g.price | money)"
                (click)="gift.set(g)"
              >
                <app-icon [name]="icon(g)" [size]="18" />
              </button>
            }
          </div>
        </fieldset>

        <div class="card__foot">
          <span class="price">{{ price() | money }}</span>
          <button type="button" class="btn btn--small" (click)="add()">
            <app-icon name="plus" [size]="16" /> {{ t.shop.addToBag }}
          </button>
        </div>
      </div>
    </article>
  `,
})
export class ProductCard {
  readonly product = input.required<Product>();
  protected readonly i18n = inject(I18nService);
  private readonly cart = inject(CartService);

  protected readonly stems = STEM_OPTIONS;
  protected readonly wraps = WRAP_OPTIONS;
  protected readonly stem = signal<StemOption>(STEM_OPTIONS[0]);
  protected readonly wrap = signal<WrapOption>(WRAP_OPTIONS[0]);
  protected readonly gifts = VIRTUAL_GIFTS;
  protected readonly gift = signal<VirtualGift | null>(null);
  protected readonly boxed = computed(() => BOXED_PRODUCTS.has(this.product().id));
  protected readonly price = computed(() =>
    Math.round(this.product().basePrice * this.stem().multiplier) + (this.gift()?.price ?? 0),
  );

  protected icon(g: VirtualGift): string {
    return g.id === 'bag' ? 'handbag' : g.id;
  }

  protected add() {
    const p = this.product();
    this.cart.add({
      kind: 'product',
      productId: p.id,
      stemId: this.stem().id,
      wrapId: this.boxed() ? undefined : this.wrap().id,
      giftId: this.gift()?.id,
      image: p.image,
      unitPrice: this.price(),
    });
  }
}
