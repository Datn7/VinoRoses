import { Component } from '@angular/core';
import { BUSINESS } from '../data/business';
import { FAQS, TESTIMONIALS } from '../data/catalog';
import { Icon } from '../shared/icon';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-testimonials-faq',
  imports: [Icon, RevealDirective],
  template: `
    <section class="section section--dark" id="reviews">
      <div class="container">
        <header class="section__head" appReveal>
          <p class="eyebrow">Kind words</p>
          <h2>Delivered with <em>love</em></h2>
        </header>
        <div class="grid grid--quotes">
          @for (t of testimonials; track $index) {
            <figure class="quote" appReveal>
              <div class="quote__stars" aria-hidden="true">
                @for (s of [1, 2, 3, 4, 5]; track s) {
                  <app-icon name="star" [size]="16" />
                }
              </div>
              <blockquote>“{{ t.quote }}”</blockquote>
              <figcaption>
                <strong>{{ t.name }}</strong><span>{{ t.detail }}</span>
              </figcaption>
            </figure>
          }
        </div>
      </div>
    </section>

    <section class="section" id="faq">
      <div class="container faq">
        <header class="faq__head" appReveal>
          <p class="eyebrow">Questions</p>
          <h2>Good to <em>know</em></h2>
          <p>
            Can't find your answer? Call us on
            <a [href]="business.phoneHref">{{ business.phone }}</a> or
            <a [href]="business.whatsappHref" target="_blank" rel="noopener">message us on WhatsApp</a>.
          </p>
        </header>
        <div class="faq__list" appReveal>
          @for (f of faqs; track f.q; let first = $first) {
            <details [open]="first">
              <summary>{{ f.q }} <app-icon name="plus" [size]="18" /></summary>
              <p>{{ f.a }}</p>
            </details>
          }
        </div>
      </div>
    </section>
  `,
})
export class TestimonialsFaq {
  protected readonly testimonials = TESTIMONIALS;
  protected readonly faqs = FAQS;
  protected readonly business = BUSINESS;
}
