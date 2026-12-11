import { Component, computed, signal } from '@angular/core';
import { MEANINGS, PRODUCTS } from '../data/catalog';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-meanings',
  imports: [RevealDirective],
  template: `
    <section class="section section--dark" id="meanings">
      <div class="container meanings">
        <div class="meanings__intro" appReveal>
          <p class="eyebrow">The language of roses</p>
          <h2>What does your <em>number</em> say?</h2>
          <p class="lead">
            Red roses have always meant love, but the number you send says something more. Tap a
            number to read its meaning.
          </p>
        </div>
        <div class="meanings__panel" appReveal>
          <div class="meanings__chips" role="tablist" aria-label="Number of roses">
            @for (m of meanings; track m.count) {
              <button
                type="button"
                role="tab"
                class="num"
                [class.num--on]="selected().count === m.count"
                [attr.aria-selected]="selected().count === m.count"
                aria-controls="meaning-panel"
                (click)="selected.set(m)"
              >
                {{ m.count }}
              </button>
            }
          </div>
          <div class="meanings__card" id="meaning-panel" role="tabpanel" aria-live="polite">
            <span class="meanings__big">{{ selected().count }}</span>
            <p class="meanings__label">{{ selected().count === 1 ? 'red rose' : 'red roses' }}</p>
            <p class="meanings__text">“{{ selected().meaning }}”</p>
            @if (match(); as m) {
              <a href="#shop" class="btn btn--small btn--light">See {{ m.name }}</a>
            } @else {
              <a href="#order" class="btn btn--small btn--light">Order {{ selected().count }} single stems</a>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Meanings {
  protected readonly meanings = MEANINGS;
  protected readonly selected = signal(MEANINGS[4]);
  protected readonly match = computed(() =>
    PRODUCTS.find((p) => p.stems === this.selected().count),
  );
}
