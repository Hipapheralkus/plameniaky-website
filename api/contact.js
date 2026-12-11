// @ts-check
// api/contact.js - Vercel serverless function behind the contact form on /kontakt.
//
// Stays plain JavaScript on purpose: Vercel serves it as-is. Types are checked
// from the JSDoc below by `tsc -b` (tsconfig.api.json).
//
// Only the site's own pages call this endpoint (same origin), so it sends no
// CORS headers: browsers then refuse to let other sites send it JSON or read
// its replies.
import nodemailer from 'nodemailer';

/** @typedef {import('../src/types/contact.ts').ContactRequestBody} ContactRequestBody */
/** @typedef {import('../src/types/contact.ts').ContactResponseBody} ContactResponseBody */

/**
 * Body fields as received. The body is client-controlled JSON, so every value
 * is unknown until validated.
 * @typedef {{ [K in keyof ContactRequestBody]?: unknown }} ContactRequestFields
 */

/**
 * The part of Vercel's request object this handler reads.
 * @typedef {object} ContactApiRequest
 * @property {string | undefined} method
 * @property {unknown} body Parsed by Vercel according to Content-Type: an object
 *   for JSON, a string for text/plain, undefined/null when there is no body.
 */

/**
 * The part of Vercel's response object (Node's ServerResponse plus helpers)
 * this handler uses.
 * @typedef {object} ContactApiResponse
 * @property {(name: string, value: string) => unknown} setHeader
 * @property {(statusCode: number) => ContactApiResponse} status
 * @property {(body: ContactResponseBody) => ContactApiResponse} json
 */

/**
 * Environment variables read below (all from process.env, so string | undefined).
 * @typedef {object} ContactEnv
 * @property {string} [RECAPTCHA_SECRET_KEY] reCAPTCHA v2 secret; requests fail with 400 without it.
 * @property {string} [EMAIL_HOST] SMTP host.
 * @property {string} [EMAIL_PORT] SMTP port, default '587'; '465' switches to implicit TLS.
 * @property {string} [EMAIL_USER] SMTP user; also the fallback sender and recipient.
 * @property {string} [EMAIL_PASS] SMTP password.
 * @property {string} [EMAIL_FROM] Sender, default `"Contact Form" <EMAIL_USER>`.
 * @property {string} [EMAIL_TO] Recipient, default EMAIL_USER.
 */

/**
 * Google's documented siteverify reply
 * (https://developers.google.com/recaptcha/docs/verify).
 * @typedef {{ success: boolean, challenge_ts?: string, hostname?: string, 'error-codes'?: string[] }} RecaptchaVerifyResponse
 */

// Field limits. The form (src/pages/Kontakt.tsx) sets the same maxLength values,
// so a visitor never reaches them by typing.
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254; // longest address SMTP allows (RFC 5321)
const MAX_MESSAGE_LENGTH = 5000;
const MAX_CAPTCHA_TOKEN_LENGTH = 4096; // real tokens are well under 2 KB

// Same check as the form. It rejects whitespace anywhere, CR and LF included.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Control characters (Unicode category Cc, CR and LF included). The name goes
// into the Subject and Reply-To headers, so it must be a single plain line.
const CONTROL_CHARS = /\p{Cc}/u;

// The form shows these to the visitor, so they are in Slovak.
const MESSAGES = {
  methodNotAllowed: 'Metóda nie je povolená.',
  required: 'Prosím vyplňte všetky povinné polia.',
  nameTooLong: `Meno môže mať najviac ${MAX_NAME_LENGTH} znakov.`,
  nameInvalid: 'Meno obsahuje nepovolené znaky.',
  emailInvalid: 'Prosím zadajte platný email.',
  messageTooLong: `Správa môže mať najviac ${MAX_MESSAGE_LENGTH} znakov.`,
  captchaMissing: 'Chýba overenie reCAPTCHA. Skúste to prosím znova.',
  captchaFailed: 'Overenie reCAPTCHA zlyhalo. Skúste to prosím znova.',
  sent: 'Správa bola odoslaná.',
  sendFailed: 'Správu sa nepodarilo odoslať. Skúste to prosím neskôr alebo nám napíšte na info@plameniaky.sk.',
  serverError: 'Nastala chyba servera. Skúste to prosím neskôr.',
};

// Escape user-supplied strings before interpolating into the email HTML body.
// Without this, a submitted message like `<img src=x onerror=...>` would render
// as live HTML in the recipient's inbox.
/**
 * @param {string} s
 * @returns {string}
 */
const escapeHtml = (s) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Wrap async operations with timeout
/**
 * @template T
 * @param {Promise<T>} promise
 * @param {number} [ms]
 * @returns {Promise<Awaited<T>>}
 */
const withTimeout = (promise, ms = 8000) => {
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timeoutId;
  /** @type {Promise<never>} */
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`Operation timed out after ${ms}ms`));
    }, ms);
  });

  return Promise.race([
    promise,
    timeoutPromise
  ]).finally(() => clearTimeout(timeoutId));
};

/**
 * Checks the submitted fields and returns them trimmed, or the message for the
 * first problem found. Anything that is not a string counts as missing.
 * @param {ContactRequestFields} body
 * @returns {{ ok: true, fields: ContactRequestBody } | { ok: false, message: string }}
 */
