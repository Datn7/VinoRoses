import { Component, HostListener, inject, signal } from '@angular/core';
import { I18nService, LANGS } from '../i18n/i18n.service';
import { CartService } from '../services/cart.service';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-site-header',
  imports: [Icon],
  template: `
    @let t = i18n.t();
    <header class="header" [class.header--scrolled]="scrolled()">
      <div class="container header__inner">
        <a href="#top" class="logo" [attr.aria-label]="t.nav.home">
          <img src="images/logo-mark.svg" alt="" width="40" height="40" />
          <span class="logo__word">Vino <em>Roses</em></span>
        </a>

        <nav class="nav" [class.nav--open]="menuOpen()" aria-label="Main">
          <a href="#shop" (click)="menuOpen.set(false)">{{ t.nav.shop }}</a>
          <a href="#meanings" (click)="menuOpen.set(false)">{{ t.nav.meanings }}</a>
          <a href="#subscriptions" (click)="menuOpen.set(false)">{{ t.nav.subscriptions }}</a>
          <a href="#digital" (click)="menuOpen.set(false)">{{ t.nav.digital }}</a>
          <a href="#faq" (click)="menuOpen.set(false)">{{ t.nav.faq }}</a>
          <a href="#contact" (click)="menuOpen.set(false)">{{ t.nav.contact }}</a>
          <a href="#order" class="btn btn--small nav__cta" (click)="menuOpen.set(false)">{{ t.nav.orderNow }}</a>
        </nav>

        <div class="header__actions">
          <div class="lang" role="group" [attr.aria-label]="t.langLabel">
            @for (l of langs; track l.code) {
              <button
                type="button"
                class="lang__btn"
                [class.lang__btn--on]="i18n.lang() === l.code"
                [attr.aria-pressed]="i18n.lang() === l.code"
                [attr.lang]="l.code"
                [attr.aria-label]="l.label"
                [title]="l.label"
                (click)="i18n.set(l.code)"
              >
                {{ l.short }}
              </button>
            }
          </div>
          <button
            type="button"
            class="icon-btn cart-btn"
            (click)="cart.drawerOpen.set(true)"
            [attr.aria-label]="t.nav.openBag(cart.count())"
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
            [attr.aria-label]="t.nav.toggleMenu"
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
  protected readonly i18n = inject(I18nService);
  protected readonly langs = LANGS;
  protected readonly menuOpen = signal(false);
  protected readonly scrolled = signal(false);

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled.set(window.scrollY > 24);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.menuOpen.set(false);
  }
}
