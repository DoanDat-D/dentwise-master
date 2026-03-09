// Email configuration constants
// These values can be overridden via environment variables

export const CONTACT_EMAIL = process.env.CONTACT_EMAIL || process.env.RESEND_REPLY_TO_EMAIL || "support@dentwise.com";
export const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "DentWise <onboarding@resend.dev>";
export const REPLY_TO_EMAIL = process.env.RESEND_REPLY_TO_EMAIL || CONTACT_EMAIL;

