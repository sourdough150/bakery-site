import { forwardStorefrontPost } from '../../../../lib/storefront-api-proxy'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: Request) {
  return forwardStorefrontPost(request, '/api/storefront/order-requests')
}
