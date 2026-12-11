/**
 * Business details shown across the site.
 * PLACEHOLDERS: replace phone, email, address, hours and social links with your real details.
 */
export const BUSINESS = {
  name: 'Vino Roses',
  tagline: 'Only red roses. Only the finest.',
  phone: '+1 (555) 014-2026',
  phoneHref: 'tel:+15550142026',
  whatsappHref: 'https://wa.me/15550142026',
  email: 'hello@vinoroses.com',
  address: {
    street: '12 Rosewood Lane',
    city: 'Your City',
    postalCode: '00000',
    country: 'Your Country',
  },
  hours: [
    { days: 'Mon – Fri', time: '8:00 – 20:00' },
    { days: 'Saturday', time: '9:00 – 18:00' },
    { days: 'Sunday', time: '10:00 – 16:00' },
  ],
  social: {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
    tiktok: 'https://tiktok.com/',
  },
  currency: 'EUR',
  /** Orders placed before this hour (local time) can be delivered the same day. */
  sameDayCutoffHour: 14,
  deliveryFee: 7.9,
  freeDeliveryFrom: 75,
} as const;
