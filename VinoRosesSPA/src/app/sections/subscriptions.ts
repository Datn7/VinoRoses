import { Component, inject } from '@angular/core';
import { PLANS, PLAN_IMAGE, Plan } from '../data/catalog';
import { I18nService } from '../i18n/i18n.service';
import { CartService } from '../services/cart.service';
import { Icon } from '../shared/icon';
import { MoneyPipe } from '../shared/money.pipe';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-subscriptions',
  imports: [Icon, MoneyPipe, RevealDirective],
  template: `
    @let t = i18n.t().subs;
    <section class="section section--blush" id="subscriptions">
      <div class="container subs">
        <div class="subs__intro" appReveal>
          <p class="eyebrow">{{ t.eyebrow }}</p>
          <h2>{{ t.titleA }} <em>{{ t.titleEm }}</em> {{ t.titleB }}</h2>
          <p class="lead">{{ t.lead }}</p>
          <img [src]="image" [alt]="t.imgAlt" width="800" height="800" loading="lazy" />
        </div>
        <div class="subs__plans">
          @for (plan of plans; track plan.id) {
            @let pt = t.plans[plan.id];
            <article class="plan" [class.plan--featured]="plan.featured" appReveal>
              @if (plan.featured) {
                <span class="plan__flag">{{ t.mostLoved }}</span>
              }
              <h3>{{ pt.name }}</h3>
              <p class="plan__price">
                <strong>{{ plan.price | money }}</strong> <span>{{ t.perDelivery }}</span>
              </p>
              <p class="plan__cadence"><app-icon name="repeat" [size]="16" /> {{ pt.cadence }}</p>
              <ul>
                @for (perk of pt.perks; track perk) {
                  <li><app-icon name="check" [size]="16" /> {{ perk }}</li>
                }
              </ul>
              <button type="button" class="btn" [class.btn--ghost]="!plan.featured" (click)="subscribe(plan)">
                {{ t.choose }}
              </button>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class Subscriptions {
  protected readonly i18n = inject(I18nService);
  private readonly cart = inject(CartService);
  protected readonly plans = PLANS;
  protected readonly image = PLAN_IMAGE;

  protected subscribe(plan: Plan) {
    this.cart.add({ kind: 'plan', productId: plan.id, image: PLAN_IMAGE, unitPrice: plan.price });
    this.cart.drawerOpen.set(true);
  }
}
