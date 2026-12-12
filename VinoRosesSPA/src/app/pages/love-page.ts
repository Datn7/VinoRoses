import { Component, DestroyRef, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { DIGITAL_IMAGE, findGift } from '../data/catalog';
import { LoveNote, parseSong } from '../data/love';
import { I18nService } from '../i18n/i18n.service';
import { OrderService } from '../services/order.service';
import { Gift3d } from '../shared/gift-3d';
import { Icon } from '../shared/icon';

type Stage = 'loading' | 'missing' | 'locked' | 'closed' | 'open';

const DAY = 86_400_000;
/** Fixed petal layout (left %, delay s, duration s, size px). */
const PETALS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 1.3) % 9,
  duration: 9 + ((i * 7) % 6),
  size: 10 + ((i * 5) % 12),
}));

/** The page a recipient opens by scanning the QR card: /love/:id */
@Component({
  selector: 'app-love-page',
  imports: [Gift3d, Icon],
  template: `
    @let all = i18n.t();
    @let t = all.love;
    <main class="love" [style.--bg]="'url(/' + image + ')'">
      <div class="love__petals" aria-hidden="true">
        @for (p of petals; track $index) {
          <span [style.left.%]="p.left" [style.animation-delay.s]="p.delay"
            [style.animation-duration.s]="p.duration" [style.width.px]="p.size" [style.height.px]="p.size"></span>
        }
      </div>

      <div class="love__inner">
        <a class="love__brand" href="/">Vino Roses</a>
        @if (note()?.demo) { <span class="love__demo">{{ t.demo }}</span> }

        @switch (stage()) {
          @case ('loading') {
            <p class="love__status" role="status">{{ t.loading }}</p>
          }
          @case ('missing') {
            <div class="love__card">
              <h1>{{ t.notFound }}</h1>
              <p>{{ t.notFoundText }}</p>
              <a class="btn btn--light" href="/">{{ t.shop }}</a>
            </div>
          }
          @case ('locked') {
            <div class="love__card">
              <app-icon name="lock" [size]="32" />
              <h1>{{ t.forName(note()!.to) }}</h1>
              <p>{{ t.locked }}</p>
              <p class="love__label">{{ t.opensIn }}</p>
              <div class="countdown" role="timer">
                @for (u of countdown(); track u.key) {
                  <div><strong>{{ u.value }}</strong><span>{{ t.units[u.key] }}</span></div>
                }
              </div>
            </div>
          }
          @case ('closed') {
            <div class="love__card love__envelope">
              @if (gift(); as g) {
                <app-gift-3d class="love__gift love__gift--small" [gift]="g.id" [label]="all.gifts.items[g.id]" [interactive]="false" />
              } @else {
                <span class="love__heart"><app-icon name="heart" [size]="56" /></span>
              }
              <h1>{{ t.forName(note()!.to) }}</h1>
              <button type="button" class="btn btn--light" (click)="open()">{{ t.open }} ♥</button>
            </div>
          }
          @case ('open') {
            @let n = note()!;
            <article class="love__card love__letter">
              @if (gift(); as g) {
                <p class="love__label">{{ all.gifts.forYou }}: {{ all.gifts.items[g.id] }}</p>
                <app-gift-3d class="love__gift" [gift]="g.id" [label]="all.gifts.items[g.id]" />
                <p class="love__hint">{{ all.gifts.drag }}</p>
              }
              <h1>{{ t.forName(n.to) }}</h1>
              <p class="love__message" aria-live="polite">{{ typed() }}<span class="caret" [class.caret--done]="typingDone()"></span></p>
              @if (typingDone() && n.from) {
                <p class="love__sign">{{ t.signed(n.from) }}</p>
              }
              @if (days() !== null) {
                <div class="love__days"><strong>{{ days() }}</strong><span>{{ t.together(days()!) }}</span></div>
              }
              @if (songSrc(); as src) {
                <div class="love__song">
                  <p class="love__label"><app-icon name="music" [size]="14" /> {{ t.song }}</p>
                  <iframe [src]="src" [class.spotify]="songKind() === 'spotify'" title="{{ t.song }}"
                    allow="autoplay; encrypted-media; picture-in-picture" loading="lazy"></iframe>
                </div>
              }
              <div class="love__actions">
                <button type="button" class="btn btn--small btn--ghost-light" (click)="replay()">{{ t.replay }}</button>
                <a class="btn btn--small btn--light" href="/#shop">{{ t.shop }}</a>
                <a class="btn btn--small btn--ghost-light" href="/#digital">{{ t.makeOwn }}</a>
              </div>
            </article>
          }
        }
        <p class="love__made">{{ t.madeWith }}</p>
      </div>
    </main>
  `,
})
export class LovePage {
  protected readonly i18n = inject(I18nService);
  private readonly route = inject(ActivatedRoute);
  private readonly orders = inject(OrderService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly title = inject(Title);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly image = DIGITAL_IMAGE;
  protected readonly petals = PETALS;
  protected readonly note = signal<LoveNote | null>(null);
  protected readonly stage = signal<Stage>('loading');
  private readonly now = signal(Date.now());
  private readonly chars = signal(0);

  protected readonly gift = computed(() => findGift(this.note()?.gift));
  private readonly message = computed(() => {
    const n = this.note();
    return n?.message || this.i18n.t().gifts.defaultMessage;
  });
  protected readonly typed = computed(() => this.message().slice(0, this.chars()));
  protected readonly typingDone = computed(() => this.chars() >= this.message().length);

  private readonly song = computed(() => parseSong(this.note()?.songUrl));
  protected readonly songKind = computed(() => this.song()?.kind);
  protected readonly songSrc = computed<SafeResourceUrl | null>(() => {
    const s = this.song();
    if (!s) return null;
    // The id is checked by parseSong (letters, digits, - and _ only) before it reaches the URL.
    const url =
      s.kind === 'youtube'
        ? `https://www.youtube-nocookie.com/embed/${s.id}?rel=0`
        : `https://open.spotify.com/embed/track/${s.id}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  protected readonly days = computed(() => {
    const since = this.note()?.since;
    if (!since) return null;
    const d = Math.floor((this.now() - new Date(`${since}T00:00:00`).getTime()) / DAY);
    return d >= 0 ? d : null;
  });

  private readonly revealAt = computed(() => {
    const r = this.note()?.reveal;
    return r ? new Date(`${r}T00:00:00`).getTime() : 0;
  });

  protected readonly countdown = computed(() => {
    let ms = Math.max(0, this.revealAt() - this.now());
    const d = Math.floor(ms / DAY);
    ms -= d * DAY;
    const h = Math.floor(ms / 3_600_000);
    ms -= h * 3_600_000;
    const m = Math.floor(ms / 60_000);
    const s = Math.floor((ms - m * 60_000) / 1000);
    return [
      { key: 'd' as const, value: d },
      { key: 'h' as const, value: h },
      { key: 'm' as const, value: m },
      { key: 's' as const, value: s },
    ];
  });

  private typer?: ReturnType<typeof setInterval>;

  constructor() {
    const clock = this.isBrowser ? setInterval(() => this.now.set(Date.now()), 1000) : undefined;
    inject(DestroyRef).onDestroy(() => {
      clearInterval(clock);
      clearInterval(this.typer);
    });

    // A locked page opens by itself when the countdown reaches zero.
    effect(() => {
      if (this.stage() === 'locked' && this.now() >= this.revealAt()) this.stage.set('closed');
    });
    effect(() => {
      const n = this.note();
      if (n) this.title.setTitle(this.i18n.t().love.title(n.to));
    });

    if (this.isBrowser) this.load();
  }

  private async load() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    const lang = this.route.snapshot.queryParamMap.get('lang');
    try {
      const note = await this.orders.loveNote(id, id === 'demo' ? lang : null);
      this.note.set(note);
      // The page speaks the buyer's language, without changing the visitor's saved choice.
      this.i18n.preview(note.lang);
      this.stage.set(note.reveal && Date.now() < this.revealAt() ? 'locked' : 'closed');
    } catch {
      this.stage.set('missing');
    }
  }

  protected open() {
    this.stage.set('open');
    this.type();
  }

  protected replay() {
    this.type();
  }

  private type() {
    clearInterval(this.typer);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.chars.set(this.message().length);
      return;
    }
    this.chars.set(0);
    this.typer = setInterval(() => {
      this.chars.update((c) => c + 1);
      if (this.typingDone()) clearInterval(this.typer);
    }, 45);
  }
}
