import { Component, ElementRef, HostListener, effect, inject, viewChild } from '@angular/core';
import { BUSINESS } from '../data/business';
import { I18nService } from '../i18n/i18n.service';
import { CartService } from '../services/cart.service';
import { Icon } from '../shared/icon';
import { MoneyPipe } from '../shared/money.pipe';

@Component({
  selector: 'app-cart-drawer',
  imports: [Icon, MoneyPipe],
  template: `
    @let all = i18n.t();
    @let t = all.drawer;
    @let sum = all.summary;
    <div class="drawer-backdrop" [class.is-open]="cart.drawerOpen()" (click)="close()"></div>
    <aside
      class="drawer"
      [class.is-open]="cart.drawerOpen()"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      [attr.aria-hidden]="!cart.drawerOpen()"
      [attr.inert]="cart.drawerOpen() ? null : ''"
    >
      <header class="drawer__head">
        <h2 id="drawer-title">{{ sum.title }} <span>({{ cart.count() }})</span></h2>
        <button #closeBtn type="button" class="icon-btn" (click)="close()" [attr.aria-label]="t.close">
          <app-icon name="close" />
        </button>
      </header>

      @if (cart.lines().length === 0) {
        <div class="drawer__empty">
          <img src="images/logo-mark.svg" alt="" width="72" height="72" />
          <p>{{ t.empty }}</p>
          <a href="#shop" class="btn" (click)="close()">{{ t.browse }}</a>
        </div>
      } @else {
        @if (!cart.hasPhysical()) {
        } @else if (cart.toFreeDelivery() > 0 && !cart.hasSubscription()) {
          <p class="drawer__ship">{{ t.toFree((cart.toFreeDelivery() | money)) }}</p>
          <div class="drawer__bar"><span [style.width.%]="progress()"></span></div>
        } @else {
          <p class="drawer__ship"><app-icon name="truck" [size]="18" /> {{ t.unlocked }}</p>
        }
        <ul class="drawer__lines">
          @for (l of cart.lines(); track l.key) {
            @let name = i18n.lineName(l);
            <li class="line">
              <img [src]="l.image" alt="" width="72" height="72" />
              <div class="line__info">
                <strong>{{ name }}</strong>
                <span>{{ i18n.lineOptions(l) }}</span>
                @if (l.kind === 'digital') {
                  <span class="line__tag"><app-icon name="qr" [size]="14" /> QR</span>
                } @else {
                  <div class="qty" role="group" [attr.aria-label]="t.qty(name)">
                    <button type="button" (click)="cart.setQty(l.key, l.qty - 1)" [attr.aria-label]="t.decrease">
                      <app-icon name="minus" [size]="14" />
                    </button>
                    <span>{{ l.qty }}</span>
                    <button type="button" (click)="cart.setQty(l.key, l.qty + 1)" [attr.aria-label]="t.increase">
                      <app-icon name="plus" [size]="14" />
                    </button>
                  </div>
                }
              </div>
              <div class="line__end">
                <span>{{ l.unitPrice * l.qty | money }}</span>
                <button type="button" class="link-btn" (click)="cart.remove(l.key)" [attr.aria-label]="t.remove(name)">
                  <app-icon name="trash" [size]="16" />
                </button>
              </div>
            </li>
          }
        </ul>
        <footer class="drawer__foot">
          <dl>
            <div><dt>{{ sum.subtotal }}</dt><dd>{{ cart.subtotal() | money }}</dd></div>
            <div><dt>{{ sum.delivery }}</dt><dd>{{ cart.delivery() === 0 ? sum.free : (cart.delivery() | money) }}</dd></div>
            <div class="total"><dt>{{ sum.total }}</dt><dd>{{ cart.total() | money }}</dd></div>
          </dl>
          <a href="#order" class="btn btn--block" (click)="close()">{{ t.checkout }}</a>
        </footer>
      }
    </aside>

    @if (cart.lastAdded(); as line) {
      <div class="toast" role="status">
        <app-icon name="check" [size]="18" /> {{ all.toast.added(i18n.lineName(line)) }}
        <button type="button" class="link-btn" (click)="cart.drawerOpen.set(true)">{{ all.toast.view }}</button>
      </div>
    }
  `,
})
export class CartDrawer {
  protected readonly cart = inject(CartService);
  protected readonly i18n = inject(I18nService);
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');

  constructor() {
    effect(() => {
      if (this.cart.drawerOpen()) {
        setTimeout(() => this.closeBtn()?.nativeElement.focus(), 50);
      }
    });
  }

  protected progress(): number {
    return Math.min(100, (this.cart.subtotal() / BUSINESS.freeDeliveryFrom) * 100);
  }

  protected close() {
    this.cart.drawerOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.close();
  }
}
