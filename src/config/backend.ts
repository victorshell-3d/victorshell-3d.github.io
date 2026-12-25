/**
 * Temporary startup flag: set to `true` when ready to re-enable
 * Laravel API auth, dashboard, billing, and form POST endpoints.
 */
export const BACKEND_ENABLED = false;

export const SUPPORT_EMAIL = 'support@victorshell.com';

/**
 * Deployed Google Apps Script Web App URL receiving form submissions
 * into Google Sheets (+ instant email notification).
 */
export const GOOGLE_SHEET_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbx81R31KXNp53ZstqijFXSZiXheosHae6XoVastkI4JALyKvFScKTRFyC99a8NZQveclQ/exec';

export interface SheetInquiryPayload {
  type: 'Contact' | 'Sales' | 'Partner' | 'Pilot' | 'Demo';
  name?: string;
  email?: string;
  org?: string;
  url?: string;
  category?: string;
  traffic?: string;
  message?: string;
}

export async function submitToGoogleSheet(payload: SheetInquiryPayload): Promise<boolean> {
  try {
    await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        // Simple content-type avoids CORS preflight OPTIONS requests on Google Apps Script
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
    return true;
  } catch {
    return false;
  }
}

export function openInquiryEmail(subject: string, fields: Record<string, string>): void {
  const lines = Object.entries(fields)
    .filter(([, value]) => value && value.trim().length > 0)
    .map(([label, value]) => `${label}: ${value.trim()}`);
  const body = lines.join('\n');
  const mailtoUrl = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailtoUrl;
}
