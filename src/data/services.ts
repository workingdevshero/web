/**
 * The services we sell, in the order the site lists them.
 *
 * This is the one place a service's name, URL, icon and one-line summary are
 * written down. The home page, the footer, /services, the contact form,
 * llms.txt and the JSON-LD all read it, so they cannot describe different lineups.
 */
export interface Service {
  /** URL segment under /services/, and the value the contact form sends. */
  slug: string;
  name: string;
  /** Canonical path, with the trailing slash the built site serves. */
  path: string;
  icon: string;
  /** One line, shown on the home page and in llms.txt. */
  summary: string;
}

export const services = [
  {
    slug: 'automations',
    name: 'AI Automations',
    path: '/services/automations/',
    icon: '🤖',
    summary: 'AI agents run the jobs your team repeats, from a daily social media post to a custom data pipeline. You approve the result before it goes out.',
  },
  {
    slug: 'full-stack',
    name: 'Full-Stack Development',
    path: '/services/full-stack/',
    icon: '⚡',
    summary: 'End-to-end web, mobile, and desktop application development for your business and your customers.',
  },
  {
    slug: 'factory',
    name: 'Software Factory',
    path: '/services/factory/',
    icon: '🏭',
    summary: 'AI agents that turn your GitHub issues into reviewed, verified pull requests, on your own hardware.',
  },
  {
    slug: 'consulting',
    name: 'Consulting',
    path: '/services/consulting/',
    icon: '🎯',
    summary: 'Find out where AI fits in your business, what to build, and what to buy off the shelf.',
  },
] as const satisfies readonly Service[];

export type ServiceSlug = (typeof services)[number]['slug'];

/** The service whose page is served at this pathname, with or without the trailing slash. */
export function serviceForPath(pathname: string): (typeof services)[number] | undefined {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return services.find((service) => service.path === path);
}
