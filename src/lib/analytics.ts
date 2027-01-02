import type { PostHogConfig } from 'posthog-js';

/**
 * PostHog web analytics for workingdevshero.com.
 *
 * Events go to the Working Dev's Hero PostHog project, which this site
 * shares with wdh.sh; each product (Automate It, Chart Splat, Hey Bible) has
 * its own project. Each site registers a `product` super property, so
 * dashboards can tell the two sites apart (or filter on `$host`). The project
 * key is a public, write-only token and is meant to ship in the page source.
 *
 * Autocapture is off, so beyond pageviews PostHog only hears the events named
 * below. They follow Automate It's convention: snake_case, the thing first and
 * a past-tense verb after it (`task_created`, `signed_up`).
 */
export const POSTHOG_KEY = 'phc_vU8JQSV7UJ72tpWn7r65EADrMXguZYzTAif9rqAC8GZx';

/** US Cloud ingest endpoint. The site is static assets only, so no proxy. */
export const POSTHOG_HOST = 'https://us.i.posthog.com';

/** Where toolbar and dashboard links point. */
export const POSTHOG_UI_HOST = 'https://us.posthog.com';

/** Super property that tells the project which site sent the event. */
export const PRODUCT = 'workingdevshero';

export const posthogConfig = {
  api_host: POSTHOG_HOST,
  ui_host: POSTHOG_UI_HOST,
  // PostHog's 2025-05-24 defaults: pageviews on history changes, profiles only
  // for identified users, and the other current best-practice flags.
  defaults: '2025-05-24',
  // No cookies: everything lives in localStorage, so no consent banner.
  persistence: 'localStorage',
  // Anonymous visitors never get a person profile.
  person_profiles: 'identified_only',
  // Pageviews and explicit events only; no click/form autocapture.
  autocapture: false,
  capture_pageleave: true,
  disable_session_recording: true,
} satisfies Partial<PostHogConfig>;

/**
 * The one address that serves the live site. www redirects here, and the
 * workers.dev address is a preview, so neither counts.
 */
export const LIVE_ORIGIN = 'https://workingdevshero.com';

/**
 * localStorage key that turns analytics on for a local copy. Set to `console`,
 * events are written to the browser console. See docs/VERIFY.md.
 */
export const TEST_SWITCH = 'analytics';

/** Stands in for the project key when testing, so the real one is never used off the live site. */
export const TEST_KEY = 'phc_local_console_only';

const LOCAL_ORIGIN = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/;

/** Where events go: the real project (`live`), the browser console (`console`), or nowhere (`off`). */
export type AnalyticsMode = 'live' | 'console' | 'off';

/** The slice of `window` that decides the mode. Injected for tests. */
export interface AnalyticsPage {
  location: { origin: string };
  localStorage: { getItem(key: string): string | null };
}

/**
 * Goes by the page's address, not the build: previews and local copies serve
 * the same production build as the live site. The switch is only read on a
 * loopback address, so no deployed copy can be switched on.
 */
export function analyticsMode(page: AnalyticsPage): AnalyticsMode {
  const { origin } = page.location;
  if (origin === LIVE_ORIGIN) return 'live';
  if (!LOCAL_ORIGIN.test(origin)) return 'off';
  try {
    return page.localStorage.getItem(TEST_SWITCH) === 'console' ? 'console' : 'off';
  } catch {
    // Storage is blocked, so the switch can't have been set.
    return 'off';
  }
}

/**
 * The live config with its network side removed: each event is logged where it
 * would have been sent, then dropped. The hosts are the page's own, so nothing
 * here names posthog.com.
 */
export function consoleConfig(origin: string, log: (line: string) => void = console.info): Partial<PostHogConfig> {
  return {
    ...posthogConfig,
    api_host: origin,
    ui_host: origin,
    advanced_disable_flags: true,
    disable_external_dependency_loading: true,
    // PostHog drops events from headless browsers, which are what usually test a local copy.
    opt_out_useragent_filter: true,
    before_send: (event) => {
      if (event) log(`[analytics] ${event.event} ${JSON.stringify(event.properties)}`);
      return null;
    },
  };
}

/** The slice of the posthog-js client that init needs. Injected for tests. */
export interface AnalyticsClient {
  __loaded?: boolean;
  init(token: string, config: Partial<PostHogConfig>): unknown;
  register(properties: Record<string, string>): void;
}

/**
 * Initialise PostHog once per page load and tag every event with the product.
 * Returns false when analytics is off for this page, or when the client was
 * already loaded (for example, when a script runs twice in dev with HMR).
 */
