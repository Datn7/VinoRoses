import { Component, inject } from '@angular/core';
import { OCCASION_ICONS } from '../data/catalog';
import { I18nService } from '../i18n/i18n.service';
import { Icon } from '../shared/icon';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-occasions',
  imports: [Icon, RevealDirective],
  template: `
    @let t = i18n.t().occasions;
    <section class="section" id="occasions">
      <div class="container">
        <header class="section__head" appReveal>
          <p class="eyebrow">{{ t.eyebrow }}</p>
          <h2>{{ t.titleA }} <em>{{ t.titleEm }}</em> {{ t.titleB }}</h2>
        </header>
        <div class="grid grid--occasions">
          @for (o of t.items; track $index; let i = $index) {
            <a href="#shop" class="occasion" appReveal>
              <span class="occasion__icon"><app-icon [name]="icons[i]" [size]="28" /></span>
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
  protected readonly i18n = inject(I18nService);
  protected readonly icons = OCCASION_ICONS;
}
