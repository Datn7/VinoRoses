import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BUSINESS } from '../data/business';
import { PHOTO_CREDITS } from '../data/credits';
import { OrderService } from '../services/order.service';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-site-footer',
  imports: [Icon, FormsModule],
  template: `
    <section class="section section--dark contact" id="contact">
      <div class="container contact__grid">
        <div>
          <p class="eyebrow">Visit or call</p>
          <h2>Let's talk <em>roses</em></h2>
          <p class="lead">For bespoke orders, events, corporate gifting or anything else, we'd love to hear from you.</p>
          <a class="btn btn--light" [href]="'mailto:' + b.email + '?subject=Bespoke%20rose%20order'">Request a quote</a>
        </div>
        <ul class="contact__list">
          <li><app-icon name="phone" /><div><span>Phone</span><a [href]="b.phoneHref">{{ b.phone }}</a></div></li>
          <li><app-icon name="mail" /><div><span>Email</span><a [href]="'mailto:' + b.email">{{ b.email }}</a></div></li>
          <li><app-icon name="pin" /><div><span>Studio</span>
            <address>{{ b.address.street }}, {{ b.address.city }} {{ b.address.postalCode }}</address></div></li>
          <li><app-icon name="clock" /><div><span>Opening hours</span>
            @for (h of b.hours; track h.days) { <p>{{ h.days }} · {{ h.time }}</p> }</div></li>
        </ul>
      </div>
    </section>

    <footer class="footer">
      <div class="container footer__grid">
        <div class="footer__brand">
          <a href="#top" class="logo logo--light">
            <img src="images/logo-mark.svg" alt="" width="40" height="40" />
            <span class="logo__word">Vino <em>Roses</em></span>
          </a>
          <p>{{ b.tagline }}</p>
          <div class="footer__social">
            <a [href]="b.social.instagram" target="_blank" rel="noopener" aria-label="Instagram"><app-icon name="instagram" /></a>
            <a [href]="b.social.facebook" target="_blank" rel="noopener" aria-label="Facebook"><app-icon name="facebook" /></a>
            <a [href]="b.social.tiktok" target="_blank" rel="noopener" aria-label="TikTok"><app-icon name="tiktok" /></a>
          </div>
        </div>
        <nav aria-label="Footer">
          <h3>Shop</h3>
          <a href="#shop">Bouquets</a>
          <a href="#subscriptions">Subscriptions</a>
          <a href="#occasions">Occasions</a>
          <a href="#meanings">Rose meanings</a>
        </nav>
        <nav aria-label="Help">
          <h3>Help</h3>
          <a href="#faq">Delivery &amp; FAQ</a>
          <a href="#care">Care guide</a>
          <a href="#contact">Contact</a>
          <a href="#order">Checkout</a>
        </nav>
        <form class="newsletter" (ngSubmit)="subscribe()" #f="ngForm">
          <h3>The Red Letter</h3>
          <p>Early access to Valentine's slots and rose-care notes. No spam, ever.</p>
          @if (status() === 'done') {
            <p class="newsletter__ok" role="status"><app-icon name="check" [size]="18" /> You're on the list.</p>
          } @else {
            <div class="newsletter__row">
              <label class="sr-only" for="nl-email">Email address</label>
              <input id="nl-email" type="email" name="email" [(ngModel)]="email" required email placeholder="you@example.com" />
              <button type="submit" class="btn btn--small" [disabled]="status() === 'sending'">Join</button>
            </div>
            @if (status() === 'error') { <small class="err">Please enter a valid email and try again.</small> }
          }
        </form>
      </div>
      <div class="container footer__legal">
        <p>© {{ year }} {{ b.name }}. All rights reserved.</p>
        <p><a href="#faq">Terms of sale</a> · <a href="#faq">Privacy</a> · <a href="#faq">Freshness guarantee</a></p>
      </div>
      <div class="container">
        <details class="credits">
          <summary>Photo credits</summary>
          <ul>
            @for (c of credits; track c.url) {
              <li>{{ c.use }}: <a [href]="c.url" target="_blank" rel="noopener">{{ c.author }}</a>, {{ c.license }}, via Wikimedia Commons</li>
            }
          </ul>
        </details>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  private readonly orders = inject(OrderService);
  protected readonly b = BUSINESS;
  protected readonly credits = PHOTO_CREDITS;
  protected readonly year = new Date().getFullYear();
  protected email = '';
  protected readonly status = signal<'idle' | 'sending' | 'done' | 'error'>('idle');

  protected async subscribe() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
      this.status.set('error');
      return;
    }
    this.status.set('sending');
    try {
      await this.orders.subscribeNewsletter(this.email);
      this.status.set('done');
    } catch {
      this.status.set('error');
    }
  }
}