export function initAnalytics(client: AnalyticsClient, page: AnalyticsPage): boolean {
  if (client.__loaded) return false;
  const mode = analyticsMode(page);
  if (mode === 'off') return false;
  if (mode === 'live') client.init(POSTHOG_KEY, posthogConfig);
  else client.init(TEST_KEY, consoleConfig(page.location.origin));
  client.register({ product: PRODUCT });
  return true;
}

/** The contact form was sent. `service` is the service the visitor picked, or `unspecified`. */
export const CONTACT_SUBMITTED = 'contact_submitted';

/**
 * The contact form could not be sent from the page. `status` is the HTTP status
 * Formspree answered with, or `network` when the request never got there.
 */
export const CONTACT_SUBMIT_FAILED = 'contact_submit_failed';

/** A link to the contact page was clicked. `location` says where on the page; `label` is the link text. */
export const CONTACT_CTA_CLICKED = 'contact_cta_clicked';

/** A link to automate.it.com was clicked. Same properties, plus the `href` it leads to. */
export const AUTOMATE_IT_LINK_CLICKED = 'automate_it_link_clicked';

/** The slice of the posthog-js client that sends events. Injected for tests. */
export interface CaptureClient {
  capture(event: string, properties?: Record<string, string>, options?: { send_instantly?: boolean }): unknown;
}

/**
 * A client that sends only once `initAnalytics` has started it, and is silent
 * otherwise. posthog-js itself logs an error when it is used before init.
 */
export function whenStarted(client: CaptureClient & { __loaded?: boolean }): CaptureClient {
  return {
    capture: (...args) => (client.__loaded ? client.capture(...args) : undefined),
  };
}

export type TrackedLink = 'contact' | 'automate-it';

/**
 * Which tracked destination a link leads to, if any. `pageUrl` is the page the
 * link is on; a link to the contact page from the contact page is not a call to action.
 */
export function trackedLink(href: string, pageUrl: string): TrackedLink | null {
  let url: URL;
  let page: URL;
  try {
    page = new URL(pageUrl);
    url = new URL(href, page);
  } catch {
    return null;
  }
  if (url.hostname === 'automate.it.com' || url.hostname.endsWith('.automate.it.com')) return 'automate-it';
  const isContact = (pathname: string) => /^\/contact\/?$/.test(pathname);
  if (url.origin === page.origin && isContact(url.pathname) && !isContact(page.pathname)) return 'contact';
  return null;
}

/** A clicked link, reduced to what tracking reads from it. An `<a>` element fits. */
export interface ClickedLink {
  href: string;
  textContent: string | null;
  closest(selector: string): { getAttribute(name: string): string | null } | null;
}

/**
 * Where on the page a link sits: the site `header` or `footer`, the page's
 * first section (`hero`), its last (`closing`), or the `body` between them.
 * It is read from the page structure, so new pages need no markup. A
 * `data-cta-location` attribute on the link or an ancestor overrides it.
 */
export function linkLocation(link: ClickedLink): string {
  const named = link.closest('[data-cta-location]')?.getAttribute('data-cta-location');
  if (named) return named;
  if (link.closest('body > header')) return 'header';
  if (link.closest('body > footer')) return 'footer';
  if (link.closest('main > section:first-of-type')) return 'hero';
  if (link.closest('main > section:last-of-type')) return 'closing';
  return 'body';
}

/** Something clicks can be listened for on. `document` fits. */
export interface ClickSource {
  addEventListener(type: 'click', listener: (event: { target: unknown }) => void): void;
}

/**
 * Reports clicks on links to the contact page and to automate.it.com.
 * One listener on the document covers every link, including ones added later.
 */
export function trackLinkClicks(client: CaptureClient, source: ClickSource, pageUrl: () => string): void {
  source.addEventListener('click', (event) => {
    const target = event.target as { closest?(selector: string): ClickedLink | null } | null;
    const link = target?.closest?.('a[href]');
    if (!link) return;
    const destination = trackedLink(link.href, pageUrl());
    if (!destination) return;

    const properties = {
      location: linkLocation(link),
      label: (link.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 80),
    };
    // Sent at once: the click is about to navigate away, and a queued event could be lost.
    const options = { send_instantly: true };
    if (destination === 'contact') client.capture(CONTACT_CTA_CLICKED, properties, options);
    else client.capture(AUTOMATE_IT_LINK_CLICKED, { ...properties, href: link.href }, options);
  });
}
