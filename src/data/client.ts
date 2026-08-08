/**
 * ─────────────────────────────────────────────────────────────────────────────
 * CLIENT DATA
 * ─────────────────────────────────────────────────────────────────────────────
 * Business-specific copy: name, phone, email, address, socials.
 * Imported by Header, Footer, Contact page, and Head/SEO components.
 *
 * No component should hardcode a business name or phone number —
 * everything comes from this file or brand.ts.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const client = {
  name: 'Reklaamipaigaldus OÜ',
  email: 'info@reklaamipaigaldus.ee',
  phoneForTel: '+372-5662-0993',
  phoneFormatted: '+372 5662 0993',
  /** Business / contractor license number. Displayed in the header and footer
   *  as a trust signal. Set to an empty string to hide it. */
  license: '',
  address: {
    lineOne: 'Artelli 12',
    lineTwo: '',
    city: 'Tallinn',
    state: '',
    zip: '',
    country: 'EE',
    mapLink: 'https://maps.google.com/?q=Artelli+12+Tallinn',
  },
  socials: {
    facebook: 'https://www.facebook.com/Reklaamipaigaldus/',
    instagram: '',
    google: '',
  },
  domain: 'https://www.reklaamipaigaldus.ee',
} as const;

export type Client = typeof client;
