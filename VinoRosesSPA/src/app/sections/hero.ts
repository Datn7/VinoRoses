import { Component } from '@angular/core';
import { BUSINESS } from '../data/business';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-hero',
  imports: [Icon],
  template: `
    <section class="hero" id="top">
      <div class="container hero__grid">
        <div class="hero__copy">
          <p class="eyebrow">Red roses. Nothing else.</p>
          <h1>Say it with the <em>reddest</em> rose.</h1>
          <p class="lead">
            We do one thing and we do it beautifully: premium red roses, hand-tied the morning they
            leave our studio and delivered to the door, same day.
          </p>
          <div class="hero__ctas">
            <a href="#shop" class="btn">Shop bouquets <app-icon name="arrow" [size]="18" /></a>
            <a href="#subscriptions" class="btn btn--ghost">Subscribe & save</a>
          </div>
          <ul class="hero__facts">
            <li><strong>Same-day</strong><span>order before {{ cutoff }}:00</span></li>
            <li><strong>7-day</strong><span>freshness promise</span></li>
            <li><strong>Hand-written</strong><span>card included</span></li>
          </ul>
        </div>
        <div class="hero__art">
          <img
            src="images/photos/hero.webp"
            alt="A deep red rose in full bloom"
            width="960"
            height="1200"
            fetchpriority="high"
          />
          <p class="hero__tag"><strong>Grand 90 cm</strong><span>long-stem roses available</span></p>
        </div>
      </div>
    </section>
  `,
})
export class Hero {
  protected readonly cutoff = BUSINESS.sameDayCutoffHour;
}
