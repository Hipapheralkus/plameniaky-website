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
  /** Human-readable result; only the CORS preflight (OPTIONS) reply omits it. */
  message?: string;
}
