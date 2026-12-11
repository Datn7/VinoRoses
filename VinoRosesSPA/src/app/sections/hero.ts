import { Component } from '@angular/core';
import { BUSINESS } from '../data/business';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-hero',
  imports: [Icon],
  template: `
    <section class="hero" id="top">
      <div class="hero__petals" aria-hidden="true">
        @for (p of petals; track $index) {
          <img
            [src]="'images/petal-' + p.v + '.svg'"
            alt=""
            class="petal"
            [style.left.%]="p.x"
            [style.animation-delay.s]="p.delay"
            [style.animation-duration.s]="p.dur"
            [style.width.px]="p.size"
          />
        }
      </div>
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
            src="images/hero-rose.svg"
            alt="A deep red rose in full bloom"
            width="900"
            height="900"
            fetchpriority="high"
          />
        </div>
      </div>
    </section>
  `,
})
export class Hero {
  protected readonly cutoff = BUSINESS.sameDayCutoffHour;
  protected readonly petals = [
    { v: 1, x: 8, delay: 0, dur: 14, size: 22 },
    { v: 2, x: 22, delay: 5, dur: 17, size: 16 },
    { v: 3, x: 41, delay: 9, dur: 15, size: 20 },
    { v: 1, x: 58, delay: 2, dur: 19, size: 14 },
    { v: 2, x: 73, delay: 7, dur: 16, size: 24 },
    { v: 3, x: 90, delay: 11, dur: 18, size: 18 },
  ];
}
