import { Component, inject } from '@angular/core';
import { I18nService } from '../i18n/i18n.service';
import { CartDrawer } from '../sections/cart-drawer';
import { Digital } from '../sections/digital';
import { Hero } from '../sections/hero';
import { Meanings } from '../sections/meanings';
import { Occasions } from '../sections/occasions';
import { OrderSection } from '../sections/order-section';
import { PromiseStrip } from '../sections/promise-strip';
import { Shop } from '../sections/shop';
import { SiteFooter } from '../sections/site-footer';
import { SiteHeader } from '../sections/site-header';
import { StoryCare } from '../sections/story-care';
import { Subscriptions } from '../sections/subscriptions';
import { TestimonialsFaq } from '../sections/testimonials-faq';

/** The one-page shop. */
@Component({
  selector: 'app-home-page',
  imports: [
    SiteHeader,
    Hero,
    PromiseStrip,
    Shop,
    Digital,
    Meanings,
    Occasions,
    Subscriptions,
    StoryCare,
    TestimonialsFaq,
    OrderSection,
    SiteFooter,
    CartDrawer,
  ],
  template: `
    <a class="skip-link" href="#shop">{{ i18n.t().skip }}</a>
    <app-site-header />
    <main>
      <app-hero />
      <app-promise-strip />
      <app-shop />
      <app-digital />
      <app-meanings />
      <app-occasions />
      <app-subscriptions />
      <app-story-care />
      <app-testimonials-faq />
      <app-order-section />
    </main>
    <app-site-footer />
    <app-cart-drawer />
  `,
})
export class HomePage {
  protected readonly i18n = inject(I18nService);
}
