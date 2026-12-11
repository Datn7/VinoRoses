/**
 * Business details shown across the site.
 * PLACEHOLDERS: replace phone, email, address, hours and social links with your real details.
 * Day names for `hours` are translated in the i18n dictionaries (`days`).
 */
export const BUSINESS = {
  name: 'Vino Roses',
  phone: '+1 (555) 014-2026',
  phoneHref: 'tel:+15550142026',
  whatsappHref: 'https://wa.me/15550142026',
  email: 'hello@vinoroses.com',
  address: {
    street: '12 Rosewood Lane',
    city: 'Your City',
    postalCode: '00000',
  },
  hours: [
    { days: 'weekdays', time: '8:00 – 20:00' },
    { days: 'saturday', time: '9:00 – 18:00' },
    { days: 'sunday', time: '10:00 – 16:00' },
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
