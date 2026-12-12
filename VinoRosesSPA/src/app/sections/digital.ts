import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  DIGITAL_IMAGE,
  DIGITAL_TIERS,
  DigitalTier,
  LOVE_MESSAGE_MAX,
  VIRTUAL_GIFTS,
  VirtualGift,
} from '../data/catalog';
import { LOVE_NAME_MAX, cleanNote, parseSong } from '../data/love';
import { I18nService } from '../i18n/i18n.service';
import { CartService } from '../services/cart.service';
import { Gift3d } from '../shared/gift-3d';
import { Icon } from '../shared/icon';
import { MoneyPipe } from '../shared/money.pipe';
import { RevealDirective } from '../shared/reveal.directive';

/** QR love pages: pick a tier, write the page, add a 3D gift, add to bag. */
@Component({
  selector: 'app-digital',
  imports: [FormsModule, Gift3d, Icon, MoneyPipe, RevealDirective],
  template: `
    @let all = i18n.t();
    @let t = all.digital;
    @let tier = selected();
    <section class="section section--dark digital" id="digital">
      <div class="container">
        <header class="section__head" appReveal>
          <p class="eyebrow">{{ t.eyebrow }}</p>
          <h2>{{ t.titleA }} <em>{{ t.titleEm }}</em> {{ t.titleB }}</h2>
          <p class="lead">{{ t.lead }}</p>
          <ol class="digital__how">
            @for (step of t.how; track $index; let i = $index) {
              <li><span>{{ i + 1 }}</span> {{ step }}</li>
            }
          </ol>
          <a class="btn btn--small btn--light" [href]="exampleUrl()" target="_blank" rel="noopener">
            <app-icon name="qr" [size]="16" /> {{ t.example }}
          </a>
        </header>

        <div class="tiers" role="radiogroup" [attr.aria-label]="t.tier" appReveal>
          @for (d of tiers; track d.id) {
            <button
              type="button"
              role="radio"
              class="tier"
              [class.tier--on]="tier.id === d.id"
              [class.tier--featured]="d.featured"
              [attr.aria-checked]="tier.id === d.id"
              (click)="selected.set(d)"
            >
              @if (d.featured) { <span class="tier__flag">{{ t.popular }}</span> }
              <strong>{{ t.tiers[d.id].name }}</strong>
              <span class="tier__price">{{ d.price | money }}</span>
              <ul>
                @for (perk of t.tiers[d.id].perks; track $index) {
                  <li><app-icon name="check" [size]="14" /> {{ perk }}</li>
                }
              </ul>
            </button>
          }
        </div>

        <div class="composer" appReveal>
          <form class="composer__form" (ngSubmit)="add()" novalidate>
            <h3>{{ t.compose }}</h3>
            <div class="form__row">
              <label>{{ t.to }}
                <input name="to" [(ngModel)]="to" [maxlength]="nameMax" [placeholder]="t.toPh" />
              </label>
              <label>{{ t.from }}
                <input name="from" [(ngModel)]="from" [maxlength]="nameMax" [placeholder]="t.fromPh" />
              </label>
            </div>
            <label>{{ t.message }}
              <textarea name="message" rows="4" [(ngModel)]="message" [maxlength]="messageMax" [placeholder]="t.messagePh"></textarea>
              <small class="hint">{{ message().length }} / {{ messageMax }}</small>
            </label>
            @if (tier.song) {
              <label><span>{{ t.song }} <span class="opt">{{ all.order.optional }}</span></span>
                <input name="song" type="url" [(ngModel)]="songUrl" [placeholder]="t.songPh" [class.invalid]="songBad()" />
                @if (songBad()) { <small class="err">{{ t.songError }}</small> }
              </label>
            }
            @if (tier.eternal) {
              <div class="form__row">
                <label><span>{{ t.since }} <span class="opt">{{ all.order.optional }}</span></span>
                  <input name="since" type="date" [(ngModel)]="since" />
                </label>
                <label><span>{{ t.reveal }} <span class="opt">{{ all.order.optional }}</span></span>
                  <input name="reveal" type="date" [(ngModel)]="reveal" />
                  <small class="hint">{{ t.revealHint }}</small>
                </label>
              </div>
            }

            <fieldset class="opts opts--gift">
              <legend>{{ all.gifts.label }} · <span>{{ gift() ? all.gifts.items[gift()!.id] + ' +' + (gift()!.price | money) : all.gifts.none }}</span></legend>
              <div class="opts__row">
                <button type="button" class="gift-chip" [class.gift-chip--on]="!gift()" [attr.aria-pressed]="!gift()"
                  [attr.aria-label]="all.gifts.none" [title]="all.gifts.none" (click)="gift.set(null)">
                  <app-icon name="close" [size]="16" />
                </button>
                @for (g of gifts; track g.id) {
                  <button type="button" class="gift-chip" [class.gift-chip--on]="gift()?.id === g.id"
                    [attr.aria-pressed]="gift()?.id === g.id" [attr.aria-label]="all.gifts.items[g.id]"
                    [title]="all.gifts.items[g.id] + ' · ' + (g.price | money)" (click)="gift.set(g)">
                    <app-icon [name]="g.id === 'bag' ? 'handbag' : g.id" [size]="18" />
                  </button>
                }
              </div>
            </fieldset>

            @if (error()) { <p class="form__error" role="alert">{{ t.required }}</p> }
            <button type="submit" class="btn btn--block">{{ t.add((price() | money)) }}</button>
          </form>

          <aside class="composer__preview" [attr.aria-label]="t.preview">
            <div class="phone">
              <div class="phone__screen" [style.--bg]="'url(' + image + ')'">
                @if (gift(); as g) {
                  <app-gift-3d class="phone__gift" [gift]="g.id" [label]="all.gifts.items[g.id]" />
                } @else {
                  <span class="phone__heart"><app-icon name="heart" [size]="40" /></span>
                }
                <p class="phone__for">{{ all.love.forName(to() || t.toPh) }}</p>
                <p class="phone__msg">{{ message() || t.messagePh }}</p>
                <p class="phone__sign">{{ all.love.signed(from() || t.fromPh) }}</p>
                @if (tier.song && song()) {
                  <p class="phone__song"><app-icon name="music" [size]="14" /> {{ all.love.song }}</p>
                }
              </div>
            </div>
            <p class="composer__caption">{{ t.preview }}</p>
          </aside>
        </div>
      </div>
    </section>
  `,
})
export class Digital {
  protected readonly i18n = inject(I18nService);
  private readonly cart = inject(CartService);