function validate(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const captchaToken = typeof body.captchaToken === 'string' ? body.captchaToken : '';

  if (!name || !email || !message) return { ok: false, message: MESSAGES.required };
  if (name.length > MAX_NAME_LENGTH) return { ok: false, message: MESSAGES.nameTooLong };
  if (CONTROL_CHARS.test(name)) return { ok: false, message: MESSAGES.nameInvalid };
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(email)) {
    return { ok: false, message: MESSAGES.emailInvalid };
  }
  if (message.length > MAX_MESSAGE_LENGTH) return { ok: false, message: MESSAGES.messageTooLong };
  if (!captchaToken || captchaToken.length > MAX_CAPTCHA_TOKEN_LENGTH) {
    return { ok: false, message: MESSAGES.captchaMissing };
  }
  return { ok: true, fields: { name, email, message, captchaToken } };
}

/**
 * Resolves true when Google accepts the token; throws otherwise.
 * @param {string} token
 * @returns {Promise<true>}
 */
async function verifyRecaptcha(token) {
  try {
    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    if (!secretKey) {
      console.error('Missing reCAPTCHA secret key in environment variables');
      throw new Error('Missing reCAPTCHA configuration');
    }

    const response = await withTimeout(
      // URLSearchParams encodes both values and sets the form Content-Type, so
      // a crafted token cannot add parameters of its own.
      fetch('https://www.google.com/recaptcha/api/siteverify', {
        method: 'POST',
        body: new URLSearchParams({ secret: secretKey, response: token }),
      }),
      5000 // 5 second timeout for reCAPTCHA verification
    );

    // Trust boundary: Google's documented reply shape. A malformed reply makes
    // the property access below throw inside this try, which rejects the token.
    const data = /** @type {RecaptchaVerifyResponse} */ (await response.json());

    if (!data.success) {
      console.error('reCAPTCHA verification failed:', data);
      throw new Error(`reCAPTCHA verification failed: ${data['error-codes']?.join(', ') || 'Unknown error'}`);
    }

    return true;
  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    throw error;
  }
}

/**
 * POST /api/contact: validates the form, verifies reCAPTCHA, sends the e-mail.
 * Reads the variables described by {@link ContactEnv}.
 * @param {ContactApiRequest} req
 * @param {ContactApiResponse} res
 * @returns {Promise<void>}
 */
export default async function handler(req, res) {
  // Every reply is specific to one submission; never cache it.
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ success: false, message: MESSAGES.methodNotAllowed });
    return;
  }

  try {
    // Vercel leaves req.body undefined (or null) for a POST without a body,
    // and a string for text/plain; all of those count as an empty form.
    /** @type {ContactRequestFields} */
    const body = typeof req.body === 'object' && req.body !== null ? req.body : {};
    const result = validate(body);
    if (!result.ok) {
      res.status(400).json({ success: false, message: result.message });
      return;
    }
    const { name, email, message, captchaToken } = result.fields;

    try {
      await verifyRecaptcha(captchaToken);
    } catch (captchaError) {
      console.error('Failed reCAPTCHA verification:', captchaError);
      res.status(400).json({ success: false, message: MESSAGES.captchaFailed });
      return;
    }

    // Configure email transport
    const port = parseInt(process.env.EMAIL_PORT || '587', 10);
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: port,
      secure: port === 465, // true only for port 465
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      // Set timeout options to prevent hanging
      connectionTimeout: 5000, // 5 seconds
      greetingTimeout: 5000,   // 5 seconds
      socketTimeout: 5000      // 5 seconds
    });

    // Email content
    const mailOptions = {
      from: process.env.EMAIL_FROM || `"Contact Form" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO || process.env.EMAIL_USER,
      // "Reply" in the mail client answers the visitor directly. Both values
      // passed validation, and nodemailer encodes the name for the header.
      replyTo: { name, address: email },
      subject: `Nová správa z webstránky od ${name}`,
      text: `
Meno: ${name}
Email: ${email}

Správa:
${message}
      `,
      html: `
<div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
  <h2 style="color: #725692;">Nová správa z webstránky Plameniaky.sk</h2>
  <p><strong>Od:</strong> ${escapeHtml(name)}</p>
  <p><strong>Email:</strong> ${escapeHtml(email)}</p>
  <div style="margin-top: 20px; padding: 15px; background-color: #f9f9f9; border-left: 4px solid #725692;">
    <p><strong>Správa:</strong></p>
    <p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>
  </div>
</div>
      `,
    };

    try {
      // Send email with timeout
      await withTimeout(
        transporter.sendMail(mailOptions),
        7000 // 7 second timeout for email sending
      );

      console.log('Email sent successfully');
      res.status(200).json({ success: true, message: MESSAGES.sent });
    } catch (emailError) {
      console.error('Error sending email:', emailError);
      res.status(500).json({ success: false, message: MESSAGES.sendFailed });
    }
  } catch (error) {
    console.error('Unexpected error in contact API:', error);
    res.status(500).json({ success: false, message: MESSAGES.serverError });
  }
}
