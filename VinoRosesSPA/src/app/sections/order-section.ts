import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BUSINESS } from '../data/business';
import { DEFAULT_LANG, I18nService } from '../i18n/i18n.service';
import { CartService } from '../services/cart.service';
import { OrderService } from '../services/order.service';
import { Icon } from '../shared/icon';
import { MoneyPipe } from '../shared/money.pipe';
import { QrCard } from '../shared/qr-card';
import { DIGITAL_TIERS } from '../data/catalog';

const MESSAGE_MAX = 200;

function isoDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

type FormError = 'emptyBag' | 'check' | 'failed';

interface Confirmation {
  orderNumber: string;
  notes: { id: string; tier: string; to: string }[];
}

/** Controls that only matter when something physical is delivered. */
const DELIVERY_CONTROLS = ['recipientName', 'recipientPhone', 'address', 'city', 'postalCode', 'date', 'slot', 'instructions', 'message', 'anonymous'] as const;

@Component({
  selector: 'app-order-section',
  imports: [ReactiveFormsModule, Icon, MoneyPipe, QrCard],
  template: `
    @let all = i18n.t();
    @let t = all.order;
    @let e = t.errors;
    @let sum = all.summary;
    <section class="section section--cream" id="order">
      <div class="container">
        <header class="section__head">
          <p class="eyebrow">{{ t.eyebrow }}</p>
          <h2>{{ t.titleA }} <em>{{ t.titleEm }}</em></h2>
          <p class="lead">{{ t.lead }}</p>
        </header>

        @if (confirmation(); as c) {
          <div class="confirm" role="status">
            <span class="confirm__icon"><app-icon name="check" [size]="32" /></span>
            <h3>{{ t.confirmTitle }}</h3>
            <p>{{ t.confirmNumber }} <strong>{{ c.orderNumber }}</strong>. {{ t.confirmText }}</p>
            @if (c.notes.length) {
              <div class="confirm__qr">
                <h4>{{ t.qrTitle }}</h4>
                <p>{{ t.qrText }}</p>
                <div class="confirm__qrs">
                  @for (n of c.notes; track n.id) {
                    <app-qr-card [noteId]="n.id" [to]="n.to" [title]="tierName(n.tier)" [subtitle]="all.digital.lineFor(n.to)" />
                  }
                </div>
              </div>
            }
            <button type="button" class="btn btn--ghost" (click)="confirmation.set(null)">{{ t.another }}</button>
          </div>
        } @else {
          <div class="checkout">
            <form class="form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
              <fieldset>
                <legend><span>1</span> {{ t.s1 }}</legend>
                <div class="form__row">
                  <label>{{ t.name }}
                    <input formControlName="name" autocomplete="name" [class.invalid]="bad('name')" />
                    @if (bad('name')) { <small class="err">{{ e.name }}</small> }
                  </label>
                  <label>{{ t.phone }}
                    <input formControlName="phone" type="tel" autocomplete="tel" [class.invalid]="bad('phone')" />
                    @if (bad('phone')) { <small class="err">{{ e.phone }}</small> }
                  </label>
                </div>
                <label>{{ t.email }}
                  <input formControlName="email" type="email" autocomplete="email" [class.invalid]="bad('email')" />
                  @if (bad('email')) { <small class="err">{{ e.email }}</small> }
                </label>
              </fieldset>

              @if (!cart.hasPhysical() && cart.lines().length) {
                <p class="form__info"><app-icon name="qr" [size]="18" /> {{ t.digitalOnly }}</p>
              } @else {
              <fieldset>
                <legend><span>2</span> {{ t.s2 }}</legend>
                <div class="form__row">
                  <label>{{ t.recipientName }}
                    <input formControlName="recipientName" [class.invalid]="bad('recipientName')" />
                    @if (bad('recipientName')) { <small class="err">{{ e.recipientName }}</small> }
                  </label>
                  <label><span>{{ t.recipientPhone }} <span class="opt">{{ t.optional }}</span></span>
                    <input formControlName="recipientPhone" type="tel" />
                  </label>
                </div>
                <label>{{ t.address }}
                  <input formControlName="address" autocomplete="street-address" [class.invalid]="bad('address')" />
                  @if (bad('address')) { <small class="err">{{ e.address }}</small> }
                </label>
                <div class="form__row">
                  <label>{{ t.city }}
                    <input formControlName="city" autocomplete="address-level2" [class.invalid]="bad('city')" />
                    @if (bad('city')) { <small class="err">{{ e.city }}</small> }
                  </label>
                  <label>{{ t.postalCode }}
                    <input formControlName="postalCode" autocomplete="postal-code" [class.invalid]="bad('postalCode')" />
                    @if (bad('postalCode')) { <small class="err">{{ e.postalCode }}</small> }
                  </label>
                </div>
              </fieldset>

              <fieldset>
                <legend><span>3</span> {{ t.s3 }}</legend>
                <div class="form__row">
                  <label>{{ t.date }}
                    <input formControlName="date" type="date" [min]="minDate" [class.invalid]="bad('date')" />
                    @if (bad('date')) { <small class="err">{{ e.date(minDate) }}</small> }
                    @else if (sameDayAvailable) { <small class="hint">{{ t.sameDayHint(cutoff) }}</small> }
                  </label>
                  <label>{{ t.slot }}
                    <select formControlName="slot">
                      @for (s of t.slots; track $index; let i = $index) { <option [value]="i">{{ s }}</option> }
                    </select>
                  </label>
                </div>
                <label><span>{{ t.instructions }} <span class="opt">{{ t.optional }}</span></span>
                  <input formControlName="instructions" [placeholder]="t.instructionsPh" />
                </label>
              </fieldset>

              <fieldset>
                <legend><span>4</span> {{ t.s4 }}</legend>
                <label>{{ t.message }}
                  <textarea formControlName="message" rows="3" [attr.maxlength]="messageMax"
                    [placeholder]="t.messagePh"></textarea>
                  <small class="hint">{{ form.controls.message.value.length }} / {{ messageMax }}</small>
                </label>
                <label class="check">
                  <input type="checkbox" formControlName="anonymous" /> {{ t.anonymous }}
                </label>
              </fieldset>
              }

              @if (error(); as err) {
                <p class="form__error" role="alert">
                  {{ err === 'failed' ? e.failed(phone) : e[err] }}
                </p>
              }
              <button type="submit" class="btn btn--block" [disabled]="submitting()">
                {{ submitting() ? t.placing : t.place((cart.total() | money)) }}
              </button>
              <p class="form__note">{{ t.note }}</p>
            </form>

            <aside class="summary" [attr.aria-label]="sum.label">
              <h3>{{ sum.title }}</h3>
              @if (cart.lines().length === 0) {
                <p class="summary__empty">{{ sum.emptyA }} <a href="#shop">{{ sum.emptyLink }}</a>{{ sum.emptyB }}</p>
              } @else {
                <ul class="summary__lines">
                  @for (l of cart.lines(); track l.key) {
                    <li>
                      <img [src]="l.image" alt="" width="56" height="56" />
                      <div>
                        <strong>{{ i18n.lineName(l) }}</strong>
                        <span>{{ i18n.lineOptions(l) }} · ×{{ l.qty }}</span>
                      </div>
                      <span>{{ l.unitPrice * l.qty | money }}</span>
                    </li>
                  }
                </ul>
                <dl class="summary__totals">
                  <div><dt>{{ sum.subtotal }}</dt><dd>{{ cart.subtotal() | money }}</dd></div>
                  <div><dt>{{ sum.delivery }}</dt><dd>{{ cart.delivery() === 0 ? sum.free : (cart.delivery() | money) }}</dd></div>
                  <div class="summary__total"><dt>{{ sum.total }}</dt><dd>{{ cart.total() | money }}</dd></div>
                </dl>
                @if (cart.hasSubscription()) {
                  <p class="summary__note"><app-icon name="repeat" [size]="16" /> {{ sum.subNote }}</p>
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
  protected readonly i18n = inject(I18nService);
  private readonly orders = inject(OrderService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly cutoff = BUSINESS.sameDayCutoffHour;
  protected readonly phone = BUSINESS.phone;
  protected readonly messageMax = MESSAGE_MAX;
  protected readonly sameDayAvailable = new Date().getHours() < BUSINESS.sameDayCutoffHour;
  protected readonly minDate = (() => {
    const d = new Date();
    if (!this.sameDayAvailable) d.setDate(d.getDate() + 1);
    return isoDate(d);
  })();

  protected readonly submitting = signal(false);
  /** Stored as a key so the message follows language changes. */
  protected readonly error = signal<FormError | null>(null);
  protected readonly confirmation = signal<Confirmation | null>(null);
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
    /** Index into the translated `order.slots`. */
    slot: ['1'],
    instructions: [''],
    message: ['', Validators.maxLength(MESSAGE_MAX)],
    anonymous: [false],
  });

  protected readonly canSubmit = computed(() => this.cart.lines().length > 0);

  constructor() {
    // A bag with only love pages needs no recipient address or delivery slot.
    effect(() => {
      const physical = this.cart.hasPhysical() || this.cart.lines().length === 0;
      for (const name of DELIVERY_CONTROLS) {
        const c = this.form.controls[name];
        if (physical) c.enable({ emitEvent: false });
        else c.disable({ emitEvent: false });
      }
    });
  }

  protected tierName(id: string): string {
    if (id === 'gift') return this.i18n.t().gifts.forYou;
    const tier = DIGITAL_TIERS.find((d) => d.id === id);
    return tier ? this.i18n.t().digital.tiers[tier.id].name : id;
  }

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
      this.error.set('emptyBag');
      return;
    }
    const physical = this.cart.hasPhysical();
    if (this.form.invalid || (physical && this.form.controls.date.value < this.minDate)) {
      this.error.set('check');
      return;
    }
    const v = this.form.getRawValue();
    // Order details go to the shop in its default language; the customer's language is sent too.
    const shop = this.i18n.dict(DEFAULT_LANG);
    this.submitting.set(true);
    try {
      const res = await this.orders.placeOrder({
        customer: { name: v.name, email: v.email, phone: v.phone },
        recipient: physical
          ? {
              name: v.recipientName,
              phone: v.recipientPhone,
              address: v.address,
              city: v.city,
              postalCode: v.postalCode,
            }
          : null,
        delivery: physical
          ? {
              date: v.date,
              slot: shop.order.slots[Number(v.slot)] ?? shop.order.slots[1],
              instructions: v.instructions,
            }
          : null,
        card: { message: v.message, anonymous: v.anonymous },
        lines: this.cart.lines().map((l) => ({
          kind: l.kind,
          productId: l.productId,
          stemId: l.stemId,
          wrapId: l.wrapId,
          giftId: l.giftId,
          note: l.note,
          name: this.i18n.lineName(l, DEFAULT_LANG),
          options: this.i18n.lineOptions(l, DEFAULT_LANG),
          unitPrice: l.unitPrice,
          qty: l.qty,
        })),
        total: this.cart.total(),
        language: this.i18n.lang(),
      });
      this.confirmation.set({ orderNumber: res.orderNumber, notes: res.notes ?? [] });
      this.cart.clear();
      this.form.reset();
      this.submitted.set(false);
    } catch {
      this.error.set('failed');
    } finally {
      this.submitting.set(false);
    }
  }
}
