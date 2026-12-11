import { Component, ElementRef, HostListener, effect, inject, viewChild } from '@angular/core';
import { BUSINESS } from '../data/business';
import { CartService } from '../services/cart.service';
import { Icon } from '../shared/icon';
import { MoneyPipe } from '../shared/money.pipe';

@Component({
  selector: 'app-cart-drawer',
  imports: [Icon, MoneyPipe],
  template: `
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
        <h2 id="drawer-title">Your bag <span>({{ cart.count() }})</span></h2>
        <button #closeBtn type="button" class="icon-btn" (click)="close()" aria-label="Close bag">
          <app-icon name="close" />
        </button>
      </header>

      @if (cart.lines().length === 0) {
        <div class="drawer__empty">
          <img src="images/logo-mark.svg" alt="" width="72" height="72" />
          <p>Your bag is waiting for roses.</p>
          <a href="#shop" class="btn" (click)="close()">Browse bouquets</a>
        </div>
      } @else {
        @if (cart.toFreeDelivery() > 0 && !cart.hasSubscription()) {
          <p class="drawer__ship">Add <strong>{{ cart.toFreeDelivery() | money }}</strong> more for free delivery.</p>
          <div class="drawer__bar"><span [style.width.%]="progress()"></span></div>
        } @else {
          <p class="drawer__ship"><app-icon name="truck" [size]="18" /> You've unlocked <strong>free delivery</strong>.</p>
        }
        <ul class="drawer__lines">
          @for (l of cart.lines(); track l.key) {
            <li class="line">
              <img [src]="l.image" alt="" width="72" height="72" />
              <div class="line__info">
                <strong>{{ l.name }}</strong>
                <span>{{ l.options }}</span>
                <div class="qty" role="group" [attr.aria-label]="'Quantity of ' + l.name">
                  <button type="button" (click)="cart.setQty(l.key, l.qty - 1)" aria-label="Decrease">
                    <app-icon name="minus" [size]="14" />
                  </button>
                  <span>{{ l.qty }}</span>
                  <button type="button" (click)="cart.setQty(l.key, l.qty + 1)" aria-label="Increase">
                    <app-icon name="plus" [size]="14" />
                  </button>
                </div>
              </div>
              <div class="line__end">
                <span>{{ l.unitPrice * l.qty | money }}</span>
                <button type="button" class="link-btn" (click)="cart.remove(l.key)" [attr.aria-label]="'Remove ' + l.name">
                  <app-icon name="trash" [size]="16" />
                </button>
              </div>
            </li>
          }
        </ul>
        <footer class="drawer__foot">
          <dl>
            <div><dt>Subtotal</dt><dd>{{ cart.subtotal() | money }}</dd></div>
            <div><dt>Delivery</dt><dd>{{ cart.delivery() === 0 ? 'Free' : (cart.delivery() | money) }}</dd></div>
            <div class="total"><dt>Total</dt><dd>{{ cart.total() | money }}</dd></div>
          </dl>
          <a href="#order" class="btn btn--block" (click)="close()">Checkout</a>
        </footer>
      }
    </aside>

    @if (cart.lastAdded(); as name) {
      <div class="toast" role="status">
        <app-icon name="check" [size]="18" /> {{ name }} added to your bag
        <button type="button" class="link-btn" (click)="cart.drawerOpen.set(true)">View</button>
      </div>
    }
  `,
})
export class CartDrawer {
  protected readonly cart = inject(CartService);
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
