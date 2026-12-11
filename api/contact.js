// @ts-check
// api/contact.js - Optimized Vercel Serverless Function with timeout handling
//
// Stays plain JavaScript on purpose: Vercel serves it as-is. Types are checked
// from the JSDoc below by `tsc -b` (tsconfig.api.json).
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
 * this handler uses. Node stringifies header values when writing them, so a
 * boolean header value is sent as "true".
 * @typedef {object} ContactApiResponse
 * @property {(name: string, value: string | boolean) => unknown} setHeader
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

// Escape user-supplied strings before interpolating into the email HTML body.
// Without this, a submitted message like `<img src=x onerror=...>` would render
// as live HTML in the recipient's inbox.
/**
 * @param {unknown} s
 * @returns {string}
 */
const escapeHtml = (s) =>
  String(s ?? '')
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

// Function to verify reCAPTCHA token
/**
 * Resolves true when Google accepts the token; throws otherwise.
 * @param {unknown} token Client-supplied; only checked for truthiness by the caller.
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
      fetch(`https://www.google.com/recaptcha/api/siteverify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `secret=${secretKey}&response=${token}`,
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
 * @returns {Promise<ContactApiResponse>}
 */
export default async function handler(req, res) {
  // CORS headers for API routes
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With, Content-Type, Accept');

  // Handle OPTIONS method for CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).json({ success: true });
  }

  // Only allow POST requests for actual form submission
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    // Extract form data. Vercel leaves req.body undefined (or null) for a POST
    // without a body; treat that as an empty form so it gets the 400 below
    // instead of a TypeError from destructuring (→ 500).
    /** @type {ContactRequestFields} */
    const body = typeof req.body === 'object' && req.body !== null ? req.body : {};
    const { name, email, message, captchaToken } = body;

    // Basic validation
    if (!name || !email || !message) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required' 
      });
    }

    if (!captchaToken) {
      return res.status(400).json({ 
        success: false, 
        message: 'reCAPTCHA verification required' 
      });
    }

    // Verify reCAPTCHA token
    try {
      await verifyRecaptcha(captchaToken);
    } catch (captchaError) {
      console.error('Failed reCAPTCHA verification:', captchaError);
      return res.status(400).json({ 
        success: false, 
        message: 'Failed to verify reCAPTCHA. Please try again.' 
      });
    }

    // Configure email transport
    const port = parseInt(process.env.EMAIL_PORT || '587');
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
      return res.status(200).json({ 
        success: true, 
        message: 'Email sent successfully' 
      });
    } catch (emailError) {
      console.error('Error sending email:', emailError);
      
      // Return a simplified error response
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to send email. Please try again later.'
      });
    }
  } catch (error) {
    console.error('Unexpected error in contact API:', error);
    
    // Return a generic error
    return res.status(500).json({ 
      success: false, 
      message: 'A server error occurred. Please try again later.'
    });
  }
}