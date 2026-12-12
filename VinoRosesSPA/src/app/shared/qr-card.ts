import { Component, PLATFORM_ID, effect, inject, input, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { I18nService } from '../i18n/i18n.service';
import { Icon } from './icon';

const WINE = '#5a0f1e';
const CREAM = '#f7efe6';

/** Absolute link to a love page, for QR codes and sharing. */
export function loveUrl(id: string): string {
  const origin = typeof location !== 'undefined' ? location.origin : 'https://vinoroses.com';
  return `${origin}/love/${encodeURIComponent(id)}`;
}

/** A love page's QR code with download, copy and open actions (shown after checkout). */
@Component({
  selector: 'app-qr-card',
  imports: [Icon],
  template: `
    @let t = i18n.t().order;
    <figure class="qr">
      @if (dataUrl(); as src) {
        <img class="qr__code" [src]="src" width="200" height="200" [alt]="url()" />
      } @else {
        <div class="qr__code qr__code--loading" aria-hidden="true"></div>
      }
      <figcaption>
        <strong>{{ title() }}</strong>
        <span>{{ subtitle() }}</span>
      </figcaption>
      <div class="qr__actions">
        <button type="button" class="btn btn--small" (click)="download()" [disabled]="!dataUrl()">
          <app-icon name="download" [size]="16" /> {{ t.download }}
        </button>
        <button type="button" class="btn btn--small btn--ghost" (click)="copy()">
          {{ copied() ? t.copied : t.copy }}
        </button>
        <a class="btn btn--small btn--ghost" [href]="url()" target="_blank" rel="noopener">{{ t.openPage }}</a>
      </div>
    </figure>
  `,
})
export class QrCard {
  protected readonly i18n = inject(I18nService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly noteId = input.required<string>();
  readonly to = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input('');

  protected readonly dataUrl = signal<string | null>(null);
  protected readonly copied = signal(false);
  protected readonly url = () => loveUrl(this.noteId());

  constructor() {
    effect(() => {
      const url = this.url();
      if (!this.isBrowser) return;
      // Loaded on demand: the QR library is only needed after an order with a love page.
      import('qrcode').then((mod) => {
        // CommonJS package: the functions sit on `default` when bundled.
        const QR = ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod;
        return QR.toDataURL(url, { margin: 1, width: 400, errorCorrectionLevel: 'M', color: { dark: WINE, light: '#ffffff' } })
          .then((d) => this.dataUrl.set(d));
      });
    });
  }

  protected async copy() {
    try {
      await navigator.clipboard.writeText(this.url());
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      /* clipboard blocked: the link is still on the "Open page" button */
    }
  }

  /** Draws a printable 600×840 card: brand, recipient, QR code, "scan me". */
  protected async download() {
    const src = this.dataUrl();
    if (!src) return;
    const img = new Image();
    img.src = src;
    await img.decode();

    const c = document.createElement('canvas');
    c.width = 600;
    c.height = 840;
    const g = c.getContext('2d')!;
    const serif = "'Cormorant Garamond', 'Noto Serif Georgian', Georgia, serif";
    const sans = "'Jost', 'Noto Sans Georgian', system-ui, sans-serif";

    g.fillStyle = WINE;
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = 'rgba(247, 239, 230, 0.45)';
    g.lineWidth = 2;
    g.strokeRect(24, 24, c.width - 48, c.height - 48);

    g.fillStyle = CREAM;
    g.textAlign = 'center';
    g.font = `500 22px ${sans}`;
    g.fillText('VINO ROSES', 300, 96);
    g.font = `italic 600 46px ${serif}`;
    g.fillText(this.fit(g, this.to(), 500), 300, 176);

    g.fillStyle = '#ffffff';
    this.roundRect(g, 120, 230, 360, 360, 24);
    g.fill();
    g.drawImage(img, 140, 250, 320, 320);

    g.fillStyle = CREAM;
    g.font = `500 28px ${sans}`;
    g.fillText(this.i18n.t().order.cardScan + ' ♥', 300, 668);
    g.font = `400 18px ${sans}`;
    g.globalAlpha = 0.75;
    g.fillText(this.url().replace(/^https?:\/\//, ''), 300, 760);
    g.globalAlpha = 1;

    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `vino-roses-love-${this.noteId()}.png`;
    a.click();
  }

  private fit(g: CanvasRenderingContext2D, text: string, max: number): string {
    let s = text;
    while (s.length > 1 && g.measureText(s).width > max) s = s.slice(0, -1);
    return s === text ? s : s.slice(0, -1) + '…';
  }

  private roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
}
