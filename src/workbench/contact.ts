// Where the email sheet's form sends, and its Turnstile site key (public by design). The form is
// workers/cv-request's fetch handler (src/form.js there), on contact.matthewkay.dev.
//
// In `npm run dev` it posts to that worker run locally (`npm run dev` in workers/cv-request), with
// Turnstile's public test key, which always passes. NEXT_PUBLIC_FORM_URL and
// NEXT_PUBLIC_TURNSTILE_SITE_KEY override both, e.g. to test a production build against the local worker.
const dev = process.env.NODE_ENV === 'development'

export const FORM_URL = process.env.NEXT_PUBLIC_FORM_URL || (dev ? 'http://localhost:8787/' : 'https://contact.matthewkay.dev/')

/** The "matthewkay.dev contact" widget (Matthew's personal Cloudflare account, hostname matthewkay.dev).
 * Empty means no form: the sheet shows only the address. */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || (dev ? '1x00000000000000000000AA' : '0x4AAAAAAGkgCLTJrw9_aiiU')
