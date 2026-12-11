import { Pipe, PipeTransform } from '@angular/core';
import { BUSINESS } from '../data/business';

const whole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: BUSINESS.currency,
  maximumFractionDigits: 0,
});
const cents = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: BUSINESS.currency,
  minimumFractionDigits: 2,
});

/** Formats a price: "€49" for whole amounts, "€7.90" otherwise. */
@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value == null) return '';
    return Number.isInteger(value) ? whole.format(value) : cents.format(value);
  }
}
