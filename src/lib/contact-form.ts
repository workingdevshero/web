import { CONTACT_SUBMITTED, CONTACT_SUBMIT_FAILED, type CaptureClient } from './analytics';

/**
 * Sends the contact form from the page, so the visitor sees our own
 * confirmation and PostHog can count the lead. Without JavaScript the form
 * still posts straight to Formspree, as it always has.
 *
 * Three outcomes:
 * - Formspree accepts it: show the confirmation and capture `contact_submitted`.
 * - Formspree answers but refuses it (a validation error, or a challenge it
 *   can only show on its own page): post the form the ordinary way, so the
 *   visitor lands on Formspree exactly as they did before this script existed.
 * - The request never arrives: keep what they typed and show the email address.
 */
export type SendResult = { sent: true } | { sent: false; status: number | 'network' };

type Fetch = (url: string, init: { method: 'POST'; body: FormData; headers: Record<string, string> }) => Promise<{ ok: boolean; status: number }>;

export async function sendContactForm(action: string, body: FormData, fetchFn: Fetch = fetch): Promise<SendResult> {
  try {
    // Formspree answers with JSON instead of a redirect when asked for it.
    const response = await fetchFn(action, { method: 'POST', body, headers: { Accept: 'application/json' } });
    return response.ok ? { sent: true } : { sent: false, status: response.status };
  } catch {
    return { sent: false, status: 'network' };
  }
}

/** What submitting needs from the page. contact.astro builds it from the real form. */
export interface ContactFormView {
  /** The form's Formspree endpoint. */
  action: string;
  data(): FormData;
  /** Disables the button while the request is out, and clears any earlier error. */
  setSending(sending: boolean): void;
  showConfirmation(): void;
  showError(): void;
  /** Posts the form the ordinary way, leaving the page for Formspree. */
  submitNatively(): void;
}

export async function submitContactForm(view: ContactFormView, client: CaptureClient, fetchFn?: Fetch): Promise<void> {
  view.setSending(true);
  const data = view.data();
  const result = await sendContactForm(view.action, data, fetchFn);

  if (result.sent) {
    // Only the service goes to PostHog; the name, email and message never do.
    const service = data.get('service');
    client.capture(CONTACT_SUBMITTED, { service: typeof service === 'string' && service ? service : 'unspecified' });
    view.showConfirmation();
    return;
  }

  client.capture(CONTACT_SUBMIT_FAILED, { status: String(result.status) }, { send_instantly: true });
  // Re-enabled before leaving too: a visitor who comes back from Formspree gets this page as they left it.
  view.setSending(false);
  if (result.status === 'network') view.showError();
  else view.submitNatively();
}
