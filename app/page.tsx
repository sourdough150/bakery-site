import type { Metadata } from 'next'

import Storefront from './storefront'
import { getStorefrontCatalog, getStorefrontSettings } from '../lib/storefront-catalog'
import {
  createBusinessStructuredData,
  createPageMetadata,
  createWebsiteStructuredData,
  DEFAULT_DESCRIPTION,
  serializeStructuredData,
  SITE_NAME,
} from '../lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = createPageMetadata({
  title: 'Artisan Sourdough & Gluten-Free Bakery in Uganda',
  description: DEFAULT_DESCRIPTION,
  path: '/',
})

export default async function Page() {
  const [catalog, settings] = await Promise.all([
    getStorefrontCatalog(),
    getStorefrontSettings(),
  ])
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeStructuredData([
            createBusinessStructuredData(settings.settings),
            createWebsiteStructuredData(),
          ]),
        }}
      />
      <Storefront
        products={catalog.products}
        catalogError={catalog.error}
        settings={settings.settings}
        settingsError={settings.error}
      />
    </>
  )
}
