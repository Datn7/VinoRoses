import { Component } from '@angular/core';
import { BUSINESS } from '../data/business';
import { Icon } from '../shared/icon';
import { MoneyPipe } from '../shared/money.pipe';

@Component({
  selector: 'app-promise-strip',
  imports: [Icon, MoneyPipe],
  template: `
    <section class="promise" aria-label="Our promise">
      <ul class="container promise__list">
        <li><app-icon name="truck" /> Free delivery over {{ freeFrom | money }}</li>
        <li><app-icon name="clock" /> Same-day before {{ cutoff }}:00</li>
        <li><app-icon name="leaf" /> Cut fresh, never stored</li>
        <li><app-icon name="shield" /> 7-day freshness guarantee</li>
      </ul>
    </section>
  `,
})
export class PromiseStrip {
  protected readonly freeFrom = BUSINESS.freeDeliveryFrom;
  protected readonly cutoff = BUSINESS.sameDayCutoffHour;
}
