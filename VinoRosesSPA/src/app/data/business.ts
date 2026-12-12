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
    city: 'Tbilisi',
    postalCode: '0100',
  },
  hours: [
    { days: 'weekdays', time: '9:00 – 21:00' },
    { days: 'saturday', time: '9:00 – 21:00' },
    { days: 'sunday', time: '10:00 – 18:00' },
  ],
  social: {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
    tiktok: 'https://tiktok.com/',
  },
  /** All prices are in Georgian lari. */
  currency: 'GEL',
  currencySymbol: '₾',
  /** Orders placed before this hour (local time) can be delivered the same day. */
  sameDayCutoffHour: 16,
  /** Tbilisi delivery; competitors charge 15 ₾. */
  deliveryFee: 15,
  freeDeliveryFrom: 200,
} as const;
