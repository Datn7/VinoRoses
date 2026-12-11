import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BUSINESS } from '../data/business';
import { PRODUCTS } from '../data/catalog';
import { PHOTO_CREDITS } from '../data/credits';
import { Dict } from '../i18n/en';
import { I18nService } from '../i18n/i18n.service';
import { OrderService } from '../services/order.service';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-site-footer',
  imports: [Icon, FormsModule],
  template: `
    @let all = i18n.t();
    @let c = all.contact;
    @let f = all.footer;
    <section class="section section--dark contact" id="contact">
      <div class="container contact__grid">
        <div>
          <p class="eyebrow">{{ c.eyebrow }}</p>
          <h2>{{ c.titleA }} <em>{{ c.titleEm }}</em></h2>
          <p class="lead">{{ c.lead }}</p>
          <a class="btn btn--light" [href]="'mailto:' + b.email + '?subject=' + encode(c.mailSubject)">{{ c.quote }}</a>
        </div>
        <ul class="contact__list">
          <li><app-icon name="phone" /><div><span>{{ c.phone }}</span><a [href]="b.phoneHref">{{ b.phone }}</a></div></li>
          <li><app-icon name="mail" /><div><span>{{ c.email }}</span><a [href]="'mailto:' + b.email">{{ b.email }}</a></div></li>
          <li><app-icon name="pin" /><div><span>{{ c.studio }}</span>
            <address>{{ b.address.street }}, {{ b.address.city }} {{ b.address.postalCode }}</address></div></li>
          <li><app-icon name="clock" /><div><span>{{ c.hours }}</span>
            @for (h of b.hours; track h.days) { <p>{{ all.days[h.days] }} · {{ h.time }}</p> }</div></li>
        </ul>
      </div>
    </section>

    <footer class="footer">
      <div class="container footer__grid">
        <div class="footer__brand">
          <a href="#top" class="logo logo--light" [attr.aria-label]="all.nav.home">
            <img src="images/logo-mark.svg" alt="" width="40" height="40" />
            <span class="logo__word">Vino <em>Roses</em></span>
          </a>
          <p>{{ f.tagline }}</p>
          <div class="footer__social">
            <a [href]="b.social.instagram" target="_blank" rel="noopener" aria-label="Instagram"><app-icon name="instagram" /></a>
            <a [href]="b.social.facebook" target="_blank" rel="noopener" aria-label="Facebook"><app-icon name="facebook" /></a>
            <a [href]="b.social.tiktok" target="_blank" rel="noopener" aria-label="TikTok"><app-icon name="tiktok" /></a>
          </div>
        </div>
        <nav [attr.aria-label]="f.shop">
          <h3>{{ f.shop }}</h3>
          <a href="#shop">{{ f.bouquets }}</a>
          <a href="#subscriptions">{{ f.subscriptions }}</a>
          <a href="#occasions">{{ f.occasions }}</a>
          <a href="#meanings">{{ f.meanings }}</a>
        </nav>
        <nav [attr.aria-label]="f.help">
          <h3>{{ f.help }}</h3>
          <a href="#faq">{{ f.faq }}</a>
          <a href="#care">{{ f.care }}</a>
          <a href="#contact">{{ f.contact }}</a>
          <a href="#order">{{ f.checkout }}</a>
        </nav>
        <form class="newsletter" (ngSubmit)="subscribe()">
          <h3>{{ f.newsTitle }}</h3>
          <p>{{ f.newsText }}</p>
          @if (status() === 'done') {
            <p class="newsletter__ok" role="status"><app-icon name="check" [size]="18" /> {{ f.newsOk }}</p>
          } @else {
            <div class="newsletter__row">
              <label class="sr-only" for="nl-email">{{ f.emailLabel }}</label>
              <input id="nl-email" type="email" name="email" [(ngModel)]="email" required email placeholder="you@example.com" />
              <button type="submit" class="btn btn--small" [disabled]="status() === 'sending'">{{ f.join }}</button>
            </div>
            @if (status() === 'error') { <small class="err">{{ f.newsError }}</small> }
          }
        </form>
      </div>
      <div class="container footer__legal">
        <p>© {{ year }} {{ b.name }}. {{ f.rights }}</p>
        <p><a href="#faq">{{ f.terms }}</a> · <a href="#faq">{{ f.privacy }}</a> · <a href="#faq">{{ f.guarantee }}</a></p>
      </div>
      <div class="container">
        <details class="credits">
          <summary>{{ all.credits.title }}</summary>
          <ul>
            @for (cr of credits; track cr.url) {
              <li>{{ creditLabel(all, cr.use) }}: <a [href]="cr.url" target="_blank" rel="noopener">{{ cr.author }}</a>, {{ cr.license }}, {{ all.credits.via }}</li>
            }
          </ul>
        </details>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly i18n = inject(I18nService);
  private readonly orders = inject(OrderService);
  protected readonly b = BUSINESS;
  protected readonly credits = PHOTO_CREDITS;
  protected readonly year = new Date().getFullYear();
  protected email = '';
  protected readonly status = signal<'idle' | 'sending' | 'done' | 'error'>('idle');

  protected encode(s: string): string {
    return encodeURIComponent(s);
  }

  protected creditLabel(t: Dict, use: string): string {
    const product = PRODUCTS.find((p) => p.id === use);
    if (product) return t.products[product.id].name;
    return t.credits.labels[use as keyof Dict['credits']['labels']] ?? use;
  }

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
