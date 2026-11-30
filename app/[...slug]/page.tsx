import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import Storefront from '../storefront'
import { getStorefrontCatalog, getStorefrontSettings } from '../../lib/storefront-catalog'
import {
  categorySlug,
  createBreadcrumbStructuredData,
  createBusinessStructuredData,
  createPageMetadata,
  createProductStructuredData,
  createWebsiteStructuredData,
  DEFAULT_DESCRIPTION,
  serializeStructuredData,
  SITE_NAME,
} from '../../lib/seo'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ slug: string[] }>
}

const noIndexSegments = new Set(['bag', 'checkout', 'confirmation'])

function getKnownRoute(slug: string[]) {
  if (slug.length === 1 && [
    'shop',
    'bag',
    'checkout',
    'confirmation',
    'story',
    'custom-orders',
    'contact',
  ].includes(slug[0])) {
    return true
  }
  return (slug[0] === 'product' || slug[0] === 'collection') && slug.length === 2
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const segment = slug[0]
  const [catalog, settings] = await Promise.all([
    getStorefrontCatalog(),
    getStorefrontSettings(),
  ])
  const companyName = settings.settings.companyName.trim() || SITE_NAME

  if (segment === 'product' && slug.length === 2) {
    const product = catalog.products.find((item) => item.slug === slug[1])
    if (product) {
      return createPageMetadata({
        title: product.name,
        description: product.description || `${product.name}, made with care by ${companyName} in Kampala, Uganda.`,
        path: `/product/${product.slug}`,
        image: product.images.find((item) => item.url.startsWith('https://'))?.url,
      })
    }
    return createPageMetadata({
      title: 'Bakery Product',
      description: DEFAULT_DESCRIPTION,
      path: `/product/${slug[1]}`,
      noIndex: true,
    })
  }

  if (segment === 'collection' && slug.length === 2) {
    const category = Array.from(new Set(catalog.products.map((product) => product.category)))
      .find((name) => categorySlug(name) === slug[1])
    if (category) {
      const sampleProduct = catalog.products.find((product) => product.category === category)
      return createPageMetadata({
        title: `${category} | Bakery Shop`,
        description: sampleProduct?.description || `Explore ${category.toLowerCase()} from ${companyName}, an artisan bakery in Kampala, Uganda.`,
        path: `/collection/${slug[1]}`,
        image: sampleProduct?.images.find((item) => item.url.startsWith('https://'))?.url,
      })
    }
    return createPageMetadata({
      title: 'Bakery Collection',
      description: DEFAULT_DESCRIPTION,
      path: `/collection/${slug[1]}`,
      noIndex: true,
    })
  }

  const staticPages: Record<string, { title: string; description: string }> = {
    shop: {
      title: 'Shop Artisan Bakery & Sourdough',
      description: 'Explore artisan sourdough, breads, and small-batch bakery favourites from Kampala, Uganda.',
    },
    story: {
      title: 'Our Story',
      description: 'Discover the care, craft, and patience behind The SourDough Bakery in Kampala, Uganda.',
    },
    contact: {
      title: 'Contact the Bakery',
      description: 'Get in touch with The SourDough Bakery about products, collection, or bakery enquiries.',
    },
    'custom-orders': {
      title: 'Custom Cakes & Bakery Enquiries',
      description: 'Enquire about custom cakes, celebrations, and larger bakery orders from The SourDough Bakery.',
    },
  }
  const page = slug.length === 1 ? staticPages[segment] : undefined
  return createPageMetadata({
    title: page?.title || SITE_NAME,
    description: page?.description || DEFAULT_DESCRIPTION,
    path: `/${slug.join('/')}`,
    noIndex: noIndexSegments.has(segment) || !page,
  })
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params
  if (!getKnownRoute(slug)) notFound()

  const [catalog, settings] = await Promise.all([
    getStorefrontCatalog(),
    getStorefrontSettings(),
  ])
  const segment = slug[0]
  const product = segment === 'product'
    ? catalog.products.find((item) => item.slug === slug[1])
    : undefined
  const categories = Array.from(new Set(catalog.products.map((item) => item.category)))
  const category = segment === 'collection'
    ? categories.find((name) => categorySlug(name) === slug[1])
    : undefined
  const isSpecialsLink = segment === 'collection' && slug[1] === 'sourdough-specials'

  if (segment === 'product' && !product && !catalog.error) notFound()
  if (segment === 'collection' && !category && !isSpecialsLink && !catalog.error) notFound()

  const crumbs = [{ name: 'Home', path: '/' }]
  if (segment === 'product' && product) {
    crumbs.push({ name: 'Shop', path: '/shop' }, { name: product.name, path: `/product/${product.slug}` })
  } else if (segment === 'collection') {
    crumbs.push({ name: 'Shop', path: '/shop' })
    if (category) crumbs.push({ name: category, path: `/collection/${slug[1]}` })
  } else {
    const labels: Record<string, string> = {
      shop: 'Shop',
      story: 'Our Story',
      contact: 'Contact',
      'custom-orders': 'Custom Orders',
      bag: 'Shopping Bag',
      checkout: 'Checkout',
      confirmation: 'Confirmation',
    }
    crumbs.push({ name: labels[segment] || segment, path: `/${slug.join('/')}` })
  }

  const structuredData: unknown[] = [
    createBusinessStructuredData(settings.settings),
    createWebsiteStructuredData(),
    createBreadcrumbStructuredData(crumbs),
  ]
  if (product) structuredData.push(createProductStructuredData(product, `/product/${product.slug}`))

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeStructuredData(structuredData) }}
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
