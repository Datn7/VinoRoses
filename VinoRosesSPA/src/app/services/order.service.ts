import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { LoveNote } from '../data/love';
import { firstValueFrom } from 'rxjs';
import { CartLine } from './cart.service';

export interface OrderRequest {
  customer: { name: string; email: string; phone: string };
  recipient: {
    name: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  } | null;
  /** Recipient and delivery are null when the bag holds only digital items. */
  delivery: { date: string; slot: string; instructions: string } | null;
  card: { message: string; anonymous: boolean };
  /** Line names/options are written in the shop's default language (Georgian). */
  lines: (Pick<CartLine, 'kind' | 'productId' | 'stemId' | 'wrapId' | 'giftId' | 'note' | 'unitPrice' | 'qty'> & {
    name: string;
    options: string;
  })[];
  total: number;
  /** Language the customer used on the site, for follow-up calls and emails. */
  language: string;
}

export interface OrderResponse {
  orderNumber: string;
  /** One love page per digital line, in bag order. */
  notes?: { id: string; tier: string; to: string }[];
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);

  placeOrder(order: OrderRequest): Promise<OrderResponse> {
    return firstValueFrom(this.http.post<OrderResponse>('/api/orders', order));
  }

  loveNote(id: string, lang?: string | null): Promise<LoveNote> {
    const params: Record<string, string> = lang ? { lang } : {};
    return firstValueFrom(this.http.get<LoveNote>(`/api/love/${encodeURIComponent(id)}`, { params }));
  }

  subscribeNewsletter(email: string): Promise<{ ok: true }> {
    return firstValueFrom(this.http.post<{ ok: true }>('/api/newsletter', { email }));
  }
}
