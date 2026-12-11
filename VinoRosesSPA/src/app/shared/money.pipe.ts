import { Pipe, PipeTransform, inject } from '@angular/core';
import { BUSINESS } from '../data/business';
import { I18nService } from '../i18n/i18n.service';

const cache = new Map<string, Intl.NumberFormat>();
function formatter(locale: string, decimals: boolean): Intl.NumberFormat {
  const key = `${locale}|${decimals}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: BUSINESS.currency,
      minimumFractionDigits: decimals ? 2 : 0,
      maximumFractionDigits: decimals ? 2 : 0,
    });
    cache.set(key, f);
  }
  return f;
}

/** Formats a price in the current language: "€49" / "49 €", or with cents when needed. */
@Pipe({ name: 'money', pure: false })
export class MoneyPipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(value: number | null | undefined): string {
    if (value == null) return '';
    return formatter(this.i18n.locale(), !Number.isInteger(value)).format(value);
  }
}

/** Same formatting for use in code (e.g. inside translated sentences). */
export function formatMoney(value: number, locale: string): string {
  return formatter(locale, !Number.isInteger(value)).format(value);
}
