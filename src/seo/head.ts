import type { HtmlTagDescriptor } from 'vite'
import { features } from '../data/features'
import { latestRelease } from '../data/releases'
import { site, webMcpOriginTrialToken } from '../data/site'

/** schema.org data: who publishes the software, and the software. */
export function jsonLd() {
  const organization = `${site.url}/#organization`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organization,
        name: site.name,
        url: `${site.url}/`,
        // Not the SVG: it is white, and search engines show logos on white.
        logo: `${site.url}/apple-touch-icon.png`,
        sameAs: [site.repo, site.npm, site.crate, site.glama, site.discord],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${site.url}/#software`,
        name: site.product,
        alternateName: 'Browser Control MCP',
        description: site.description,
        url: `${site.url}/`,
        image: `${site.url}/og-image.png`,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'macOS, Linux, Windows',
        softwareVersion: latestRelease.version,
        dateModified: latestRelease.date,
        releaseNotes: latestRelease.url,
        downloadUrl: site.releases,
        license: 'https://opensource.org/license/mit',
        featureList: features.map((feature) => feature.title),
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: { '@id': organization },
        publisher: { '@id': organization },
      },
    ],
  }
}

/** The tags of <head> that depend on data; vite.config.ts injects them. */
export function headTags(): HtmlTagDescriptor[] {
  const tags: HtmlTagDescriptor[] = [
    {
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      // A "<" would let a string close the script element.
      children: JSON.stringify(jsonLd()).replaceAll('<', '\\u003c'),
      injectTo: 'head',
    },
  ]
  if (webMcpOriginTrialToken) {
    tags.push({
      tag: 'meta',
      attrs: { 'http-equiv': 'origin-trial', content: webMcpOriginTrialToken },
      injectTo: 'head-prepend',
    })
  }
  return tags
}
