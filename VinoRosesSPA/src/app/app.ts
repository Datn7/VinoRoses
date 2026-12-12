import { Component, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { I18nService } from './i18n/i18n.service';
import { CartService } from './services/cart.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class App {
  private readonly cart = inject(CartService);
  private readonly i18n = inject(I18nService);

  constructor() {
    // Restore the saved language and bag only after hydration so server and client markup match.
    afterNextRender(() => {
      this.i18n.restore();
      this.cart.restore();
    });
  }
}
