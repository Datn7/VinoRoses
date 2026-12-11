import { Component, computed, inject, input, signal } from '@angular/core';
import {
  BOXED_PRODUCTS,
  Product,
  STEM_OPTIONS,
  StemOption,
  WRAP_OPTIONS,
  WrapOption,
} from '../data/catalog';
import { CartService } from '../services/cart.service';
import { Icon } from '../shared/icon';
import { MoneyPipe } from '../shared/money.pipe';

@Component({
  selector: 'app-product-card',
  imports: [Icon, MoneyPipe],
  template: `
    @let p = product();
    <article class="card">
      <div class="card__media">
        @if (p.badge) {
          <span class="card__badge">{{ p.badge }}</span>
        }
        <img [src]="p.image" [alt]="p.name + ', ' + p.stems + ' red roses'" width="800" height="800" loading="lazy" />
      </div>
      <div class="card__body">
        <div class="card__head">
          <h3>{{ p.name }}</h3>
          <span class="card__stems">{{ p.stems }} {{ p.stems === 1 ? 'stem' : 'stems' }}</span>
        </div>
        <p class="card__desc">{{ p.description }}</p>

        <fieldset class="opts">
          <legend>Stem length</legend>
          <div class="opts__row">
            @for (s of stems; track s.id) {
              <button
                type="button"
                class="chip"
                [class.chip--on]="stem().id === s.id"
                [attr.aria-pressed]="stem().id === s.id"
                (click)="stem.set(s)"
              >
                {{ s.length }}
              </button>
            }
          </div>
        </fieldset>

        @if (!boxed()) {
          <fieldset class="opts">
            <legend>Wrap · <span>{{ wrap().label }}</span></legend>
            <div class="opts__row">
              @for (w of wraps; track w.id) {
                <button
                  type="button"
                  class="swatch"
                  [class.swatch--on]="wrap().id === w.id"
                  [style.background]="w.swatch"
                  [attr.aria-pressed]="wrap().id === w.id"
                  [attr.aria-label]="w.label + ' wrap'"
                  [title]="w.label"
                  (click)="wrap.set(w)"
                ></button>
              }
            </div>
          </fieldset>
        }

        <div class="card__foot">
          <span class="price">{{ price() | money }}</span>
          <button type="button" class="btn btn--small" (click)="add()">
            <app-icon name="plus" [size]="16" /> Add to bag
          </button>
        </div>
      </div>
    </article>
  `,
})
export class ProductCard {
  readonly product = input.required<Product>();
  private readonly cart = inject(CartService);

  protected readonly stems = STEM_OPTIONS;
  protected readonly wraps = WRAP_OPTIONS;
  protected readonly stem = signal<StemOption>(STEM_OPTIONS[0]);
  protected readonly wrap = signal<WrapOption>(WRAP_OPTIONS[0]);
  protected readonly boxed = computed(() => BOXED_PRODUCTS.has(this.product().id));
  protected readonly price = computed(() =>
    Math.round(this.product().basePrice * this.stem().multiplier),
  );

  protected add() {
    const p = this.product();
    const parts = [`${this.stem().label} ${this.stem().length}`];
    if (!this.boxed()) parts.push(`${this.wrap().label} wrap`);
    this.cart.add({
      productId: p.id,
      name: p.name,
      image: p.image,
      options: parts.join(' · '),
      unitPrice: this.price(),
    });
  }
}
