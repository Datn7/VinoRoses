import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BUSINESS } from '../data/business';
import { CartService } from '../services/cart.service';
import { OrderService } from '../services/order.service';
import { Icon } from '../shared/icon';
import { MoneyPipe } from '../shared/money.pipe';

const MESSAGE_MAX = 200;

function isoDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

@Component({
  selector: 'app-order-section',
  imports: [ReactiveFormsModule, Icon, MoneyPipe],
  template: `
    <section class="section section--cream" id="order">
      <div class="container">
        <header class="section__head">
          <p class="eyebrow">Checkout</p>
          <h2>Send your <em>roses</em></h2>
          <p class="lead">Tell us who they're for and when. We'll take care of the rest.</p>
        </header>

        @if (confirmation(); as c) {
          <div class="confirm" role="status">
            <span class="confirm__icon"><app-icon name="check" [size]="32" /></span>
            <h3>Thank you, your order is in.</h3>
            <p>Order number <strong>{{ c }}</strong>. We'll be in touch shortly to confirm your
              order and delivery details.</p>
            <button type="button" class="btn btn--ghost" (click)="confirmation.set(null)">Place another order</button>
          </div>
        } @else {
          <div class="checkout">
            <form class="form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
              <fieldset>
                <legend><span>1</span> Your details</legend>
                <div class="form__row">
                  <label>Full name
                    <input formControlName="name" autocomplete="name" [class.invalid]="bad('name')" />
                    @if (bad('name')) { <small class="err">Please enter your name.</small> }
                  </label>
                  <label>Phone
                    <input formControlName="phone" type="tel" autocomplete="tel" [class.invalid]="bad('phone')" />
                    @if (bad('phone')) { <small class="err">Please enter a valid phone number.</small> }
                  </label>
                </div>
                <label>Email
                  <input formControlName="email" type="email" autocomplete="email" [class.invalid]="bad('email')" />
                  @if (bad('email')) { <small class="err">Please enter a valid email.</small> }
                </label>
              </fieldset>

              <fieldset>
                <legend><span>2</span> Recipient &amp; address</legend>
                <div class="form__row">
                  <label>Recipient's name
                    <input formControlName="recipientName" [class.invalid]="bad('recipientName')" />
                    @if (bad('recipientName')) { <small class="err">Who are the roses for?</small> }
                  </label>
                  <label><span>Recipient's phone <span class="opt">(optional)</span></span>
                    <input formControlName="recipientPhone" type="tel" />
                  </label>
                </div>
                <label>Street address
                  <input formControlName="address" autocomplete="street-address" [class.invalid]="bad('address')" />
                  @if (bad('address')) { <small class="err">Please enter the delivery address.</small> }
                </label>
                <div class="form__row">
                  <label>City
                    <input formControlName="city" autocomplete="address-level2" [class.invalid]="bad('city')" />
                    @if (bad('city')) { <small class="err">Please enter a city.</small> }
                  </label>
                  <label>Postal code
                    <input formControlName="postalCode" autocomplete="postal-code" [class.invalid]="bad('postalCode')" />
                    @if (bad('postalCode')) { <small class="err">Please enter a postal code.</small> }
                  </label>
                </div>
              </fieldset>

              <fieldset>
                <legend><span>3</span> Delivery</legend>
                <div class="form__row">
                  <label>Delivery date
                    <input formControlName="date" type="date" [min]="minDate" [class.invalid]="bad('date')" />
                    @if (bad('date')) { <small class="err">Please choose a date from {{ minDate }}.</small> }
                    @else if (sameDayAvailable) { <small class="hint">Same-day delivery available until {{ cutoff }}:00.</small> }
                  </label>
                  <label>Time slot
                    <select formControlName="slot">
                      @for (s of slots; track s) { <option [value]="s">{{ s }}</option> }
                    </select>
                  </label>
                </div>
                <label><span>Delivery instructions <span class="opt">(optional)</span></span>
                  <input formControlName="instructions" placeholder="Gate code, floor, leave with concierge…" />
                </label>
              </fieldset>

              <fieldset>
                <legend><span>4</span> Hand-written card</legend>
                <label>Your message
                  <textarea formControlName="message" rows="3" [attr.maxlength]="messageMax"
                    placeholder="Write something from the heart…"></textarea>
                  <small class="hint">{{ form.controls.message.value.length }} / {{ messageMax }}</small>
                </label>
                <label class="check">
                  <input type="checkbox" formControlName="anonymous" /> Send anonymously (we won't sign the card)
                </label>
              </fieldset>

              @if (error(); as e) {
                <p class="form__error" role="alert">{{ e }}</p>
              }
              <button type="submit" class="btn btn--block" [disabled]="submitting()">
                {{ submitting() ? 'Placing order…' : 'Place order · ' + (cart.total() | money) }}
              </button>
              <p class="form__note">By placing an order you agree to our terms of sale. We'll contact you to
                confirm your order before delivery.</p>
            </form>

            <aside class="summary" aria-label="Order summary">
              <h3>Your bag</h3>
              @if (cart.lines().length === 0) {
                <p class="summary__empty">Your bag is empty. <a href="#shop">Choose your roses</a> to continue.</p>
              } @else {
                <ul class="summary__lines">
                  @for (l of cart.lines(); track l.key) {
                    <li>
                      <img [src]="l.image" alt="" width="56" height="56" />
                      <div>
                        <strong>{{ l.name }}</strong>
                        <span>{{ l.options }} · ×{{ l.qty }}</span>
                      </div>
                      <span>{{ l.unitPrice * l.qty | money }}</span>
                    </li>
                  }
                </ul>
                <dl class="summary__totals">
                  <div><dt>Subtotal</dt><dd>{{ cart.subtotal() | money }}</dd></div>
                  <div><dt>Delivery</dt><dd>{{ cart.delivery() === 0 ? 'Free' : (cart.delivery() | money) }}</dd></div>
                  <div class="summary__total"><dt>Total</dt><dd>{{ cart.total() | money }}</dd></div>
                </dl>
                @if (cart.hasSubscription()) {
                  <p class="summary__note"><app-icon name="repeat" [size]="16" /> Subscriptions renew automatically. Pause or cancel anytime.</p>
                }
              }
            </aside>
          </div>
        }
      </div>
    </section>
  `,
})
export class OrderSection {
  protected readonly cart = inject(CartService);
  private readonly orders = inject(OrderService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly cutoff = BUSINESS.sameDayCutoffHour;
  protected readonly messageMax = MESSAGE_MAX;
  protected readonly slots = ['Morning (9:00 – 12:00)', 'Afternoon (12:00 – 17:00)', 'Evening (17:00 – 21:00)'];
  protected readonly sameDayAvailable = new Date().getHours() < BUSINESS.sameDayCutoffHour;
  protected readonly minDate = (() => {
    const d = new Date();
    if (!this.sameDayAvailable) d.setDate(d.getDate() + 1);
    return isoDate(d);
  })();

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly confirmation = signal<string | null>(null);
  private readonly submitted = signal(false);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+()\d\s-]{6,20}$/)]],
    email: ['', [Validators.required, Validators.email]],
    recipientName: ['', [Validators.required, Validators.maxLength(100)]],
    recipientPhone: [''],
    address: ['', [Validators.required, Validators.maxLength(200)]],
    city: ['', Validators.required],
    postalCode: ['', [Validators.required, Validators.maxLength(12)]],
    date: [this.minDate, Validators.required],
    slot: [this.slots[1]],
    instructions: [''],
    message: ['', Validators.maxLength(MESSAGE_MAX)],
    anonymous: [false],
  });

  protected readonly canSubmit = computed(() => this.cart.lines().length > 0);

  protected bad(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    if (name === 'date' && c.value && c.value < this.minDate) return true;
    return c.invalid && (c.touched || this.submitted());
  }

  protected async submit() {
    this.submitted.set(true);
    this.error.set(null);
    this.form.markAllAsTouched();
    if (!this.canSubmit()) {
      this.error.set('Your bag is empty. Add some roses first.');
      return;
    }
    if (this.form.invalid || this.form.controls.date.value < this.minDate) {
      this.error.set('Please check the highlighted fields.');
      return;
    }
    const v = this.form.getRawValue();
    this.submitting.set(true);
    try {
      const res = await this.orders.placeOrder({
        customer: { name: v.name, email: v.email, phone: v.phone },
        recipient: {
          name: v.recipientName,
          phone: v.recipientPhone,
          address: v.address,
          city: v.city,
          postalCode: v.postalCode,
        },
        delivery: { date: v.date, slot: v.slot, instructions: v.instructions },
        card: { message: v.message, anonymous: v.anonymous },
        lines: this.cart.lines().map(({ productId, name, options, unitPrice, qty, recurring }) => ({
          productId, name, options, unitPrice, qty, recurring,
        })),
        total: this.cart.total(),
      });
      this.confirmation.set(res.orderNumber);
      this.cart.clear();
      this.form.reset();
      this.submitted.set(false);
    } catch {
      this.error.set(`Sorry, we couldn't place your order. Please try again or call us on ${BUSINESS.phone}.`);
    } finally {
      this.submitting.set(false);
    }
  }
}
