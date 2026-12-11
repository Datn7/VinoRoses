import { Component, HostListener, inject, signal } from '@angular/core';
import { CartService } from '../services/cart.service';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-site-header',
  imports: [Icon],
  template: `
    <header class="header" [class.header--scrolled]="scrolled()">
      <div class="container header__inner">
        <a href="#top" class="logo" aria-label="Vino Roses, back to top">
          <img src="images/logo-mark.svg" alt="" width="40" height="40" />
          <span class="logo__word">Vino <em>Roses</em></span>
        </a>

        <nav class="nav" [class.nav--open]="menuOpen()" aria-label="Main">
          @for (link of links; track link.href) {
            <a [href]="link.href" (click)="menuOpen.set(false)">{{ link.label }}</a>
          }
          <a href="#order" class="btn btn--small nav__cta" (click)="menuOpen.set(false)">Order now</a>
        </nav>

        <div class="header__actions">
          <button
            type="button"
            class="icon-btn cart-btn"
            (click)="cart.drawerOpen.set(true)"
            [attr.aria-label]="'Open bag, ' + cart.count() + ' items'"
          >
            <app-icon name="bag" />
            @if (cart.count() > 0) {
              <span class="cart-btn__count">{{ cart.count() }}</span>
            }
          </button>
          <button
            type="button"
            class="icon-btn menu-btn"
            (click)="menuOpen.set(!menuOpen())"
            [attr.aria-expanded]="menuOpen()"
            aria-label="Toggle menu"
          >
            <app-icon [name]="menuOpen() ? 'close' : 'menu'" />
          </button>
        </div>
      </div>
    </header>
  `,
})
export class SiteHeader {
  protected readonly cart = inject(CartService);
  protected readonly menuOpen = signal(false);
  protected readonly scrolled = signal(false);

  protected readonly links = [
    { href: '#shop', label: 'Shop' },
    { href: '#meanings', label: 'Rose meanings' },
    { href: '#subscriptions', label: 'Subscriptions' },
    { href: '#care', label: 'Care' },
    { href: '#faq', label: 'FAQ' },
    { href: '#contact', label: 'Contact' },
  ];

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled.set(window.scrollY > 24);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.menuOpen.set(false);
  }
}
