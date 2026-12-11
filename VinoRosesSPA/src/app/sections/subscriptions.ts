import { Component, inject } from '@angular/core';
import { PLANS, Plan } from '../data/catalog';
import { CartService } from '../services/cart.service';
import { Icon } from '../shared/icon';
import { MoneyPipe } from '../shared/money.pipe';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-subscriptions',
  imports: [Icon, MoneyPipe, RevealDirective],
  template: `
    <section class="section section--blush" id="subscriptions">
      <div class="container subs">
        <div class="subs__intro" appReveal>
          <p class="eyebrow">Rose subscriptions</p>
          <h2>Never let the <em>vase</em> go empty</h2>
          <p class="lead">
            Fresh red roses on a schedule that suits you, for your home, your office or someone you
            love. Free delivery on every plan. Skip, pause or cancel anytime.
          </p>
          <img src="images/photos/subscription.webp" alt="A bouquet of fresh red roses" width="800" height="800" loading="lazy" />
        </div>
        <div class="subs__plans">
          @for (plan of plans; track plan.id) {
            <article class="plan" [class.plan--featured]="plan.featured" appReveal>
              @if (plan.featured) {
                <span class="plan__flag">Most loved</span>
              }
              <h3>{{ plan.name }}</h3>
              <p class="plan__price">
                <strong>{{ plan.price | money }}</strong> <span>/ delivery</span>
              </p>
              <p class="plan__cadence"><app-icon name="repeat" [size]="16" /> {{ plan.cadence }}</p>
              <ul>
                @for (perk of plan.perks; track perk) {
                  <li><app-icon name="check" [size]="16" /> {{ perk }}</li>
                }
              </ul>
              <button type="button" class="btn" [class.btn--ghost]="!plan.featured" (click)="subscribe(plan)">
                Choose plan
              </button>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class Subscriptions {
  private readonly cart = inject(CartService);
  protected readonly plans = PLANS;

  protected subscribe(plan: Plan) {
    this.cart.add({
      productId: `plan-${plan.id}`,
      name: `${plan.name} subscription`,
      image: 'images/photos/subscription.webp',
      options: `${plan.stems} roses ${plan.cadence}`,
      unitPrice: plan.price,
      recurring: plan.cadence,
    });
    this.cart.drawerOpen.set(true);
  }
}
