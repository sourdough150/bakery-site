import { NextResponse } from 'next/server'
import { signStorefrontProxyIdentity } from './storefront-proxy-identity'

const noStoreHeaders = { 'Cache-Control': 'no-store, max-age=0' }

export async function forwardStorefrontPost(request: Request, backendPath: string) {
  const backendUrl = process.env.BAKERY_API_URL?.trim()
  if (!backendUrl) {
    console.error('BAKERY_API_URL is not configured for the storefront API proxy.')
    return NextResponse.json(
      { error: 'The bakery service is not configured.' },
      { status: 503, headers: noStoreHeaders },
    )
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'A valid JSON request body is required.' },
      { status: 400, headers: noStoreHeaders },
    )
  }

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    const idempotencyKey = request.headers.get('Idempotency-Key')
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey
    if (backendPath === '/api/storefront/order-requests') {
      try {
        Object.assign(headers, signStorefrontProxyIdentity({
          request,
          backendPath,
          secret: process.env.STOREFRONT_PROXY_SIGNING_SECRET,
          trustedClientIpHeader: process.env.STOREFRONT_TRUSTED_CLIENT_IP_HEADER,
        }))
      } catch {
        return NextResponse.json(
          { error: 'Secure order request handling is not configured for this website.' },
          { status: 503, headers: noStoreHeaders },
        )
      }
    }
    const response = await fetch(new URL(backendPath, backendUrl), {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      cache: 'no-store',
    })
    const raw = await response.text()
    let result: unknown
    try {
      result = raw ? JSON.parse(raw) : {}
    } catch {
      console.error(`Storefront API proxy received a non-JSON response (${response.status}).`)
      return NextResponse.json(
        { error: 'The bakery service returned an invalid response.' },
        { status: 502, headers: noStoreHeaders },
      )
    }
    return NextResponse.json(result, {
      status: response.status,
      headers: noStoreHeaders,
    })
  } catch (error) {
    console.error('Unable to reach the bakery service from the storefront API proxy.', error)
    return NextResponse.json(
      { error: 'The bakery service is temporarily unavailable. Please try again.' },
      { status: 502, headers: noStoreHeaders },
    )
  }
}
