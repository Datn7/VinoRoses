import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BUSINESS } from '../data/business';
import { I18nService } from '../i18n/i18n.service';
import { CartService, NewCartLine } from './cart.service';

describe('CartService', () => {
  let cart: CartService;
  const eleven: NewCartLine = {
    kind: 'product',
    productId: 'eleven',
    stemId: 'classic',
    wrapId: 'kraft',
    image: '',
    unitPrice: 109,
  };
  const page: NewCartLine = {
    kind: 'digital',
    productId: 'song',
    giftId: 'ring',
    note: { to: 'Nino', from: 'Giorgi', message: 'Hi', gift: 'ring' },
    image: '',
    unitPrice: 34,
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    cart = TestBed.inject(CartService);
  });

  it('merges identical items and sums totals', () => {
    cart.add(eleven);
    cart.add(eleven);
    expect(cart.lines().length).toBe(1);
    expect(cart.count()).toBe(2);
    expect(cart.subtotal()).toBe(218);
  });

  it('keeps different options, including a 3D gift, as separate lines', () => {
    cart.add(eleven);
    cart.add({ ...eleven, wrapId: 'noir' });
    cart.add({ ...eleven, giftId: 'car' });
    expect(cart.lines().length).toBe(3);
  });

  it('charges delivery below the free threshold only', () => {
    cart.add(eleven);
    expect(cart.delivery()).toBe(BUSINESS.deliveryFee);
    expect(cart.total()).toBe(109 + BUSINESS.deliveryFee);
    cart.add(eleven);
    expect(cart.delivery()).toBe(0);
  });

  it('never charges delivery for a bag of love pages, and never merges them', () => {
    cart.add(page);
    cart.add(page, 5);
    expect(cart.lines().length).toBe(2);
    expect(cart.lines().every((l) => l.qty === 1)).toBeTrue();
    expect(cart.hasPhysical()).toBeFalse();
    expect(cart.delivery()).toBe(0);
    cart.setQty(cart.lines()[0].key, 3);
    expect(cart.lines()[0].qty).toBe(1);
  });

  it('removes a line when quantity drops to zero', () => {
    cart.add(eleven);
    cart.setQty(cart.lines()[0].key, 0);
    expect(cart.lines().length).toBe(0);
  });

  it('names lines in the current language', () => {
    const i18n = TestBed.inject(I18nService);
    cart.add({ ...eleven, giftId: 'bag' });
    const line = cart.lines()[0];
    expect(i18n.lineName(line)).toBe('კლასიკური 11');
    i18n.set('en');
    expect(i18n.lineName(line)).toBe('Classic 11');
    expect(i18n.lineOptions(line)).toBe('Classic 60 cm · Kraft wrap · 3D gift: Handbag');
    i18n.set('ru');
    expect(i18n.lineOptions(line)).toBe('Классика 60 см · упаковка крафт · 3D-подарок: Сумочка');
    cart.add(page);
    expect(i18n.lineName(cart.lines()[1])).toBe('QR-страница · Наша песня');
  });
});
