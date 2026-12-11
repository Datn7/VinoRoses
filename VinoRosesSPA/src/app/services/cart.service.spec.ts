import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BUSINESS } from '../data/business';
import { I18nService } from '../i18n/i18n.service';
import { CartService, NewCartLine } from './cart.service';

describe('CartService', () => {
  let cart: CartService;
  const dozen: NewCartLine = {
    kind: 'product',
    productId: 'dozen',
    stemId: 'classic',
    wrapId: 'kraft',
    image: '',
    unitPrice: 49,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    cart = TestBed.inject(CartService);
  });

  it('merges identical items and sums totals', () => {
    cart.add(dozen);
    cart.add(dozen);
    expect(cart.lines().length).toBe(1);
    expect(cart.count()).toBe(2);
    expect(cart.subtotal()).toBe(98);
  });

  it('keeps different options as separate lines', () => {
    cart.add(dozen);
    cart.add({ ...dozen, wrapId: 'noir' });
    expect(cart.lines().length).toBe(2);
  });

  it('charges delivery below the free threshold only', () => {
    cart.add(dozen);
    expect(cart.delivery()).toBe(BUSINESS.deliveryFee);
    expect(cart.total()).toBe(49 + BUSINESS.deliveryFee);
    cart.add(dozen);
    expect(cart.delivery()).toBe(0);
  });

  it('removes a line when quantity drops to zero', () => {
    cart.add(dozen);
    cart.setQty(cart.lines()[0].key, 0);
    expect(cart.lines().length).toBe(0);
  });

  it('names lines in the current language', () => {
    const i18n = TestBed.inject(I18nService);
    cart.add(dozen);
    const line = cart.lines()[0];
    expect(i18n.lineName(line)).toBe('კლასიკური 12');
    i18n.set('en');
    expect(i18n.lineName(line)).toBe('Classic Dozen');
    expect(i18n.lineOptions(line)).toBe('Classic 50 cm · Kraft wrap');
    i18n.set('ru');
    expect(i18n.lineOptions(line)).toBe('Классика 50 см · упаковка крафт');
  });
});