  protected readonly tiers = DIGITAL_TIERS;
  protected readonly gifts = VIRTUAL_GIFTS;
  protected readonly image = DIGITAL_IMAGE;
  protected readonly nameMax = LOVE_NAME_MAX;
  protected readonly messageMax = LOVE_MESSAGE_MAX;

  protected readonly selected = signal<DigitalTier>(DIGITAL_TIERS.find((d) => d.featured) ?? DIGITAL_TIERS[0]);
  protected readonly gift = signal<VirtualGift | null>(VIRTUAL_GIFTS.find((g) => g.id === 'ring') ?? null);
  protected readonly to = signal('');
  protected readonly from = signal('');
  protected readonly message = signal('');
  protected readonly songUrl = signal('');
  protected readonly since = signal('');
  protected readonly reveal = signal('');
  protected readonly error = signal(false);

  protected readonly song = computed(() => parseSong(this.songUrl()));
  protected readonly songBad = computed(() => this.songUrl().trim() !== '' && !this.song());
  protected readonly price = computed(() => this.selected().price + (this.gift()?.price ?? 0));
  protected readonly exampleUrl = computed(() => `/love/demo?lang=${this.i18n.lang()}`);

  protected add() {
    const tier = this.selected();
    const note = cleanNote(
      {
        to: this.to(),
        from: this.from(),
        message: this.message(),
        songUrl: this.songUrl(),
        since: this.since(),
        reveal: this.reveal(),
        gift: this.gift()?.id,
      },
      tier.id,
    );
    if (!note) {
      this.error.set(true);
      return;
    }
    this.error.set(false);
    this.cart.add({
      kind: 'digital',
      productId: tier.id,
      giftId: note.gift,
      note,
      image: this.image,
      unitPrice: this.price(),
    });
    this.to.set('');
    this.message.set('');
    this.songUrl.set('');
    this.since.set('');
    this.reveal.set('');
  }
}
