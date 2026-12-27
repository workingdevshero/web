/**
 * The case studies llms.txt lists, in portfolio order.
 *
 * Names, paths and summaries repeat the cards on /portfolio word for word;
 * case-studies.test.ts fails if the two drift apart.
 */
export interface CaseStudy {
  name: string;
  /** Canonical path, with the trailing slash the built site serves. */
  path: string;
  summary: string;
}

export const caseStudies: readonly CaseStudy[] = [
  {
    name: 'Automate It',
    path: '/portfolio/automate-it/',
    summary: 'Your social calendar, on autopilot. No slop allowed. AI agents draft on-brand content, you approve with a swipe, and the same engine runs our client automations.',
  },
  {
    name: 'Software Factory',
    path: '/portfolio/factory/',
    summary: 'A fleet of AI agents turns GitHub issues into reviewed pull requests, verified in a browser, on a phone, in an emulator, or on a desktop. Supermog is our instance: we build client apps with it, and we set up software factories for clients under an Enterprise agreement.',
  },
  {
    name: 'Olympia Fitness',
    path: '/portfolio/olympia-fitness/',
    summary: 'A performance tracking application for CSCS trainers to administer tests, track athlete progress, and share results with parents.',
  },
  {
    name: 'Hey Bible',
    path: '/portfolio/hey-bible/',
    summary: 'An AI-powered Bible companion. Find a verse, ask about it, and turn it into art to share.',
  },
  {
    name: 'WDH.sh',
    path: '/portfolio/wdh-sh/',
    summary: 'An x402 shell toolkit: five pay-per-call CLI tools an AI agent can discover and use with a single funded wallet. No accounts, no API keys.',
  },
  {
    name: 'Markydowny',
    path: '/portfolio/markydowny/',
    summary: 'A markdown viewer and editor for the web and macOS. Watch Claude edit your docs live, edit them formatted or as raw markdown, and open them as native tabs on macOS.',
  },
  {
    name: 'WDH BTC',
    path: '/portfolio/wdh-btc/',
    summary: 'A Bitcoin cold wallet lookup for iPhone. Paste an address or scan its QR code to see the balance, without connecting the wallet.',
  },
  {
    name: 'Chart Splat',
    path: '/portfolio/chartsplat/',
    summary: 'A serverless Chart.js API that converts JSON data into beautiful PNG charts in milliseconds.',
  },
  {
    name: 'MCP Servers for Revit',
    path: '/portfolio/mcp-servers-for-revit/',
    summary: 'Enhanced an open-source project connecting AI assistants to Revit, enabling natural language building design for smart fire suppression prototyping.',
  },
];
