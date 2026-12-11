import { Component, inject } from '@angular/core';
import { BUSINESS } from '../data/business';
import { I18nService } from '../i18n/i18n.service';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-hero',
  imports: [Icon],
  template: `
    @let t = i18n.t().hero;
    <section class="hero" id="top">
      <div class="container hero__grid">
        <div class="hero__copy">
          <p class="eyebrow">{{ t.eyebrow }}</p>
          <h1>{{ t.titleA }} <em>{{ t.titleEm }}</em> {{ t.titleB }}</h1>
          <p class="lead">{{ t.lead }}</p>
          <div class="hero__ctas">
            <a href="#shop" class="btn">{{ t.shop }} <app-icon name="arrow" [size]="18" /></a>
            <a href="#subscriptions" class="btn btn--ghost">{{ t.subscribe }}</a>
          </div>
          <ul class="hero__facts">
            <li><strong>{{ t.sameDay }}</strong><span>{{ t.sameDayNote(cutoff) }}</span></li>
            <li><strong>{{ t.fresh }}</strong><span>{{ t.freshNote }}</span></li>
            <li><strong>{{ t.card }}</strong><span>{{ t.cardNote }}</span></li>
          </ul>
        </div>
        <div class="hero__art">
          <img
            src="images/photos/hero.webp"
            [alt]="t.imgAlt"
            width="960"
            height="1200"
            fetchpriority="high"
          />
          <p class="hero__tag"><strong>{{ t.tagTitle }}</strong><span>{{ t.tagText }}</span></p>
        </div>
      </div>
    </section>
  `,
})
export class Hero {
  protected readonly i18n = inject(I18nService);
  protected readonly cutoff = BUSINESS.sameDayCutoffHour;
}
