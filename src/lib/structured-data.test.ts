import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { services } from '../data/services';
import { socialLinks } from '../data/social';
import { SITE_TAGLINE } from '../utils/agentContent';
import { organizationId, organizationNode, organizationRef, serviceListNode, serviceNode } from './structured-data';

const SITE = 'https://workingdevshero.com/';
const ORG_ID = 'https://workingdevshero.com/#organization';

const repoFile = (path: string) => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), 'utf8');

describe('Organization', () => {
  it('has one @id, whatever form the site URL takes', () => {
    expect(organizationId(SITE)).toBe(ORG_ID);
    expect(organizationId('https://workingdevshero.com')).toBe(ORG_ID);
  });

  it('is cited with its name, URL and logo, which a BlogPosting publisher needs', () => {
    expect(organizationRef(SITE)).toEqual({
      '@type': 'Organization',
      '@id': ORG_ID,
      name: "Working Dev's Hero",
      url: 'https://workingdevshero.com/',
      logo: { '@type': 'ImageObject', url: 'https://workingdevshero.com/logo.png' },
    });
  });

  it('is described in full with what we do, where we are and every profile the site links', () => {
    const organization = organizationNode(SITE);

    expect(organization).toMatchObject(organizationRef(SITE));
    expect(organization.description).toBe(SITE_TAGLINE);
    expect(organization.legalName).toBe("Working Dev's Hero LLC");
    expect(organization.email).toBe('hello@workingdevshero.com');
    expect(organization.sameAs).toEqual(socialLinks.map((link) => link.href));
    expect(organization.sameAs).toContain('https://linkedin.com/company/workingdevshero');
  });

  it('gives the city and state, and keeps the street address off the page', () => {
    const organization = organizationNode(SITE);

    expect(organization.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Cranston',
      addressRegion: 'RI',
      addressCountry: 'US',
    });
    expect(JSON.stringify(organization)).not.toMatch(/Gould|36728|82801/);
  });

  it('uses the legal name the terms page states, beside the company address', () => {
    expect(repoFile('src/pages/terms.astro')).toContain("Working Dev's Hero LLC, 30 N Gould St #36728, Sheridan, WY 82801");
  });
});

describe('Service', () => {
  it('names the service, its page and us as the provider', () => {
    const automations = services.find((service) => service.slug === 'automations')!;
    expect(serviceNode(SITE, automations)).toEqual({
      '@type': 'Service',
      '@id': 'https://workingdevshero.com/services/automations/#service',
      name: 'AI Automations',
      description: automations.summary,
      url: 'https://workingdevshero.com/services/automations/',
      provider: organizationRef(SITE),
    });
  });

  it("takes the service page's own description when given one", () => {
    expect(serviceNode(SITE, services[3], 'A longer description.').description).toBe('A longer description.');
  });

  it('lists all four services in site order for /services', () => {
    const list = serviceListNode(SITE) as { '@type': string; itemListElement: { position: number; item: { name: string; provider: { '@id': string } } }[] };

    expect(list['@type']).toBe('ItemList');
    expect(list.itemListElement.map((entry) => [entry.position, entry.item.name])).toEqual([
      [1, 'Full-Stack Development'],
      [2, 'AI Automations'],
      [3, 'Software Factory'],
      [4, 'Consulting'],
    ]);
    for (const entry of list.itemListElement) expect(entry.item.provider['@id']).toBe(ORG_ID);
  });

  // Matched as JSON keys and types: the copy itself may say "reviewed".
  it.each([
    ['prices', /"(?:offers|price|priceRange|priceSpecification)"/],
    ['ratings or reviews', /"(?:aggregateRating|review)"/],
    ['a service area', /"areaServed"/],
    ['FAQs', /"(?:FAQPage|Question)"/],
  ])('claims no %s', (_claim, pattern) => {
    const everything = JSON.stringify([organizationNode(SITE), serviceListNode(SITE)]);
    expect(everything).not.toMatch(pattern);
  });
});

describe('site wiring', () => {
  const layout = repoFile('src/layouts/BaseLayout.astro');

  it('describes the Organization in full on the homepage and About, and cites it by @id elsewhere', () => {
    expect(layout).toContain("const describesOrganization = isHome || /^\\/about\\/?$/.test(Astro.url.pathname);");
    expect(layout).toContain('...(describesOrganization ? [organizationNode(siteURL)] : []),');
    expect(layout).toContain('const publisher = organizationRef(siteURL);');
  });

  it('adds the nodes a page passes to the graph', () => {
    expect(layout).toContain('structuredData?: JsonLdNode[];');
    expect(layout).toContain('...structuredData,');
  });

  it('puts a Service on every service page and the list on /services', () => {
    expect(repoFile('src/layouts/ServicePage.astro')).toContain(
      'structuredData={[serviceNode(Astro.site!.href, service, description)]}',
    );
    expect(repoFile('src/pages/services/index.astro')).toContain('structuredData={[serviceListNode(Astro.site!.href)]}');
  });
});
