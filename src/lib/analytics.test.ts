import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import {
  AUTOMATE_IT_LINK_CLICKED,
  CONTACT_CTA_CLICKED,
  CONTACT_SUBMITTED,
  CONTACT_SUBMIT_FAILED,
  LIVE_ORIGIN,
  POSTHOG_HOST,
  POSTHOG_KEY,
  POSTHOG_UI_HOST,
  PRODUCT,
  TEST_KEY,
  analyticsMode,
  consoleConfig,
  initAnalytics,
  linkLocation,
  posthogConfig,
  trackLinkClicks,
  trackedLink,
  whenStarted,
  type ClickedLink,
} from './analytics';

const repoFile = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

describe('PostHog configuration', () => {
  it('uses the Working Dev\'s Hero project on US Cloud', () => {
    expect(POSTHOG_KEY).toBe('phc_vU8JQSV7UJ72tpWn7r65EADrMXguZYzTAif9rqAC8GZx');
  });

  it('no longer sends to the old shared Default project', () => {
    expect(POSTHOG_KEY).not.toBe('phc_zJPF68yYJU8yJnwvBG9dss3CuvZN2NbBU4cr7W5qNYKU');
  });

  it('talks to US Cloud', () => {
    expect(POSTHOG_HOST).toBe('https://us.i.posthog.com');
    expect(POSTHOG_UI_HOST).toBe('https://us.posthog.com');
    expect(posthogConfig.api_host).toBe(POSTHOG_HOST);
    expect(posthogConfig.ui_host).toBe(POSTHOG_UI_HOST);
  });

  it('tags this site as the workingdevshero product', () => {
    expect(PRODUCT).toBe('workingdevshero');
  });

  it('runs without cookies, autocapture, or session recording', () => {
    expect(posthogConfig.defaults).toBe('2025-05-24');
    expect(posthogConfig.persistence).toBe('localStorage');
    expect(posthogConfig.person_profiles).toBe('identified_only');
    expect(posthogConfig.autocapture).toBe(false);
    expect(posthogConfig.capture_pageleave).toBe(true);
    expect(posthogConfig.disable_session_recording).toBe(true);
  });
});

/** A page at `origin`, with the test switch set to `value`. */
const pageAt = (origin: string, value: string | null = null) => ({
  location: { origin },
  localStorage: { getItem: (key: string) => (key === 'analytics' ? value : null) },
});

const LOCAL = ['http://127.0.0.1:20990', 'http://localhost:4321', 'http://[::1]:8787'];
const DEPLOYED_ELSEWHERE = [
  'https://workingdevshero.com:8787',
  'http://workingdevshero.com:8787',
  'http://workingdevshero.com',
  'https://www.workingdevshero.com',
  'https://web.workingdevshero.workers.dev',
  'https://localhost.example.com',
  'https://127.0.0.1.example.com',
  'null',
];

describe('analyticsMode', () => {
  it('is live on the live site, whatever the switch says', () => {
    expect(analyticsMode(pageAt('https://workingdevshero.com'))).toBe('live');
    expect(analyticsMode(pageAt('https://workingdevshero.com', 'console'))).toBe('live');
  });

  it.each([...LOCAL, ...DEPLOYED_ELSEWHERE])('is off on %s', (origin) => {
    expect(analyticsMode(pageAt(origin))).toBe('off');
  });

  it.each(LOCAL)('can be switched to the console on %s', (origin) => {
    expect(analyticsMode(pageAt(origin, 'console'))).toBe('console');
    expect(analyticsMode(pageAt(origin, 'live'))).toBe('off');
  });

  it.each(DEPLOYED_ELSEWHERE)('cannot be switched on at %s', (origin) => {
    expect(analyticsMode(pageAt(origin, 'console'))).toBe('off');
  });

  it('is off on a local copy when storage is blocked', () => {
    const page = {
      location: { origin: LOCAL[0] },
      get localStorage(): Storage {
        throw new Error('SecurityError');
      },
    };
    expect(analyticsMode(page)).toBe('off');
  });
});

