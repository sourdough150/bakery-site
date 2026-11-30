import type { MetadataRoute } from 'next'

import { getStorefrontCatalog } from '../lib/storefront-catalog'
import { absoluteSiteUrl, categorySlug } from '../lib/seo'

const staticPages = [
  '/',
  '/shop',
  '/story',
  '/contact',
  '/custom-orders',
]

export const revalidate = 60

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getStorefrontCatalog()
  const routes = new Set(staticPages)

  for (const product of catalog.products) {
    routes.add(`/product/${product.slug}`)
    routes.add(`/collection/${categorySlug(product.category)}`)
  }

  return Array.from(routes, (path) => ({
    url: absoluteSiteUrl(path),
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path === '/shop' ? 0.9 : 0.7,
  }))
}
