import { Component, inject } from '@angular/core';
import { BUSINESS } from '../data/business';
import { I18nService } from '../i18n/i18n.service';
import { Icon } from '../shared/icon';
import { MoneyPipe } from '../shared/money.pipe';

@Component({
  selector: 'app-promise-strip',
  imports: [Icon, MoneyPipe],
  template: `
    @let t = i18n.t().promise;
    <section class="promise" [attr.aria-label]="t.label">
      <ul class="container promise__list">
        <li><app-icon name="truck" /> {{ t.freeDelivery((freeFrom | money)) }}</li>
        <li><app-icon name="clock" /> {{ t.sameDay(cutoff) }}</li>
        <li><app-icon name="leaf" /> {{ t.fresh }}</li>
        <li><app-icon name="shield" /> {{ t.guarantee }}</li>
      </ul>
    </section>
  `,
})
export class PromiseStrip {
  protected readonly i18n = inject(I18nService);
  protected readonly freeFrom = BUSINESS.freeDeliveryFrom;
  protected readonly cutoff = BUSINESS.sameDayCutoffHour;
}
