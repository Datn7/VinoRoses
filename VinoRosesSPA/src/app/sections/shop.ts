import { Component, inject } from '@angular/core';
import { PRODUCTS } from '../data/catalog';
import { I18nService } from '../i18n/i18n.service';
import { RevealDirective } from '../shared/reveal.directive';
import { ProductCard } from './product-card';

@Component({
  selector: 'app-shop',
  imports: [ProductCard, RevealDirective],
  template: `
    @let t = i18n.t().shop;
    <section class="section" id="shop">
      <div class="container">
        <header class="section__head" appReveal>
          <p class="eyebrow">{{ t.eyebrow }}</p>
          <h2>{{ t.titleA }} <em>{{ t.titleEm }}</em></h2>
          <p class="lead">{{ t.lead }}</p>
        </header>
        <div class="grid grid--products">
          @for (p of products; track p.id) {
            <app-product-card [product]="p" appReveal />
          }
          <aside class="card card--custom" appReveal>
            <p class="eyebrow">{{ t.bespokeEyebrow }}</p>
            <h3>{{ t.bespokeTitle }}</h3>
            <p>{{ t.bespokeText }}</p>
            <a href="#contact" class="btn btn--ghost btn--light">{{ t.bespokeCta }}</a>
          </aside>
        </div>
      </div>
    </section>
  `,
})
export class Shop {
  protected readonly i18n = inject(I18nService);
  protected readonly products = PRODUCTS;
}
