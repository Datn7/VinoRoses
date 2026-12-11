import { Component, inject } from '@angular/core';
import { BUSINESS } from '../data/business';
import { I18nService } from '../i18n/i18n.service';
import { Icon } from '../shared/icon';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-testimonials-faq',
  imports: [Icon, RevealDirective],
  template: `
    @let r = i18n.t().reviews;
    @let f = i18n.t().faq;
    <section class="section section--dark" id="reviews">
      <div class="container">
        <header class="section__head" appReveal>
          <p class="eyebrow">{{ r.eyebrow }}</p>
          <h2>{{ r.titleA }} <em>{{ r.titleEm }}</em></h2>
        </header>
        <div class="grid grid--quotes">
          @for (q of r.items; track $index) {
            <figure class="quote" appReveal>
              <div class="quote__stars" aria-hidden="true">
                @for (s of [1, 2, 3, 4, 5]; track s) {
                  <app-icon name="star" [size]="16" />
                }
              </div>
              <blockquote>“{{ q.quote }}”</blockquote>
              <figcaption>
                <strong>{{ q.name }}</strong><span>{{ q.detail }}</span>
              </figcaption>
            </figure>
          }
        </div>
      </div>
    </section>

    <section class="section" id="faq">
      <div class="container faq">
        <header class="faq__head" appReveal>
          <p class="eyebrow">{{ f.eyebrow }}</p>
          <h2>{{ f.titleA }} <em>{{ f.titleEm }}</em></h2>
          <p>
            {{ f.helpA }}
            <a [href]="business.phoneHref">{{ business.phone }}</a> {{ f.helpOr }}
            <a [href]="business.whatsappHref" target="_blank" rel="noopener">{{ f.helpWa }}</a>.
          </p>
        </header>
        <div class="faq__list" appReveal>
          @for (item of f.items; track $index; let first = $first) {
            <details [open]="first">
              <summary>{{ item.q }} <app-icon name="plus" [size]="18" /></summary>
              <p>{{ item.a }}</p>
            </details>
          }
        </div>
      </div>
    </section>
  `,
})
export class TestimonialsFaq {
  protected readonly i18n = inject(I18nService);
  protected readonly business = BUSINESS;
}
