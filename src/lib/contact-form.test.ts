import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { whenStarted } from './analytics';
import { sendContactForm, submitContactForm, type ContactFormView } from './contact-form';

// Every request in this file goes to a stub. Nothing here may reach Formspree: a real post emails us.
const ACTION = 'https://formspree.io/f/mbdjoppd';

const contactPage = readFileSync(fileURLToPath(new URL('../pages/contact.astro', import.meta.url)), 'utf8');

function formData(fields: Record<string, string> = {}): FormData {
  const data = new FormData();
  const all = { name: 'Ada', email: 'ada@example.com', company: '', service: 'factory', message: 'Hello', ...fields };
  for (const [key, value] of Object.entries(all)) data.set(key, value);
  return data;
}

/** A stand-in for the page: records what the form was told to do, in order. */
function makeView(data = formData()) {
  const calls: string[] = [];
  const view: ContactFormView = {
    action: ACTION,
    data: () => data,
    setSending: (sending) => calls.push(`sending:${sending}`),
    showConfirmation: () => calls.push('confirmation'),
    showError: () => calls.push('error'),
    submitNatively: () => calls.push('native'),
  };
  return { view, calls };
}

const answers = (status: number) => vi.fn(async () => ({ ok: status >= 200 && status < 300, status }));
const offline = () => vi.fn(async () => Promise.reject(new TypeError('Failed to fetch')));

describe('sendContactForm', () => {
  it('posts the fields to Formspree and asks for JSON, so it answers instead of redirecting', async () => {
    const fetchFn = answers(200);
    const body = formData();

    expect(await sendContactForm(ACTION, body, fetchFn)).toEqual({ sent: true });

    expect(fetchFn).toHaveBeenCalledExactlyOnceWith(ACTION, { method: 'POST', body, headers: { Accept: 'application/json' } });
  });

  it('reports the status when Formspree refuses the message', async () => {
    expect(await sendContactForm(ACTION, formData(), answers(422))).toEqual({ sent: false, status: 422 });
  });

  it('reports a network failure when the request never arrives', async () => {
    expect(await sendContactForm(ACTION, formData(), offline())).toEqual({ sent: false, status: 'network' });
  });
});

describe('submitContactForm', () => {
  it('shows the confirmation and counts the lead with the service picked', async () => {
    const { view, calls } = makeView();
    const client = { capture: vi.fn() };

    await submitContactForm(view, client, answers(200));

    expect(calls).toEqual(['sending:true', 'confirmation']);
    expect(client.capture).toHaveBeenCalledExactlyOnceWith('contact_submitted', { service: 'factory' });
  });

  it('counts a lead who picked no service as unspecified', async () => {
    const client = { capture: vi.fn() };

    await submitContactForm(makeView(formData({ service: '' })).view, client, answers(200));

    expect(client.capture).toHaveBeenCalledExactlyOnceWith('contact_submitted', { service: 'unspecified' });
  });

  it('sends PostHog nothing the visitor typed', async () => {
    const client = { capture: vi.fn() };
    const data = formData({ name: 'Ada Lovelace', email: 'ada@example.com', company: 'Analytical Engines', message: 'A private note' });

    await submitContactForm(makeView(data).view, client, answers(200));

    expect(JSON.stringify(client.capture.mock.calls)).not.toMatch(/Ada|example\.com|Analytical|private/);
  });

  it('keeps the form and shows the email address when the request never arrives', async () => {
    const { view, calls } = makeView();
    const client = { capture: vi.fn() };

    await submitContactForm(view, client, offline());

    expect(calls).toEqual(['sending:true', 'sending:false', 'error']);
    expect(client.capture).toHaveBeenCalledExactlyOnceWith('contact_submit_failed', { status: 'network' }, { send_instantly: true });
  });

  it.each([403, 422, 429, 500])('posts the form the ordinary way when Formspree answers %i, as it did before this script', async (status) => {
    const { view, calls } = makeView();
    const client = { capture: vi.fn() };

    await submitContactForm(view, client, answers(status));

    // The button is usable again first: coming back from Formspree restores the page as it was left.
    expect(calls).toEqual(['sending:true', 'sending:false', 'native']);
    expect(client.capture).toHaveBeenCalledExactlyOnceWith('contact_submit_failed', { status: String(status) }, { send_instantly: true });
  });
});

describe('with analytics off', () => {
  it.each([
    ['sent', answers(200), ['sending:true', 'confirmation']],
    ['refused', answers(422), ['sending:true', 'sending:false', 'native']],
    ['offline', offline(), ['sending:true', 'sending:false', 'error']],
  ])('behaves the same when the message is %s, and captures nothing', async (_outcome, fetchFn, expected) => {
    const { view, calls } = makeView();
    const client = { __loaded: false, capture: vi.fn() };

    await submitContactForm(view, whenStarted(client), fetchFn);

    expect(fetchFn).toHaveBeenCalledOnce();
    expect(calls).toEqual(expected);
    expect(client.capture).not.toHaveBeenCalled();
  });

  it('is how the contact page sends its events', () => {
    expect(contactPage).toContain('whenStarted(posthog),');
  });
});

describe('contact page', () => {
  it('still posts to Formspree without JavaScript', () => {
    expect(contactPage).toMatch(/<form\s+action="https:\/\/formspree\.io\/f\/mbdjoppd"\s+method="POST"/);
  });

  it('sends the form from the page when JavaScript runs', () => {
    expect(contactPage).toContain("import { submitContactForm } from '@/lib/contact-form';");
    expect(contactPage).toContain('event.preventDefault();');
    expect(contactPage).toContain('submitNatively: () => form.submit(),');
  });

  it('keeps the confirmation and the error out of sight until they apply', () => {
    expect(contactPage).toMatch(/<div[^>]*role="status"[^>]*data-contact-confirmation hidden>/);
    expect(contactPage).toMatch(/<p[^>]*role="alert"[^>]*data-contact-error hidden>/);
  });

  it('brings the confirmation into view, since hiding the form can leave it under the fixed header', () => {
    expect(contactPage).toContain('confirmation.focus({ preventScroll: true });');
    expect(contactPage).toContain("confirmation.scrollIntoView({ block: 'center' });");
  });

  it('says what happens next, in the words the page already uses', () => {
    const confirmation = contactPage.match(/data-contact-confirmation hidden>([\s\S]*?)<\/div>/)?.[1] ?? '';
    expect(confirmation).toContain('Thanks, We Got Your Message');
    expect(confirmation).toContain('We typically respond within 24-48 hours');
  });

  it('gives the email address when a message does not send', () => {
    const error = contactPage.match(/data-contact-error hidden>([\s\S]*?)<\/p>/)?.[1] ?? '';
    expect(error).toContain("Your message didn't send.");
    expect(error).toContain('href="mailto:hello@workingdevshero.com"');
  });
});
