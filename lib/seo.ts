import type { Metadata } from 'next'

import type {
  StorefrontProduct,
} from './storefront-catalog-schema'
import type { StorefrontSettings } from './storefront-catalog'

export const SITE_URL = 'https://www.thesourdoughbakers.com'
export const SITE_NAME = 'The SourDough Bakery'
export const DEFAULT_DESCRIPTION =
  'Explore artisan sourdough, gluten-free bakes, and small-batch bakery favourites from The SourDough Bakery in Kampala, Uganda.'
export const DEFAULT_SOCIAL_IMAGE = '/posters/05-sourdough-specials.png'

export function absoluteSiteUrl(path: string) {
  return new URL(path, SITE_URL).toString()
}

export function categorySlug(category: string) {
  return category.toLowerCase().replaceAll(' ', '-').replaceAll('&', 'and')
}

export function createPageMetadata({
  title,
  description,
  path,
  image = DEFAULT_SOCIAL_IMAGE,
  noIndex = false,
}: {
  title: string
  description: string
  path: string
  image?: string
  noIndex?: boolean
}): Metadata {
  const url = absoluteSiteUrl(path)
  const socialImage = image.startsWith('https://')
    ? image
    : absoluteSiteUrl(image)

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title,
      description,
      url,
      images: [{ url: socialImage, alt: `${SITE_NAME} bakery` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [socialImage],
    },
  }
}

function safeImageUrl(value: string) {
  try {
    const url = new URL(value, SITE_URL)
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

export function createBusinessStructuredData(settings: StorefrontSettings) {
  const business: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    name: settings.companyName.trim() || SITE_NAME,
    url: SITE_URL,
  }
  const logo = safeImageUrl(settings.logoUrl)
  if (logo) business.logo = logo
  if (settings.contacts.address.trim()) business.address = settings.contacts.address.trim()
  if (settings.contacts.email.trim()) business.email = settings.contacts.email.trim()
  if (settings.contacts.phone.trim()) business.telephone = settings.contacts.phone.trim()
  if (settings.socialLinks.length) {
    business.sameAs = settings.socialLinks.map((link) => link.url)
  }
  return business
}

export function createWebsiteStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
  }
}

export function createBreadcrumbStructuredData(
  crumbs: Array<{ name: string; path: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteSiteUrl(crumb.path),
    })),
  }
}

export function createProductStructuredData(
  product: StorefrontProduct,
  path: string,
) {
  const images = product.images
    .map((image) => safeImageUrl(image.url))
    .filter((image): image is string => image !== null)
  const productData: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    category: product.category,
    url: absoluteSiteUrl(path),
    brand: { '@type': 'Brand', name: SITE_NAME },
  }
  if (images.length) productData.image = images
  return productData
}

export function serializeStructuredData(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}
