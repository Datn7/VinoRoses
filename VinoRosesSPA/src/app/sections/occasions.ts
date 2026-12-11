import { Component } from '@angular/core';
import { OCCASIONS } from '../data/catalog';
import { Icon } from '../shared/icon';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-occasions',
  imports: [Icon, RevealDirective],
  template: `
    <section class="section" id="occasions">
      <div class="container">
        <header class="section__head" appReveal>
          <p class="eyebrow">For every moment</p>
          <h2>One flower, <em>a thousand</em> reasons</h2>
        </header>
        <div class="grid grid--occasions">
          @for (o of occasions; track o.title) {
            <a href="#shop" class="occasion" appReveal>
              <span class="occasion__icon"><app-icon [name]="o.icon" [size]="28" /></span>
              <h3>{{ o.title }}</h3>
              <p>{{ o.text }}</p>
            </a>
          }
        </div>
      </div>
    </section>
  `,
})
export class Occasions {
  protected readonly occasions = OCCASIONS;
}
