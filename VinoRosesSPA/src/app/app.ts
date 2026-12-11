import { Component, afterNextRender, inject } from '@angular/core';
import { CartService } from './services/cart.service';
import { CartDrawer } from './sections/cart-drawer';
import { Hero } from './sections/hero';
import { Meanings } from './sections/meanings';
import { Occasions } from './sections/occasions';
import { OrderSection } from './sections/order-section';
import { PromiseStrip } from './sections/promise-strip';
import { Shop } from './sections/shop';
import { SiteFooter } from './sections/site-footer';
import { SiteHeader } from './sections/site-header';
import { StoryCare } from './sections/story-care';
import { Subscriptions } from './sections/subscriptions';
import { TestimonialsFaq } from './sections/testimonials-faq';

@Component({
  selector: 'app-root',
  imports: [
    SiteHeader,
    Hero,
    PromiseStrip,
    Shop,
    Meanings,
    Occasions,
    Subscriptions,
    StoryCare,
    TestimonialsFaq,
    OrderSection,
    SiteFooter,
    CartDrawer,
  ],
  templateUrl: './app.html',
})
export class App {
  private readonly cart = inject(CartService);

  constructor() {
    // Restore the saved bag only after hydration so server and client markup match.
    afterNextRender(() => this.cart.restore());
  }
}
