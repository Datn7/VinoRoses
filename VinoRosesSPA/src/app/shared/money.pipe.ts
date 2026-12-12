import { Pipe, PipeTransform, inject } from '@angular/core';
import { BUSINESS } from '../data/business';
import { I18nService } from '../i18n/i18n.service';

const cache = new Map<string, Intl.NumberFormat>();
function numberFormat(locale: string, decimals: boolean): Intl.NumberFormat {
  const key = `${locale}|${decimals}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals ? 2 : 0,
      maximumFractionDigits: decimals ? 2 : 0,
    });
    cache.set(key, f);
  }
  return f;
}

/**
 * Formats a lari amount: "109 ₾" (Georgian, Russian) or "₾109" (English).
 * The symbol is added by hand because some locales (ru-RU) print a different sign for GEL.
 */
export function formatMoney(value: number, locale: string): string {
  const n = numberFormat(locale, !Number.isInteger(value)).format(value);
  return locale.startsWith('en') ? `${BUSINESS.currencySymbol}${n}` : `${n} ${BUSINESS.currencySymbol}`;
}

@Pipe({ name: 'money', pure: false })
export class MoneyPipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(value: number | null | undefined): string {
    if (value == null) return '';
    return formatMoney(value, this.i18n.locale());
  }
}
