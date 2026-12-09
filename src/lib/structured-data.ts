import { services, type Service } from '../data/services';
import { socialLinks } from '../data/social';
import { SITE_NAME, SITE_TAGLINE, absoluteUrl } from '../utils/agentContent';

/**
 * JSON-LD that says who we are and what we sell.
 *
 * The Organization is described in full on the homepage and About. Every other
 * page points at it by `@id`, so crawlers and AI assistants read one company
 * with four services, not a separate nameless publisher per page.
 *
 * Only facts the site already shows go in here: no prices, ratings or service area.
 */
export type JsonLdNode = Record<string, unknown>;

export function organizationId(site: string): string {
  return absoluteUrl(site, '/#organization');
}

/** The Organization as other nodes cite it: enough to stand alone, and the same `@id` everywhere. */
export function organizationRef(site: string): JsonLdNode {
  return {
    '@type': 'Organization',
    '@id': organizationId(site),
    name: SITE_NAME,
    url: absoluteUrl(site, '/'),
    logo: { '@type': 'ImageObject', url: absoluteUrl(site, '/logo.png') },
  };
}

/** The full Organization, for the homepage and About. */
export function organizationNode(site: string): JsonLdNode {
  return {
    ...organizationRef(site),
    // The company name on the terms and privacy pages.
    legalName: `${SITE_NAME} LLC`,
    description: SITE_TAGLINE,
    email: 'hello@workingdevshero.com',
    // City and state only; the street address stays on the terms page.
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Cranston',
      addressRegion: 'RI',
      addressCountry: 'US',
    },
    sameAs: socialLinks.map((link) => link.href),
  };
}

/** A service we sell. A service page passes its own, longer description. */
export function serviceNode(site: string, service: Service, description: string = service.summary): JsonLdNode {
  const url = absoluteUrl(site, service.path);
  return {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: service.name,
    description,
    url,
    provider: organizationRef(site),
  };
}

/** The four services in site order, for /services. */
export function serviceListNode(site: string): JsonLdNode {
  return {
    '@type': 'ItemList',
    '@id': absoluteUrl(site, '/services/#services'),
    name: `${SITE_NAME} Services`,
    itemListElement: services.map((service, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: serviceNode(site, service),
    })),
  };
}