describe('initAnalytics', () => {
  const live = pageAt(LIVE_ORIGIN);

  it('initialises the client with the key and config, then registers the product', () => {
    const client = { init: vi.fn(), register: vi.fn() };

    expect(initAnalytics(client, live)).toBe(true);

    expect(client.init).toHaveBeenCalledWith(POSTHOG_KEY, posthogConfig);
    expect(client.register).toHaveBeenCalledWith({ product: PRODUCT });
    expect(client.init.mock.invocationCallOrder[0]).toBeLessThan(client.register.mock.invocationCallOrder[0]);
  });

  it('does nothing when the client is already loaded', () => {
    const client = { __loaded: true, init: vi.fn(), register: vi.fn() };

    expect(initAnalytics(client, live)).toBe(false);

    expect(client.init).not.toHaveBeenCalled();
    expect(client.register).not.toHaveBeenCalled();
  });

  it.each([...LOCAL, ...DEPLOYED_ELSEWHERE])('never starts the client on %s', (origin) => {
    const client = { init: vi.fn(), register: vi.fn() };

    expect(initAnalytics(client, pageAt(origin))).toBe(false);

    expect(client.init).not.toHaveBeenCalled();
    expect(client.register).not.toHaveBeenCalled();
  });

  it('starts a switched-on local copy without the real key or any posthog.com address', () => {
    const client = { init: vi.fn(), register: vi.fn() };

    expect(initAnalytics(client, pageAt(LOCAL[0], 'console'))).toBe(true);

    const [key, config] = client.init.mock.calls[0];
    expect(key).toBe(TEST_KEY);
    expect(key).not.toBe(POSTHOG_KEY);
    expect(config.api_host).toBe(LOCAL[0]);
    expect(JSON.stringify(config)).not.toContain('posthog.com');
    expect(client.register).toHaveBeenCalledWith({ product: PRODUCT });
  });
});

describe('consoleConfig', () => {
  it('logs each event and drops it, so the client sends nothing', () => {
    const log = vi.fn();
    const beforeSend = consoleConfig(LOCAL[0], log).before_send as (event: unknown) => unknown;

    expect(beforeSend({ uuid: '1', event: 'contact_submitted', properties: { service: 'factory' } })).toBeNull();

    expect(log).toHaveBeenCalledExactlyOnceWith('[analytics] contact_submitted {"service":"factory"}');
  });
});

describe('whenStarted', () => {
  it('passes events on, arguments and all, once the client has started', () => {
    const client = { __loaded: false, capture: vi.fn() };
    const guarded = whenStarted(client);

    guarded.capture('early');
    expect(client.capture).not.toHaveBeenCalled();

    client.__loaded = true;
    guarded.capture('contact_submitted', { service: 'factory' }, { send_instantly: true });
    expect(client.capture).toHaveBeenCalledExactlyOnceWith('contact_submitted', { service: 'factory' }, { send_instantly: true });
  });
});

describe('event names', () => {
  it("follow Automate It's convention: snake_case, the thing first, then what happened to it", () => {
    expect(CONTACT_SUBMITTED).toBe('contact_submitted');
    expect(CONTACT_SUBMIT_FAILED).toBe('contact_submit_failed');
    expect(CONTACT_CTA_CLICKED).toBe('contact_cta_clicked');
    expect(AUTOMATE_IT_LINK_CLICKED).toBe('automate_it_link_clicked');
  });
});

describe('trackedLink', () => {
  const page = 'https://workingdevshero.com/services/automations/';

  it.each(['/contact', '/contact/', 'https://workingdevshero.com/contact', '/contact?service=factory', '/contact#form'])(
    'counts %s as a call to action',
    (href) => {
      expect(trackedLink(href, page)).toBe('contact');
    },
  );

  it.each(['https://automate.it.com', 'https://automate.it.com/sign-up?ref=wdh', 'https://docs.automate.it.com/guides'])(
    'counts %s as an Automate It link',
    (href) => {
      expect(trackedLink(href, page)).toBe('automate-it');
    },
  );

  it.each([
    '/services',
    '/contact-us',
    '/blog/contact',
    'mailto:hello@workingdevshero.com',
    'https://example.com/contact',
    'https://notautomate.it.com',
    'https://automate.it.com.example.com',
    'https://github.com/workingdevshero',
  ])('ignores %s', (href) => {
    expect(trackedLink(href, page)).toBeNull();
  });

  it('ignores links to the contact page from the contact page itself', () => {
    expect(trackedLink('/contact', 'https://workingdevshero.com/contact/')).toBeNull();
    expect(trackedLink('/contact', 'https://workingdevshero.com/contact')).toBeNull();
  });

  it('ignores a link it cannot parse', () => {
    expect(trackedLink('https://', page)).toBeNull();
    expect(trackedLink('/contact', 'not a url')).toBeNull();
  });
});

/** A link that sits inside whatever the given selectors match, as `closest` would find on the page. */
function linkIn(matches: Record<string, string | null>, href = 'https://workingdevshero.com/contact', text = 'Talk to Us'): ClickedLink {
  return {
    href,
    textContent: text,
    closest: (selector) => (selector in matches ? { getAttribute: () => matches[selector] } : null),
  };
}

describe('linkLocation', () => {
  it.each([
    ['header', 'body > header'],
    ['footer', 'body > footer'],
    ['hero', 'main > section:first-of-type'],
    ['closing', 'main > section:last-of-type'],
  ])('is %s for a link inside %s', (location, selector) => {
    expect(linkLocation(linkIn({ [selector]: null }))).toBe(location);
  });

  it('is body anywhere else', () => {
    expect(linkLocation(linkIn({}))).toBe('body');
  });

  it('is hero on a page whose only section is both first and last', () => {
    expect(linkLocation(linkIn({ 'main > section:first-of-type': null, 'main > section:last-of-type': null }))).toBe('hero');
  });

  it('is whatever data-cta-location says, when the markup names it', () => {
    expect(linkLocation(linkIn({ '[data-cta-location]': 'pricing-table', 'body > footer': null }))).toBe('pricing-table');
  });
});

