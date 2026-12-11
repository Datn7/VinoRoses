import { Component, computed, inject, signal } from '@angular/core';
import { MEANING_COUNTS, PRODUCTS } from '../data/catalog';
import { I18nService } from '../i18n/i18n.service';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-meanings',
  imports: [RevealDirective],
  template: `
    @let all = i18n.t();
    @let t = all.meanings;
    <section class="section section--dark" id="meanings">
      <div class="container meanings">
        <div class="meanings__intro" appReveal>
          <p class="eyebrow">{{ t.eyebrow }}</p>
          <h2>{{ t.titleA }} <em>{{ t.titleEm }}</em>{{ t.titleB === '?' ? '?' : ' ' + t.titleB }}</h2>
          <p class="lead">{{ t.lead }}</p>
        </div>
        <div class="meanings__panel" appReveal>
          <div class="meanings__chips" role="tablist" [attr.aria-label]="t.tabsLabel">
            @for (count of counts; track count; let i = $index) {
              <button
                type="button"
                role="tab"
                class="num"
                [class.num--on]="selected() === i"
                [attr.aria-selected]="selected() === i"
                aria-controls="meaning-panel"
                (click)="selected.set(i)"
              >
                {{ count }}
              </button>
            }
          </div>
          <div class="meanings__card" id="meaning-panel" role="tabpanel" aria-live="polite">
            <span class="meanings__big">{{ count() }}</span>
            <p class="meanings__label">{{ t.roses(count()) }}</p>
            <p class="meanings__text">“{{ t.list[selected()] }}”</p>
            @if (match(); as m) {
              <a href="#shop" class="btn btn--small btn--light">{{ t.see(all.products[m.id].name) }}</a>
            } @else {
              <a href="#order" class="btn btn--small btn--light">{{ t.orderSingles(count()) }}</a>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Meanings {
  protected readonly i18n = inject(I18nService);
  protected readonly counts = MEANING_COUNTS;
  /** Index into MEANING_COUNTS; starts on 12. */
  protected readonly selected = signal(MEANING_COUNTS.indexOf(12));
  protected readonly count = computed(() => MEANING_COUNTS[this.selected()]);
  protected readonly match = computed(() => PRODUCTS.find((p) => p.stems === this.count()));
}
