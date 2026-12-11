import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BUSINESS } from '../data/business';
import { CartService } from './cart.service';

describe('CartService', () => {
  let cart: CartService;
  const dozen = { productId: 'dozen', name: 'Classic Dozen', image: '', options: 'Classic', unitPrice: 49 };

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

  it('charges delivery below the free threshold only', () => {
    cart.add(dozen);
    expect(cart.delivery()).toBe(BUSINESS.deliveryFee);
    expect(cart.total()).toBe(49 + BUSINESS.deliveryFee);
    cart.add(dozen);
    expect(cart.delivery()).toBe(0);
  });

  it('removes a line when quantity drops to zero', () => {
    cart.add(dozen);
    const key = cart.lines()[0].key;
    cart.setQty(key, 0);
    expect(cart.lines().length).toBe(0);
    expect(cart.delivery()).toBe(0);
  });
});