describe('trackLinkClicks', () => {
  /** Wires the tracker to a fake document and returns a way to click things in it. */
  function setup(pageUrl = 'https://workingdevshero.com/services/factory/') {
    const client = { capture: vi.fn() };
    let listener: ((event: { target: unknown }) => void) | undefined;
    trackLinkClicks(client, { addEventListener: (_type, handler) => (listener = handler) }, () => pageUrl);
    /** Clicks an element whose nearest link is `link` (or that is inside no link at all). */
    const click = (link: ClickedLink | null) => listener!({ target: { closest: (selector: string) => (selector === 'a[href]' ? link : null) } });
    return { client, click };
  }

  it('reports a click on a contact link with where it was and what it said, sent before the page unloads', () => {
    const { client, click } = setup();

    click(linkIn({ 'main > section:last-of-type': null }, 'https://workingdevshero.com/contact', '\n      Contact   Us\n    '));

    expect(client.capture).toHaveBeenCalledExactlyOnceWith(
      'contact_cta_clicked',
      { location: 'closing', label: 'Contact Us' },
      { send_instantly: true },
    );
  });

  it('reports a click on an Automate It link with the address it leads to', () => {
    const { client, click } = setup('https://workingdevshero.com/');

    click(linkIn({}, 'https://automate.it.com/?utm_source=wdh', 'Try Automate It'));

    expect(client.capture).toHaveBeenCalledExactlyOnceWith(
      'automate_it_link_clicked',
      { location: 'body', label: 'Try Automate It', href: 'https://automate.it.com/?utm_source=wdh' },
      { send_instantly: true },
    );
  });

  it('keeps a long label to 80 characters', () => {
    const { client, click } = setup();

    click(linkIn({}, 'https://workingdevshero.com/contact', 'x'.repeat(200)));

    expect(client.capture.mock.calls[0][1].label).toHaveLength(80);
  });

  it('stays quiet for other links, for clicks outside any link, and on the contact page', () => {
    const { client, click } = setup();
    click(linkIn({}, 'https://workingdevshero.com/portfolio'));
    click(null);
    expect(client.capture).not.toHaveBeenCalled();

    const contactPage = setup('https://workingdevshero.com/contact/');
    contactPage.click(linkIn({ 'body > header': null }, 'https://workingdevshero.com/contact'));
    expect(contactPage.client.capture).not.toHaveBeenCalled();
  });

  it('ignores a click whose target is not an element', () => {
    const client = { capture: vi.fn() };
    let listener: ((event: { target: unknown }) => void) | undefined;
    trackLinkClicks(client, { addEventListener: (_type, handler) => (listener = handler) }, () => 'https://workingdevshero.com/');

    listener!({ target: null });
    listener!({ target: {} });

    expect(client.capture).not.toHaveBeenCalled();
  });
});

describe('site wiring', () => {
  it('loads analytics from the base layout so every page is tracked', () => {
    const layout = readFileSync(repoFile('src/layouts/BaseLayout.astro'), 'utf8');
    expect(layout).toContain("from 'posthog-js'");
    expect(layout).toContain("from '@/lib/analytics'");
    expect(layout).toContain('initAnalytics(posthog, window)');
  });

  it('listens for link clicks on every page, once', () => {
    const layout = readFileSync(repoFile('src/layouts/BaseLayout.astro'), 'utf8');
    expect(layout).toContain('if (initAnalytics(posthog, window)) trackLinkClicks(posthog, document, () => location.href);');
  });

  it('gives every page the header, main and footer that link locations are read from', () => {
    const layout = readFileSync(repoFile('src/layouts/BaseLayout.astro'), 'utf8');
    expect(layout).toMatch(/<body[^>]*>\s*\{chrome === 'full' && <Header \/>\}\s*<main[^>]*>\s*<slot \/>\s*<\/main>\s*\{chrome === 'full' && <Footer \/>\}\s*<\/body>/);
    expect(readFileSync(repoFile('src/components/layout/Header.astro'), 'utf8')).toMatch(/^---[\s\S]*?---\s*<header/);
    expect(readFileSync(repoFile('src/components/layout/Footer.astro'), 'utf8')).toMatch(/^---[\s\S]*?---\s*<footer/);
  });

  it('declares posthog-js as a runtime dependency', () => {
    const pkg = JSON.parse(readFileSync(repoFile('package.json'), 'utf8'));
    expect(pkg.dependencies['posthog-js']).toMatch(/^\^?\d+\.\d+\.\d+$/);
  });
});
