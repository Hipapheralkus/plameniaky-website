// Contract between the contact form (src/pages/Kontakt.tsx) and the Vercel
// function api/contact.js, which reuses these types through JSDoc `import()`.

/** JSON body the contact form POSTs to /api/contact. */
export interface ContactRequestBody {
  name: string;
  email: string;
  message: string;
  captchaToken: string;
}

/** JSON body /api/contact answers with, for every status code. */
export interface ContactResponseBody {
  success: boolean;
  /** Slovak, shown to the visitor by the form. */
  message: string;
}

/**
 * Longest values the form lets a visitor type. api/contact.js enforces the same
 * numbers (MAX_*_LENGTH) and cannot import them, so change both together.
 */
export const CONTACT_FIELD_MAX_LENGTH = {
  name: 100,
  email: 254,
  message: 5000,
} as const satisfies Record<Exclude<keyof ContactRequestBody, 'captchaToken'>, number>;
