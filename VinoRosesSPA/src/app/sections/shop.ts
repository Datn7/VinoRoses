import { Component } from '@angular/core';
import { PRODUCTS } from '../data/catalog';
import { RevealDirective } from '../shared/reveal.directive';
import { ProductCard } from './product-card';

@Component({
  selector: 'app-shop',
  imports: [ProductCard, RevealDirective],
  template: `
    <section class="section" id="shop">
      <div class="container">
        <header class="section__head" appReveal>
          <p class="eyebrow">The collection</p>
          <h2>Every bouquet, <em>one colour</em></h2>
          <p class="lead">
            Choose your number of roses, your stem length and your wrap. Every order is hand-tied
            to order and includes a hand-written card.
          </p>
        </header>
        <div class="grid grid--products">
          @for (p of products; track p.id) {
            <app-product-card [product]="p" appReveal />
          }
          <aside class="card card--custom" appReveal>
            <p class="eyebrow">Bespoke</p>
            <h3>Need 200, 500 or a whole room?</h3>
            <p>Weddings, events, hotels and grand gestures. Tell us your idea and we'll quote within the day.</p>
            <a href="#contact" class="btn btn--ghost btn--light">Request a quote</a>
          </aside>
        </div>
      </div>
    </section>
  `,
})
export class Shop {
  protected readonly products = PRODUCTS;
}
